/**
 * Common interface for all LLM providers
 */
export interface LLMProvider {
  /**
   * The name of the provider (e.g., "openai", "anthropic", "google")
   */
  name: string;

  /**
   * Generate a response from the LLM
   * @param systemPrompt - The system prompt to guide the model's behavior
   * @param userMessage - The user's message to be reformulated
   * @returns The reformulated message
   */
  generateResponse(systemPrompt: string, userMessage: string): Promise<string>;
}

/**
 * Supported LLM model types
 */
export enum LLMModel {
  // Direct provider models
  OPENAI_GPT_4 = "gpt-4-turbo-preview",
  ANTHROPIC_CLAUDE_SONNET = "claude-sonnet-4-5-20250929",
  GOOGLE_GEMINI_PRO = "gemini-1.5-pro",

  // OpenRouter models - you can add any model from https://openrouter.ai/models
  OPENROUTER_CLAUDE_SONNET = "anthropic/claude-sonnet-4.5",
  OPENROUTER_GPT_4 = "openai/gpt-4-turbo",
  OPENROUTER_GEMINI_PRO = "google/gemini-pro-1.5",

  // xAI Grok models
  XAI_GROK_BETA = "grok-beta",
  XAI_GROK_2 = "grok-2-latest",

  // Mistral models
  MISTRAL_LARGE = "mistral-large-latest",
  MISTRAL_MEDIUM = "mistral-medium-latest",
  MISTRAL_SMALL = "mistral-small-latest",

  // DeepSeek models
  DEEPSEEK_CHAT = "deepseek-chat",
  DEEPSEEK_CODER = "deepseek-coder",

  // MiniMax models
  MINIMAX_ABAB6_5 = "abab6.5-chat",
  MINIMAX_ABAB6_5S = "abab6.5s-chat",

  // Qwen models (via OpenRouter)
  QWEN_2_5_72B = "qwen/qwen-2.5-72b-instruct",
  QWEN_QWQ_32B = "qwen/qwq-32b-preview",
}

/**
 * Configuration for LLM providers
 */
export interface LLMConfig {
  model: LLMModel;
  apiKey: string;
  maxTokens?: number;
  temperature?: number;
}
