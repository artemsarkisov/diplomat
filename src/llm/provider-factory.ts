  import { LLMProvider, LLMConfig, LLMModel } from "./types";
import { OpenAIProvider } from "./openai-provider";
import { AnthropicProvider } from "./anthropic-provider";
import { GoogleProvider } from "./google-provider";
import { OpenRouterProvider } from "./openrouter-provider";

/**
 * Factory to create LLM providers based on model configuration
 */
export class LLMProviderFactory {
  /**
   * Create an LLM provider instance based on the model type
   */
  static createProvider(config: LLMConfig): LLMProvider {
    const model = config.model;

    // Check if it's an OpenRouter model (contains "/")
    if (model.includes("/")) {
      return new OpenRouterProvider(config);
    } else if (model.startsWith("gpt-")) {
      return new OpenAIProvider(config);
    } else if (model.startsWith("claude-")) {
      return new AnthropicProvider(config);
    } else if (model.startsWith("gemini-")) {
      return new GoogleProvider(config);
    }

    throw new Error(`Unsupported model: ${model}`);
  }

  /**
   * Get the default model configuration
   */
  static getDefaultModel(): LLMModel {
    return LLMModel.ANTHROPIC_CLAUDE_SONNET;
  }
}
