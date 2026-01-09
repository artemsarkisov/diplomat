import OpenAI from "openai";
import { LLMProvider, LLMConfig } from "./types";
import { safeLogError } from "../utils/safe-logger";

/**
 * OpenRouter provider implementation
 * Uses OpenAI SDK with OpenRouter's base URL for unified access to multiple models
 */
export class OpenRouterProvider implements LLMProvider {
  public readonly name = "openrouter";
  private client: OpenAI;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: "https://openrouter.ai/api/v1",
      defaultHeaders: {
        "HTTP-Referer": "https://github.com/yourusername/diplomat", // Optional: helps with rankings
        "X-Title": "Diplomat", // Optional: shows in OpenRouter rankings
      },
    });
  }

  async generateResponse(
    systemPrompt: string,
    userMessage: string
  ): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.config.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: this.config.temperature ?? 0.7,
        max_tokens: this.config.maxTokens ?? 1000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response generated from OpenRouter");
      }

      return content.trim();
    } catch (error) {
      safeLogError("OpenRouter API error:", error);
      throw new Error("OpenRouter provider failed to generate response");
    }
  }
}
