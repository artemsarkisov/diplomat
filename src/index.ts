import { App } from "@slack/bolt";
import { loadConfig, getApiKeyForModel } from "./config/config";
import { LLMProviderFactory, LLMConfig } from "./llm";
import { SystemPromptManager } from "./prompt/system-prompt";
import { SlackHandler } from "./slack/slack-handler";

/**
 * Main application entry point
 */
async function main() {
  console.log("🚀 Starting Diplomat...");

  try {
    // Load configuration
    const config = loadConfig();
    console.log(`✓ Configuration loaded`);
    console.log(`  - Default model: ${config.llm.defaultModel}`);
    console.log(`  - Port: ${config.slack.port}`);

    // Initialize Slack app
    const slackApp = new App({
      token: config.slack.botToken,
      signingSecret: config.slack.signingSecret,
      socketMode: true,
      appToken: config.slack.appToken,
      port: config.slack.port,
    });

    console.log("✓ Slack app initialized");

    // Initialize LLM provider
    const llmConfig: LLMConfig = {
      model: config.llm.defaultModel,
      apiKey: getApiKeyForModel(config, config.llm.defaultModel),
      maxTokens: config.llm.maxTokens,
      temperature: config.llm.temperature,
    };

    const llmProvider = LLMProviderFactory.createProvider(llmConfig);
    console.log(`✓ LLM provider initialized (${llmProvider.name})`);

    // Initialize system prompt manager
    const promptManager = new SystemPromptManager();
    console.log("✓ System prompt manager initialized");

    // Initialize Slack handler
    new SlackHandler(slackApp, llmProvider, promptManager);
    console.log("✓ Slack handlers registered");

    // Start the app
    await slackApp.start();
    console.log(`\n✨ Diplomat is running on port ${config.slack.port}!`);
    console.log("\nAvailable commands:");
    console.log("  - /diplomat [message] - Reformulate a message");
    console.log(
      "  - Right-click on a message -> 'Rewrite with Diplomat' - Reformulate an existing message"
    );
  } catch (error) {
    console.error("❌ Failed to start Diplomat:", error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n👋 Shutting down Diplomat...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n👋 Shutting down Diplomat...");
  process.exit(0);
});

// Start the application
main();
