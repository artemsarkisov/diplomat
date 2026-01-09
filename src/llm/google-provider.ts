import { GoogleGenerativeAI } from "@google/generative-ai";
import { LLMProvider, LLMConfig } from "./types";
import { safeLogError } from "../utils/safe-logger";

/**
 * Google Gemini provider implementation
 */
export class GoogleProvider implements LLMProvider {
  public readonly name = "google";
  private client: GoogleGenerativeAI;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new GoogleGenerativeAI(config.apiKey);
  }

  async generateResponse(
    systemPrompt: string,
    userMessage: string
  ): Promise<string> {
    try {
      const model = this.client.getGenerativeModel({
        model: this.config.model,
        systemInstruction: systemPrompt,
      });

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
        generationConfig: {
          temperature: this.config.temperature ?? 0.7,
          maxOutputTokens: this.config.maxTokens ?? 1000,
        },
      });

      const response = result.response;
      const text = response.text();

      if (!text) {
        throw new Error("No response generated from Google Gemini");
      }

      return text.trim();
    } catch (error) {
      safeLogError("Google Gemini API error:", error);
      throw new Error("Google provider failed to generate response");
    }
  }
}
