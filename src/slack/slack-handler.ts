import { App } from "@slack/bolt";
import { LLMProvider, LLMProviderFactory, LLMConfig } from "../llm";
import { SystemPromptManager } from "../prompt/system-prompt";
import { getWorkspaceStorage } from "../storage";
import { maskApiKey } from "../storage/encryption";
import { safeLogError } from "../utils/safe-logger";
import { isDevelopment } from "../config/env-validator";

/**
 * Enhanced Slack handler with workspace-level configuration
 */
export class SlackHandler {
  private app: App;
  private defaultLlmProvider: LLMProvider;
  private promptManager: SystemPromptManager;
  private storage = getWorkspaceStorage();

  constructor(
    app: App,
    defaultLlmProvider: LLMProvider,
    promptManager: SystemPromptManager
  ) {
    this.app = app;
    this.defaultLlmProvider = defaultLlmProvider;
    this.promptManager = promptManager;
    this.registerHandlers();
  }

  /**
   * Register all Slack command and event handlers
   */
  private registerHandlers(): void {
    // Handle /diplomat slash command with subcommands
    this.app.command("/diplomat", async ({ command, ack, respond, client }) => {
      await this.handleDiplomatCommand({ command, ack, respond, client });
    });

    // Handle message shortcuts (message actions)
    this.app.shortcut("rewrite_with_diplomat", async ({ shortcut, ack, client }) => {
      await this.handleMessageShortcut({ shortcut, ack, client });
    });

    // Handle modal submissions
    this.app.view("diplomat_setup_modal", async ({ ack, body, view, client }) => {
      await this.handleSetupModalSubmission({ ack, body, view, client });
    });
  }

  /**
   * Validate API key format for specific provider
   */
  private validateApiKeyFormat(provider: string, apiKey: string): { valid: boolean; error?: string } {
    // Basic validation - all keys should be non-empty and reasonable length
    if (!apiKey || apiKey.trim().length === 0) {
      return { valid: false, error: "API key cannot be empty" };
    }

    if (apiKey.length < 10) {
      return { valid: false, error: "API key is too short (minimum 10 characters)" };
    }

    if (apiKey.length > 512) {
      return { valid: false, error: "API key is too long (maximum 512 characters)" };
    }

    // Provider-specific format validation
    switch (provider) {
      case "openai":
        if (!apiKey.startsWith("sk-")) {
          return { valid: false, error: "OpenAI API keys must start with 'sk-'" };
        }
        if (apiKey.length < 40) {
          return { valid: false, error: "OpenAI API key appears to be invalid (too short)" };
        }
        break;

      case "anthropic":
        if (!apiKey.startsWith("sk-ant-")) {
          return { valid: false, error: "Anthropic API keys must start with 'sk-ant-'" };
        }
        break;

      case "google":
        // Google API keys are typically 39 characters
        if (apiKey.length < 30) {
          return { valid: false, error: "Google API key appears to be invalid (too short)" };
        }
        break;

      case "openrouter":
        if (!apiKey.startsWith("sk-or-")) {
          return { valid: false, error: "OpenRouter API keys must start with 'sk-or-'" };
        }
        break;

      case "xai":
        if (!apiKey.startsWith("xai-")) {
          return { valid: false, error: "xAI API keys must start with 'xai-'" };
        }
        break;

      case "mistral":
        // Mistral keys are typically long alphanumeric strings
        if (apiKey.length < 32) {
          return { valid: false, error: "Mistral API key appears to be invalid (too short)" };
        }
        break;

      case "deepseek":
        if (!apiKey.startsWith("sk-")) {
          return { valid: false, error: "DeepSeek API keys must start with 'sk-'" };
        }
        break;

      case "minimax":
        // MiniMax uses standard API key format
        if (apiKey.length < 20) {
          return { valid: false, error: "MiniMax API key appears to be invalid (too short)" };
        }
        break;

      default:
        // Unknown provider - basic validation only
        console.warn(`Unknown provider: ${provider}, using basic validation`);
    }

    return { valid: true };
  }

