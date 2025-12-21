import * as dotenv from "dotenv";
import { LLMModel } from "../llm";

// Load environment variables from .env file
dotenv.config();

/**
 * Application configuration loaded from environment variables
 */
export interface AppConfig {
  // Slack configuration
  slack: {
    botToken: string;
    signingSecret: string;
    appToken: string;
    port: number;
  };

  // LLM configuration
  llm: {
    defaultModel: LLMModel;
    openaiApiKey?: string;
    anthropicApiKey?: string;
    googleApiKey?: string;
    openrouterApiKey?: string;
    maxTokens: number;
    temperature: number;
  };
}

/**
 * Load and validate configuration from environment variables
 */
export function loadConfig(): AppConfig {
  const requiredEnvVars = [
    "SLACK_BOT_TOKEN",
    "SLACK_SIGNING_SECRET",
    "SLACK_APP_TOKEN",
  ];

  // Check required environment variables
  const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);
  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(", ")}`
    );
  }

  // Determine default model based on available API keys
  let defaultModel: LLMModel;
  if (process.env.OPENROUTER_API_KEY) {
    defaultModel = LLMModel.OPENROUTER_CLAUDE_SONNET;
  } else if (process.env.ANTHROPIC_API_KEY) {
    defaultModel = LLMModel.ANTHROPIC_CLAUDE_SONNET;
  } else if (process.env.OPENAI_API_KEY) {
    defaultModel = LLMModel.OPENAI_GPT_4;
  } else if (process.env.GOOGLE_API_KEY) {
    defaultModel = LLMModel.GOOGLE_GEMINI_PRO;
  } else {
    throw new Error(
      "At least one LLM API key must be provided (OPENROUTER_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, or GOOGLE_API_KEY)"
    );
  }

  // Override with environment variable if specified
  if (process.env.DEFAULT_MODEL) {
    defaultModel = process.env.DEFAULT_MODEL as LLMModel;
  }

  return {
    slack: {
      botToken: process.env.SLACK_BOT_TOKEN!,
      signingSecret: process.env.SLACK_SIGNING_SECRET!,
      appToken: process.env.SLACK_APP_TOKEN!,
      port: parseInt(process.env.PORT || "3000", 10),
    },
    llm: {
      defaultModel,
      openaiApiKey: process.env.OPENAI_API_KEY,
      anthropicApiKey: process.env.ANTHROPIC_API_KEY,
      googleApiKey: process.env.GOOGLE_API_KEY,
      openrouterApiKey: process.env.OPENROUTER_API_KEY,
      maxTokens: parseInt(process.env.MAX_TOKENS || "1000", 10),
      temperature: parseFloat(process.env.TEMPERATURE || "0.7"),
    },
  };
}

/**
 * Get the API key for a specific model
 */
export function getApiKeyForModel(
  config: AppConfig,
  model: LLMModel
): string {
  // Check if it's an OpenRouter model (contains "/")
  if (model.includes("/")) {
    if (!config.llm.openrouterApiKey) {
      throw new Error("OpenRouter API key not configured");
    }
    return config.llm.openrouterApiKey;
  } else if (model.startsWith("gpt-")) {
    if (!config.llm.openaiApiKey) {
      throw new Error("OpenAI API key not configured");
    }
    return config.llm.openaiApiKey;
  } else if (model.startsWith("claude-")) {
    if (!config.llm.anthropicApiKey) {
      throw new Error("Anthropic API key not configured");
    }
    return config.llm.anthropicApiKey;
  } else if (model.startsWith("gemini-")) {
    if (!config.llm.googleApiKey) {
      throw new Error("Google API key not configured");
    }
    return config.llm.googleApiKey;
  }

  throw new Error(`Unknown model: ${model}`);
}
