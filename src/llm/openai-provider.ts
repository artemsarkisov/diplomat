import OpenAI from "openai";
import { LLMProvider, LLMConfig } from "./types";
import { safeLogError } from "../utils/safe-logger";

/**
 * OpenAI GPT provider implementation
 */
export class OpenAIProvider implements LLMProvider {
  public readonly name = "openai";
  private client: OpenAI;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey,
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
        throw new Error("No response generated from OpenAI");
      }

      return content.trim();
    } catch (error) {
      safeLogError("OpenAI API error:", error);
      throw new Error("OpenAI provider failed to generate response");
    }
  }
}
