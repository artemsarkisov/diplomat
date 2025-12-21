import { App } from "@slack/bolt";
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
    this.app.command("/diplomat", async ({ command, ack, respond }) => {
      await this.handleDiplomatCommand({ command, ack, respond });
    });

    // Handle message shortcuts (message actions)
    this.app.shortcut("rewrite_with_diplomat", async ({ shortcut, ack, client }) => {
      await this.handleMessageShortcut({ shortcut, ack, client });
    });
  }

  /**
   * Handle the /diplomat slash command
   * Usage: /diplomat [message to rewrite]
   */
  private async handleDiplomatCommand({
    command,
    ack,
    respond,
  }: {
    command: any;
    ack: any;
    respond: any;
  }): Promise<void> {

    try {
      console.log(`[/diplomat] Command received from user ${command.user_id}`);

      // Acknowledge the command immediately
      await ack();

      const userMessage = command.text.trim();
      console.log(`[/diplomat] Message: "${userMessage}"`);

      if (!userMessage) {
        await respond({
          text: "Please provide a message to rewrite. Usage: `/diplomat [your message]`",
          response_type: "ephemeral",
        });
        return;
      }

      // Show a loading message
      await respond({
        text: "✨ Reformulating your message...",
        response_type: "ephemeral",
      });

      // Get the reformulated message from the LLM
      console.log(`[/diplomat] Calling LLM provider: ${this.llmProvider.name}`);
      const startTime = Date.now();
      const systemPrompt = this.promptManager.getPrompt();
      const reformulatedMessage = await this.llmProvider.generateResponse(
        systemPrompt,
        userMessage
      );
      const duration = Date.now() - startTime;
      console.log(`[/diplomat] LLM response received (${duration}ms)`);

      // Send the reformulated message back to the user
      await respond({
        text: `*Original:*\n${userMessage}\n\n*Reformulated:*\n${reformulatedMessage}\n\n_Powered by ${this.llmProvider.name}_`,
        response_type: "ephemeral",
      });
      console.log(`[/diplomat] Response sent to user`);
    } catch (error) {
      console.error("[/diplomat] Error handling command:", error);
      await respond({
        text: `❌ Failed to reformulate message: ${error}`,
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
      // Acknowledge the shortcut request
      await ack();

      const messageText = shortcut.message?.text;
      const channelId = shortcut.channel?.id;
      const userId = shortcut.user?.id;

      if (!messageText) {
        // Send ephemeral message if no text found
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

      // Send a loading message
      await client.chat.postEphemeral({
        channel: channelId,
        user: userId,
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
        channel: channelId,
        user: userId,
        text: `*Original:*\n${messageText}\n\n*Reformulated:*\n${reformulatedMessage}\n\n_Powered by ${this.llmProvider.name}_`,
      });
    } catch (error) {
      console.error("Error handling message shortcut:", error);
      const channelId = shortcut.channel?.id;
      const userId = shortcut.user?.id;

      if (channelId && userId) {
        try {
          await client.chat.postEphemeral({
            channel: channelId,
            user: userId,
            text: `❌ Failed to reformulate message: ${error}`,
          });
        } catch (sendError) {
          console.error("Failed to send error message:", sendError);
        }
      }
    }
  }
}
