import { App } from "@slack/bolt";
import { loadConfig, getApiKeyForModel } from "./config/config";
import { validateEnvironment } from "./config/env-validator";
import { LLMProviderFactory, LLMConfig } from "./llm";
import { SystemPromptManager } from "./prompt/system-prompt";
import { SlackHandler } from "./slack/slack-handler";

/**
 * Main application entry point
 */
async function main() {
  console.log("🚀 Starting Diplomat...");

  try {
    // Validate environment configuration first (critical for security)
    validateEnvironment();

    // Load configuration
    const config = loadConfig();
    console.log(`✓ Configuration loaded`);
    console.log(`  - Default model: ${config.llm.defaultModel}`);
    console.log(`  - Port: ${config.slack.port}`);

    // Initialize Slack app with error handling
    const slackApp = new App({
      token: config.slack.botToken,
      signingSecret: config.slack.signingSecret,
      socketMode: true,
      appToken: config.slack.appToken,
      port: config.slack.port,
      // Add custom error handler to prevent crashes
      customRoutes: [],
    });

    // Handle Socket Mode errors gracefully
    slackApp.error(async (error) => {
      console.error("[Slack] Error occurred:", error.code, error.message);
      // Don't crash the app on socket errors
      if (error.code === 'slack_webapi_platform_error') {
        console.log("[Slack] Platform error - continuing operation");
      }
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

// Handle uncaught exceptions (including Socket Mode state machine errors)
process.on("uncaughtException", (error) => {
  console.error("[Process] Uncaught exception:", error.message);
  // Don't crash on Socket Mode state machine errors
  if (error.message.includes("Unhandled event") && error.message.includes("websocket")) {
    console.log("[Process] Socket Mode reconnection error caught - continuing operation");
    return;
  }
  // For other uncaught exceptions, log and exit
  console.error("[Process] Fatal error - shutting down");
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("[Process] Unhandled promise rejection at:", promise, "reason:", reason);
  // Don't crash on minor rejections
  console.log("[Process] Continuing operation despite rejection");
});

// Start the application
main();
