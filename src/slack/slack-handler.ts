import { App, SlackCommandMiddlewareArgs, SlackShortcutMiddlewareArgs } from "@slack/bolt";
import { LLMProvider } from "../llm";
import { SystemPromptManager } from "../prompt/system-prompt";

/**
 * Handles Slack interactions for Diplomat
 */
export class SlackHandler {
  private app: App;
  private llmProvider: LLMProvider;
  private promptManager: SystemPromptManager;

  constructor(
    app: App,
    llmProvider: LLMProvider,
    promptManager: SystemPromptManager
  ) {
    this.app = app;
    this.llmProvider = llmProvider;
    this.promptManager = promptManager;
    this.registerHandlers();
  }

  /**
   * Register all Slack command and event handlers
   */
  private registerHandlers(): void {
    // Handle /diplomat slash command
    this.app.command("/diplomat", this.handleDiplomatCommand.bind(this));

    // Handle message shortcuts (message actions)
    this.app.shortcut(
      "rewrite_with_diplomat",
      this.handleMessageShortcut.bind(this)
    );
  }

  /**
   * Handle the /diplomat slash command
   * Usage: /diplomat [message to rewrite]
   */
  private async handleDiplomatCommand(
    args: SlackCommandMiddlewareArgs & { command: any; ack: any; say: any }
  ): Promise<void> {
    const { command, ack, say } = args;

    try {
      // Acknowledge the command immediately
      await ack();

      const userMessage = command.text.trim();

      if (!userMessage) {
        await say({
          text: "Please provide a message to rewrite. Usage: `/diplomat [your message]`",
          response_type: "ephemeral",
        });
        return;
      }

      // Show a loading message
      await say({
        text: "✨ Reformulating your message...",
        response_type: "ephemeral",
      });

      // Get the reformulated message from the LLM
      const systemPrompt = this.promptManager.getPrompt();
      const reformulatedMessage = await this.llmProvider.generateResponse(
        systemPrompt,
        userMessage
      );

      // Send the reformulated message back to the user
      await say({
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Original:*\n" + userMessage,
            },
          },
          {
            type: "divider",
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Reformulated:*\n" + reformulatedMessage,
            },
          },
          {
            type: "context",
            elements: [
              {
                type: "mrkdwn",
                text: `_Powered by ${this.llmProvider.name}_`,
              },
            ],
          },
        ],
        response_type: "ephemeral",
      });
    } catch (error) {
      console.error("Error handling /diplomat command:", error);
      await say({
        text: `❌ Failed to reformulate message: ${error}`,
        response_type: "ephemeral",
      });
    }
  }

  /**
   * Handle the message shortcut (right-click on message -> "Rewrite with Diplomat")
   */
  private async handleMessageShortcut(
    args: SlackShortcutMiddlewareArgs & { shortcut: any; ack: any; client: any }
  ): Promise<void> {
    const { shortcut, ack, client } = args;

    try {
      // Acknowledge the shortcut request
      await ack();

      const messageText = (shortcut as any).message?.text;

      if (!messageText) {
        // Send ephemeral message if no text found
        await client.chat.postEphemeral({
          channel: shortcut.channel.id,
          user: shortcut.user.id,
          text: "Could not extract message text.",
        });
        return;
      }

      // Send a loading message
      await client.chat.postEphemeral({
        channel: shortcut.channel.id,
        user: shortcut.user.id,
        text: "✨ Reformulating your message...",
      });

      // Get the reformulated message from the LLM
      const systemPrompt = this.promptManager.getPrompt();
      const reformulatedMessage = await this.llmProvider.generateResponse(
        systemPrompt,
        messageText
      );

      // Send the reformulated message back to the user
      await client.chat.postEphemeral({
        channel: shortcut.channel.id,
        user: shortcut.user.id,
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Original:*\n" + messageText,
            },
          },
          {
            type: "divider",
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Reformulated:*\n" + reformulatedMessage,
            },
          },
          {
            type: "context",
            elements: [
              {
                type: "mrkdwn",
                text: `_Powered by ${this.llmProvider.name}_`,
              },
            ],
          },
        ],
      });
    } catch (error) {
      console.error("Error handling message shortcut:", error);
      await client.chat.postEphemeral({
        channel: shortcut.channel.id,
        user: shortcut.user.id,
        text: `❌ Failed to reformulate message: ${error}`,
      });
    }
  }
}