  /**
   * Validate user message for length and content safety
   */
  private validateUserMessage(message: string, userId?: string): { valid: boolean; error?: string } {
    const trimmed = message.trim();

    // Check for empty message
    if (trimmed.length === 0) {
      return { valid: false, error: "Message cannot be empty" };
    }

    // Check length limits (prevent resource exhaustion and excessive API costs)
    const MAX_LENGTH = 4000;
    if (trimmed.length > MAX_LENGTH) {
      return {
        valid: false,
        error: `Message too long (${trimmed.length} characters). Maximum length is ${MAX_LENGTH} characters.`,
      };
    }

    // Check for potential prompt injection patterns
    // Log warnings but don't block (to avoid false positives)
    const suspiciousPatterns = [
      /ignore\s+(previous|all|above)\s+instructions?/i,
      /system\s*:/i,
      /new\s+instructions?:/i,
      /disregard\s+(previous|all|above)/i,
    ];

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(trimmed)) {
        console.warn(`⚠️  Potential prompt injection detected from user ${userId || "unknown"}`);
        console.warn(`⚠️  Pattern matched: ${pattern}`);
        // Don't block - just log for monitoring
        break;
      }
    }

    return { valid: true };
  }

  /**
   * Check if user is workspace admin
   */
  private async isWorkspaceAdmin(userId: string, teamId: string, client: any): Promise<boolean> {
    try {
      const result = await client.users.info({ user: userId });
      return result.user?.is_admin || result.user?.is_owner || false;
    } catch (error) {
      safeLogError("Error checking admin status:", error);

      // Security: FAIL CLOSED - deny access if check fails
      // Only bypass in explicit development mode
      if (isDevelopment() && process.env.ALLOW_ADMIN_BYPASS === "true") {
        console.warn("⚠️  DEVELOPMENT MODE: Allowing access despite admin check failure");
        console.warn("⚠️  Make sure to add users:read scope in production!");
        return true;
      }

      console.error("❌ Admin check failed - denying access. Ensure users:read scope is configured.");
      return false;
    }
  }

  /**
   * Get LLM provider for workspace (or fallback to default)
   */
  private async getProviderForWorkspace(
    teamId: string,
    enterpriseId?: string
  ): Promise<LLMProvider> {
    try {
      const config = await this.storage.getConfig(teamId, enterpriseId);

      if (!config) {
        // No workspace config - use default provider
        return this.defaultLlmProvider;
      }

      // Create provider from workspace config
      const llmConfig: LLMConfig = {
        model: (config.model || this.getDefaultModelForProvider(config.provider)) as any,
        apiKey: config.apiKey,
        maxTokens: 1000,
        temperature: 0.7,
      };

      return LLMProviderFactory.createProvider(llmConfig);
    } catch (error) {
      safeLogError("Error getting workspace provider:", error);
      return this.defaultLlmProvider;
    }
  }

  /**
   * Get default model for a provider
   */
  private getDefaultModelForProvider(provider: string): string {
    const defaults: Record<string, string> = {
      openrouter: "anthropic/claude-sonnet-4.5",
      anthropic: "claude-sonnet-4-5-20250929",
      openai: "gpt-4-turbo-preview",
      google: "gemini-1.5-pro",
      mistral: "mistral-large-latest",
      xai: "grok-2-latest",
      deepseek: "deepseek-chat",
      minimax: "abab6.5-chat",
    };

    return defaults[provider] || "anthropic/claude-sonnet-4.5";
  }

  /**
   * Handle the /diplomat slash command
   */
  private async handleDiplomatCommand({
    command,
    ack,
    respond,
    client,
  }: {
    command: any;
    ack: any;
    respond: any;
    client: any;
  }): Promise<void> {
    try {
      await ack();

      const text = command.text.trim();
      const parts = text.split(/\s+/);
      const subcommand = parts[0]?.toLowerCase();

      // Route to appropriate handler
      if (subcommand === "setup") {
        await this.handleSetupCommand({ command, respond, client });
      } else if (subcommand === "status") {
        await this.handleStatusCommand({ command, respond, client });
      } else if (subcommand === "reset") {
        await this.handleResetCommand({ command, respond, client });
      } else {
        // Default: reformulate message
        await this.handleReformulateCommand({ command, respond, client });
      }
    } catch (error) {
      safeLogError("[/diplomat] Error handling command:", error);
      await respond({
        text: "❌ An error occurred while processing your command. Please try again.",
        response_type: "ephemeral",
      });
    }
  }

  /**
   * Handle /diplomat setup command
   */
  private async handleSetupCommand({
    command,
    respond,
    client,
  }: {
    command: any;
    respond: any;
    client: any;
  }): Promise<void> {
    const isAdmin = await this.isWorkspaceAdmin(command.user_id, command.team_id, client);

    if (!isAdmin) {
      await respond({
        text: "❌ Only workspace admins can configure Diplomat. Please contact your workspace administrator.",
        response_type: "ephemeral",
      });
      return;
    }

    // Open setup modal
    try {
      await client.views.open({
        trigger_id: command.trigger_id,
        view: {
          type: "modal",
          callback_id: "diplomat_setup_modal",
          title: {
            type: "plain_text",
            text: "Configure Diplomat",
          },
          submit: {
            type: "plain_text",
            text: "Save",
          },
          blocks: [
            {
              type: "section",
              text: {
                type: "mrkdwn",
                text: "*Configure AI Provider for your workspace*\n\nSelect the AI provider you want Diplomat to use and provide your API key.",
              },
            },
            {
              type: "divider",
            },
            {
              type: "input",
              block_id: "provider_block",
              label: {
                type: "plain_text",
                text: "AI Provider",
              },
              element: {
                type: "static_select",
                action_id: "provider_select",
                placeholder: {
                  type: "plain_text",
                  text: "Select a provider",
                },
                initial_option: {
                  text: {
                    type: "plain_text",
                    text: "OpenRouter (Recommended)",
                  },
                  value: "openrouter",
                },
                options: [
                  {
                    text: {
                      type: "plain_text",
                      text: "OpenRouter (Recommended)",
                    },
                    value: "openrouter",
                  },
                  {
                    text: {
                      type: "plain_text",
                      text: "Anthropic Claude",
                    },
                    value: "anthropic",
                  },
                  {
                    text: {
                      type: "plain_text",
                      text: "OpenAI GPT",
                    },
                    value: "openai",
                  },
                  {
                    text: {
                      type: "plain_text",
                      text: "Google Gemini",
                    },
                    value: "google",
                  },
                  {
                    text: {
                      type: "plain_text",
                      text: "Mistral AI",
                    },
                    value: "mistral",
                  },
                  {
                    text: {
                      type: "plain_text",
                      text: "xAI Grok",
                    },
                    value: "xai",
                  },
                  {
                    text: {
                      type: "plain_text",
                      text: "DeepSeek",
                    },
                    value: "deepseek",
                  },
                  {
                    text: {
                      type: "plain_text",
                      text: "MiniMax",
                    },
                    value: "minimax",
                  },
                ],
              },
            },
            {
              type: "input",
              block_id: "api_key_block",
              label: {
                type: "plain_text",
                text: "API Key",
              },
              element: {
                type: "plain_text_input",
                action_id: "api_key_input",
                placeholder: {
                  type: "plain_text",
                  text: "Enter your API key",
                },
              },
            },
            {
              type: "input",
              block_id: "model_block",
              optional: true,
              label: {
                type: "plain_text",
                text: "Default Model (Optional)",
              },
              element: {
                type: "plain_text_input",
                action_id: "model_input",
                placeholder: {
                  type: "plain_text",
                  text: "e.g., anthropic/claude-sonnet-4.5",
                },
              },
            },
            {
              type: "context",
              elements: [
                {
                  type: "mrkdwn",
                  text: "🔒 Your API key will be encrypted and stored securely. It will never be displayed in Slack.",
                },
              ],
            },
          ],
        },
      });
    } catch (error) {
      safeLogError("Error opening setup modal:", error);
      await respond({
        text: "❌ Failed to open configuration modal. Please try again.",
        response_type: "ephemeral",
      });
    }
  }

  /**
   * Handle setup modal submission
   */
  private async handleSetupModalSubmission({
    ack,
    body,
    view,
    client,
  }: {
    ack: any;
    body: any;
    view: any;
    client: any;
  }): Promise<void> {
    try {
      const values = view.state.values;

      const provider = values.provider_block.provider_select.selected_option.value;
      const apiKey = values.api_key_block.api_key_input.value;
      const model = values.model_block?.model_input?.value || undefined;

      const teamId = body.team.id;
      const enterpriseId = body.enterprise?.id;

      // Validate API key format
      const validation = this.validateApiKeyFormat(provider, apiKey);
      if (!validation.valid) {
        await ack({
          response_action: "errors",
          errors: {
            api_key_block: validation.error || "Please enter a valid API key",
          },
        });
        return;
      }

      // Acknowledge immediately
      await ack();

      // Save configuration
      await this.storage.setConfig(teamId, provider, apiKey, model, enterpriseId);

      // Send success message
      await client.chat.postEphemeral({
        channel: body.user.id,
        user: body.user.id,
        text: `✅ Diplomat has been configured successfully!\n\n*Provider:* ${provider}\n*Model:* ${model || "(default)"}\n\nAll workspace members can now use \`/diplomat\` to reformulate messages.`,
      });

      console.log(`✓ Workspace ${teamId} configured with provider: ${provider}`);
    } catch (error) {
      safeLogError("Error handling setup modal submission:", error);
      await ack({
        response_action: "errors",
        errors: {
          api_key_block: "Failed to save configuration. Please try again.",
        },
      });
    }
  }

  /**
   * Handle /diplomat status command
   */
  private async handleStatusCommand({
    command,
    respond,
    client,
  }: {
    command: any;
    respond: any;
    client: any;
  }): Promise<void> {
    try {
      const teamId = command.team_id;
      const enterpriseId = command.enterprise_id;
      const userId = command.user_id;

      const config = await this.storage.getConfigMetadata(teamId, enterpriseId);

      if (!config) {
        await respond({
          text: "⚠️ Diplomat is not configured for this workspace.\n\nWorkspace admins can run \`/diplomat setup\` to configure an AI provider.",
          response_type: "ephemeral",
        });
        return;
      }

      // Check if user is admin to determine if API key should be shown
      const isAdmin = await this.isWorkspaceAdmin(userId, teamId, client);

      // Build response text
      let responseText = `✅ *Diplomat Configuration Status*\n\n*Provider:* ${config.provider}\n*Model:* ${config.model || "(default)"}`;

      // Only show API key to workspace admins
      if (isAdmin) {
        const maskedKey = maskApiKey(config.encryptedApiKey.substring(0, 20));
        responseText += `\n*API Key:* ${maskedKey}`;
      }

      responseText += `\n*Last Updated:* ${new Date(config.updatedAt).toLocaleString()}\n\n_Using workspace configuration_`;

      await respond({
        text: responseText,
        response_type: "ephemeral",
      });
    } catch (error) {
      safeLogError("Error handling status command:", error);
      await respond({
        text: "❌ Failed to retrieve configuration status. Please try again.",
        response_type: "ephemeral",
      });
    }
  }

  /**
   * Handle /diplomat reset command
   */
  private async handleResetCommand({
    command,
    respond,
    client,
  }: {
    command: any;
    respond: any;
    client: any;
  }): Promise<void> {
    const isAdmin = await this.isWorkspaceAdmin(command.user_id, command.team_id, client);

    if (!isAdmin) {
      await respond({
        text: "❌ Only workspace admins can reset Diplomat configuration.",
        response_type: "ephemeral",
      });
      return;
    }

    try {
      const teamId = command.team_id;
      const enterpriseId = command.enterprise_id;

      const existed = await this.storage.deleteConfig(teamId, enterpriseId);

      if (existed) {
        await respond({
          text: "✅ Diplomat configuration has been reset. Run `/diplomat setup` to configure a new AI provider.",
          response_type: "ephemeral",
        });
      } else {
        await respond({
          text: "⚠️ No configuration found to reset.",
          response_type: "ephemeral",
        });
      }
    } catch (error) {
      safeLogError("Error handling reset command:", error);
      await respond({
        text: "❌ Failed to reset configuration. Please try again.",
        response_type: "ephemeral",
      });
    }
  }

  /**
   * Handle reformulate command (default behavior)
   */
  private async handleReformulateCommand({
    command,
    respond,
    client,
  }: {
    command: any;
    respond: any;
    client: any;
  }): Promise<void> {
    try {
      console.log(`[/diplomat] Command received from user ${command.user_id}`);

      const userMessage = command.text.trim();
      console.log(`[/diplomat] Message: "${userMessage.substring(0, 100)}${userMessage.length > 100 ? '...' : ''}"`);

      // Validate message
      const validation = this.validateUserMessage(userMessage, command.user_id);
      if (!validation.valid) {
        await respond({
          text: `❌ ${validation.error}\n\n*Usage:*\n• \`/diplomat [your message]\` - Reformulate a message\n• \`/diplomat setup\` - Configure AI provider (admin only)\n• \`/diplomat status\` - View configuration\n• \`/diplomat reset\` - Reset configuration (admin only)`,
          response_type: "ephemeral",
        });
        return;
      }

      // Show a loading message
      await respond({
        text: "✨ Reformulating your message...",
        response_type: "ephemeral",
      });

      // Get provider for this workspace
      const teamId = command.team_id;
      const enterpriseId = command.enterprise_id;
      const provider = await this.getProviderForWorkspace(teamId, enterpriseId);

      // Check if using workspace config
      const hasConfig = await this.storage.hasConfig(teamId, enterpriseId);

      if (!hasConfig) {
        await respond({
          text: "⚠️ *Diplomat is not configured*\n\nThis workspace does not have an AI provider configured. Workspace admins can run `/diplomat setup` to configure one.\n\n_Using fallback configuration for now..._",
          response_type: "ephemeral",
        });
      }

      // Get the reformulated message from the LLM
      console.log(`[/diplomat] Calling LLM provider: ${provider.name}`);
      const startTime = Date.now();
      const systemPrompt = this.promptManager.getPrompt();
      const reformulatedMessage = await provider.generateResponse(
        systemPrompt,
        userMessage
      );
      const duration = Date.now() - startTime;
      console.log(`[/diplomat] LLM response received (${duration}ms)`);

      // Send the reformulated message back to the user
      await respond({
        text: `*Original:*\n${userMessage}\n\n*Reformulated:*\n${reformulatedMessage}\n\n_Powered by ${provider.name}_`,
        response_type: "ephemeral",
      });
      console.log(`[/diplomat] Response sent to user`);
    } catch (error) {
      safeLogError("[/diplomat] Error reformulating message:", error);
      await respond({
        text: "❌ Failed to reformulate message. Please try again or contact support.",
        response_type: "ephemeral",
      });
    }
  }

  /**
   * Handle the message shortcut (right-click on message -> "Rewrite with Diplomat")
   */
  private async handleMessageShortcut({
    shortcut,
    ack,
    client,
  }: {
    shortcut: any;
    ack: any;
    client: any;
  }): Promise<void> {
    try {
      await ack();

      const messageText = shortcut.message?.text;
      const channelId = shortcut.channel?.id;
      const userId = shortcut.user?.id;
      const teamId = shortcut.team?.id;
      const enterpriseId = shortcut.enterprise?.id;

      if (!messageText) {
        if (channelId && userId) {
          await client.chat.postEphemeral({
            channel: channelId,
            user: userId,
            text: "Could not extract message text.",
          });
        }
        return;
      }

      if (!channelId || !userId) {
        console.error("Missing channel or user ID in shortcut");
        return;
      }

      // Validate message
      const validation = this.validateUserMessage(messageText, userId);
      if (!validation.valid) {
        await client.chat.postEphemeral({
          channel: channelId,
          user: userId,
          text: `❌ ${validation.error}`,
        });
        return;
      }

      // Check if workspace is configured
      const hasConfig = await this.storage.hasConfig(teamId, enterpriseId);

      if (!hasConfig) {
        await client.chat.postEphemeral({
          channel: channelId,
          user: userId,
          text: "⚠️ *Diplomat is not configured*\n\nThis workspace does not have an AI provider configured. Workspace admins can run `/diplomat setup` to configure one.",
        });
        return;
      }

      // Send a loading message
      await client.chat.postEphemeral({
        channel: channelId,
        user: userId,
        text: "✨ Reformulating your message...",
      });

      // Get provider for this workspace
      const provider = await this.getProviderForWorkspace(teamId, enterpriseId);

      // Get the reformulated message from the LLM
      const systemPrompt = this.promptManager.getPrompt();
      const reformulatedMessage = await provider.generateResponse(
        systemPrompt,
        messageText
      );

      // Send the reformulated message back to the user
      await client.chat.postEphemeral({
        channel: channelId,
        user: userId,
        text: `*Original:*\n${messageText}\n\n*Reformulated:*\n${reformulatedMessage}\n\n_Powered by ${provider.name}_`,
      });
    } catch (error) {
      safeLogError("Error handling message shortcut:", error);
      const channelId = shortcut.channel?.id;
      const userId = shortcut.user?.id;

      if (channelId && userId) {
        try {
          await client.chat.postEphemeral({
            channel: channelId,
            user: userId,
            text: "❌ Failed to reformulate message. Please try again or contact support.",
          });
        } catch (sendError) {
          safeLogError("Failed to send error message:", sendError);
        }
      }
    }
  }
}
