import OpenAI from "openai";
import { LLMProvider, LLMConfig } from "./types";
import { safeLogError } from "../utils/safe-logger";

/**
 * Provider configuration for OpenAI-compatible APIs
 */
export interface OpenAICompatibleConfig extends LLMConfig {
  baseURL: string;
  providerName: string;
  defaultHeaders?: Record<string, string>;
}

/**
 * Generic provider for OpenAI-compatible APIs
 * Works with xAI, Mistral, DeepSeek, MiniMax, and other OpenAI-compatible endpoints
 */
export class OpenAICompatibleProvider implements LLMProvider {
  public readonly name: string;
  private client: OpenAI;
  private config: OpenAICompatibleConfig;

  constructor(config: OpenAICompatibleConfig) {
    this.name = config.providerName;
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
      defaultHeaders: config.defaultHeaders || {},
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
        throw new Error(`No response generated from ${this.name}`);
      }

      return content.trim();
    } catch (error) {
      safeLogError(`${this.name} API error:`, error);
      throw new Error(`${this.name} provider failed to generate response`);
    }
  }
}
