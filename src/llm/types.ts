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
  OPENAI_GPT_4 = "gpt-4-turbo-preview",
  ANTHROPIC_CLAUDE_SONNET = "claude-sonnet-4-5-20250929",
  GOOGLE_GEMINI_PRO = "gemini-1.5-pro"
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
