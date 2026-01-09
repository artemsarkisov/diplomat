import Anthropic from "@anthropic-ai/sdk";
import { LLMProvider, LLMConfig } from "./types";
import { safeLogError } from "../utils/safe-logger";

/**
 * Anthropic Claude provider implementation
 */
export class AnthropicProvider implements LLMProvider {
  public readonly name = "anthropic";
  private client: Anthropic;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new Anthropic({
      apiKey: config.apiKey,
    });
  }

  async generateResponse(
    systemPrompt: string,
    userMessage: string
  ): Promise<string> {
    try {
      const response = await this.client.messages.create({
        model: this.config.model,
        max_tokens: this.config.maxTokens ?? 1000,
        temperature: this.config.temperature ?? 0.7,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: userMessage,
          },
        ],
      });

      const content = response.content[0];
      if (content.type !== "text") {
        throw new Error("Unexpected response type from Anthropic");
      }

      return content.text.trim();
    } catch (error) {
      safeLogError("Anthropic API error:", error);
      throw new Error("Anthropic provider failed to generate response");
    }
  }
}
