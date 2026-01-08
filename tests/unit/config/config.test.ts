/**
 * Unit Tests for Configuration Module
 * Tests environment variable loading, validation, and API key retrieval
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { loadConfig, getApiKeyForModel, AppConfig } from '../../../src/config/config';
import { LLMModel } from '../../../src/llm/types';
import { mockEnv } from '../../helpers/test-utils';
import { validApiKeys } from '../../fixtures/test-data';

describe('Configuration Module', () => {
  let cleanupEnv: (() => void) | null = null;

  // Base required Slack env vars for all tests
  const baseSlackEnv = {
    SLACK_BOT_TOKEN: 'xoxb-test-token',
    SLACK_SIGNING_SECRET: 'test-signing-secret',
    SLACK_APP_TOKEN: 'xapp-test-token',
  };

  afterEach(() => {
    if (cleanupEnv) {
      cleanupEnv();
      cleanupEnv = null;
    }
  });

  describe('loadConfig', () => {
    describe('Required Environment Variables', () => {
      it('should throw error when SLACK_BOT_TOKEN is missing', () => {
        cleanupEnv = mockEnv({
          SLACK_SIGNING_SECRET: 'test-secret',
          SLACK_APP_TOKEN: 'xapp-test',
          OPENAI_API_KEY: validApiKeys.openai,
        });
        delete process.env.SLACK_BOT_TOKEN;

        expect(() => loadConfig()).toThrow('Missing required environment variables: SLACK_BOT_TOKEN');
      });

      it('should throw error when SLACK_SIGNING_SECRET is missing', () => {
        cleanupEnv = mockEnv({
          SLACK_BOT_TOKEN: 'xoxb-test',
          SLACK_APP_TOKEN: 'xapp-test',
          OPENAI_API_KEY: validApiKeys.openai,
        });
        delete process.env.SLACK_SIGNING_SECRET;

        expect(() => loadConfig()).toThrow('Missing required environment variables: SLACK_SIGNING_SECRET');
      });

      it('should throw error when SLACK_APP_TOKEN is missing', () => {
        cleanupEnv = mockEnv({
          SLACK_BOT_TOKEN: 'xoxb-test',
          SLACK_SIGNING_SECRET: 'test-secret',
          OPENAI_API_KEY: validApiKeys.openai,
        });
        delete process.env.SLACK_APP_TOKEN;

        expect(() => loadConfig()).toThrow('Missing required environment variables: SLACK_APP_TOKEN');
      });

      it('should throw error when multiple Slack vars are missing', () => {
        cleanupEnv = mockEnv({
          OPENAI_API_KEY: validApiKeys.openai,
        });
        delete process.env.SLACK_BOT_TOKEN;
        delete process.env.SLACK_SIGNING_SECRET;
        delete process.env.SLACK_APP_TOKEN;

        expect(() => loadConfig()).toThrow('Missing required environment variables');
        expect(() => loadConfig()).toThrow('SLACK_BOT_TOKEN');
        expect(() => loadConfig()).toThrow('SLACK_SIGNING_SECRET');
        expect(() => loadConfig()).toThrow('SLACK_APP_TOKEN');
      });

      it('should throw error when no LLM API key is provided', () => {
        cleanupEnv = mockEnv(baseSlackEnv);
        // Clear all LLM API keys
        delete process.env.OPENAI_API_KEY;
        delete process.env.ANTHROPIC_API_KEY;
        delete process.env.GOOGLE_API_KEY;
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.XAI_API_KEY;
        delete process.env.MISTRAL_API_KEY;
        delete process.env.DEEPSEEK_API_KEY;
        delete process.env.MINIMAX_API_KEY;

        expect(() => loadConfig()).toThrow('At least one LLM API key must be provided');
      });
    });

    describe('Default Model Selection Priority', () => {
      it('should prioritize OpenRouter when available', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENROUTER_API_KEY: validApiKeys.openrouter,
          ANTHROPIC_API_KEY: validApiKeys.anthropic,
          OPENAI_API_KEY: validApiKeys.openai,
        });

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.OPENROUTER_CLAUDE_SONNET);
      });

      it('should use Anthropic when OpenRouter not available', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          ANTHROPIC_API_KEY: validApiKeys.anthropic,
          OPENAI_API_KEY: validApiKeys.openai,
          GOOGLE_API_KEY: validApiKeys.google,
        });
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.DEFAULT_MODEL;

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.ANTHROPIC_CLAUDE_SONNET);
      });

      it('should use OpenAI when OpenRouter and Anthropic not available', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
          GOOGLE_API_KEY: validApiKeys.google,
        });
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.ANTHROPIC_API_KEY;
        delete process.env.DEFAULT_MODEL;

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.OPENAI_GPT_4);
      });

      it('should use Google when higher priority keys not available', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          GOOGLE_API_KEY: validApiKeys.google,
          XAI_API_KEY: validApiKeys.xai,
        });
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.ANTHROPIC_API_KEY;
        delete process.env.OPENAI_API_KEY;
        delete process.env.DEFAULT_MODEL;

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.GOOGLE_GEMINI_PRO);
      });

      it('should use xAI when higher priority keys not available', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          XAI_API_KEY: validApiKeys.xai,
          MISTRAL_API_KEY: validApiKeys.mistral,
        });
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.ANTHROPIC_API_KEY;
        delete process.env.OPENAI_API_KEY;
        delete process.env.GOOGLE_API_KEY;
        delete process.env.DEFAULT_MODEL;

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.XAI_GROK_2);
      });

      it('should use Mistral when higher priority keys not available', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          MISTRAL_API_KEY: validApiKeys.mistral,
          DEEPSEEK_API_KEY: validApiKeys.deepseek,
        });
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.ANTHROPIC_API_KEY;
        delete process.env.OPENAI_API_KEY;
        delete process.env.GOOGLE_API_KEY;
        delete process.env.XAI_API_KEY;
        delete process.env.DEFAULT_MODEL;

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.MISTRAL_LARGE);
      });

      it('should use DeepSeek when higher priority keys not available', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          DEEPSEEK_API_KEY: validApiKeys.deepseek,
          MINIMAX_API_KEY: validApiKeys.minimax,
        });
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.ANTHROPIC_API_KEY;
        delete process.env.OPENAI_API_KEY;
        delete process.env.GOOGLE_API_KEY;
        delete process.env.XAI_API_KEY;
        delete process.env.MISTRAL_API_KEY;
        delete process.env.DEFAULT_MODEL;

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.DEEPSEEK_CHAT);
      });

      it('should use MiniMax when it is the only key available', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          MINIMAX_API_KEY: validApiKeys.minimax,
        });
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.ANTHROPIC_API_KEY;
        delete process.env.OPENAI_API_KEY;
        delete process.env.GOOGLE_API_KEY;
        delete process.env.XAI_API_KEY;
        delete process.env.MISTRAL_API_KEY;
        delete process.env.DEEPSEEK_API_KEY;
        delete process.env.DEFAULT_MODEL;

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.MINIMAX_ABAB6_5);
      });
    });

    describe('DEFAULT_MODEL Override', () => {
      it('should override default model when DEFAULT_MODEL is set', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENROUTER_API_KEY: validApiKeys.openrouter,
          ANTHROPIC_API_KEY: validApiKeys.anthropic,
          DEFAULT_MODEL: LLMModel.ANTHROPIC_CLAUDE_SONNET,
        });

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.ANTHROPIC_CLAUDE_SONNET);
      });

      it('should use DEFAULT_MODEL even if it is a lower priority model', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENROUTER_API_KEY: validApiKeys.openrouter,
          ANTHROPIC_API_KEY: validApiKeys.anthropic,
          OPENAI_API_KEY: validApiKeys.openai,
          DEFAULT_MODEL: LLMModel.OPENAI_GPT_4,
        });

        const config = loadConfig();

        expect(config.llm.defaultModel).toBe(LLMModel.OPENAI_GPT_4);
      });
    });

    describe('Slack Configuration', () => {
      beforeEach(() => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
      });

      it('should load Slack bot token', () => {
        const config = loadConfig();

        expect(config.slack.botToken).toBe('xoxb-test-token');
      });

      it('should load Slack signing secret', () => {
        const config = loadConfig();

        expect(config.slack.signingSecret).toBe('test-signing-secret');
      });

      it('should load Slack app token', () => {
        const config = loadConfig();

        expect(config.slack.appToken).toBe('xapp-test-token');
      });

      it('should use default port 3000 when PORT not set', () => {
        const config = loadConfig();

        expect(config.slack.port).toBe(3000);
      });

      it('should use custom port when PORT is set', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
          PORT: '8080',
        });

        const config = loadConfig();

        expect(config.slack.port).toBe(8080);
      });
    });

    describe('LLM Configuration', () => {
      it('should load all API keys when provided', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
          ANTHROPIC_API_KEY: validApiKeys.anthropic,
          GOOGLE_API_KEY: validApiKeys.google,
          OPENROUTER_API_KEY: validApiKeys.openrouter,
          XAI_API_KEY: validApiKeys.xai,
          MISTRAL_API_KEY: validApiKeys.mistral,
          DEEPSEEK_API_KEY: validApiKeys.deepseek,
          MINIMAX_API_KEY: validApiKeys.minimax,
        });

        const config = loadConfig();

        expect(config.llm.openaiApiKey).toBe(validApiKeys.openai);
        expect(config.llm.anthropicApiKey).toBe(validApiKeys.anthropic);
        expect(config.llm.googleApiKey).toBe(validApiKeys.google);
        expect(config.llm.openrouterApiKey).toBe(validApiKeys.openrouter);
        expect(config.llm.xaiApiKey).toBe(validApiKeys.xai);
        expect(config.llm.mistralApiKey).toBe(validApiKeys.mistral);
        expect(config.llm.deepseekApiKey).toBe(validApiKeys.deepseek);
        expect(config.llm.minimaxApiKey).toBe(validApiKeys.minimax);
      });

      it('should use default maxTokens 1000 when MAX_TOKENS not set', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });

        const config = loadConfig();

        expect(config.llm.maxTokens).toBe(1000);
      });

      it('should use custom maxTokens when MAX_TOKENS is set', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
          MAX_TOKENS: '2000',
        });

        const config = loadConfig();

        expect(config.llm.maxTokens).toBe(2000);
      });

      it('should use default temperature 0.7 when TEMPERATURE not set', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });

        const config = loadConfig();

        expect(config.llm.temperature).toBe(0.7);
      });

      it('should use custom temperature when TEMPERATURE is set', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
          TEMPERATURE: '0.9',
        });

        const config = loadConfig();

        expect(config.llm.temperature).toBe(0.9);
      });

      it('should handle undefined API keys', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
        // Clear all other LLM API keys to ensure they're undefined
        delete process.env.ANTHROPIC_API_KEY;
        delete process.env.GOOGLE_API_KEY;
        delete process.env.OPENROUTER_API_KEY;
        delete process.env.XAI_API_KEY;
        delete process.env.MISTRAL_API_KEY;
        delete process.env.DEEPSEEK_API_KEY;
        delete process.env.MINIMAX_API_KEY;

        const config = loadConfig();

        expect(config.llm.anthropicApiKey).toBeUndefined();
        expect(config.llm.googleApiKey).toBeUndefined();
        expect(config.llm.openrouterApiKey).toBeUndefined();
      });
    });

    describe('Config Structure', () => {
      it('should return proper AppConfig structure', () => {
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });

        const config = loadConfig();

        expect(config).toHaveProperty('slack');
        expect(config).toHaveProperty('llm');
        expect(config.slack).toHaveProperty('botToken');
        expect(config.slack).toHaveProperty('signingSecret');
        expect(config.slack).toHaveProperty('appToken');
        expect(config.slack).toHaveProperty('port');
        expect(config.llm).toHaveProperty('defaultModel');
        expect(config.llm).toHaveProperty('maxTokens');
        expect(config.llm).toHaveProperty('temperature');
      });
    });
  });

  describe('getApiKeyForModel', () => {
    let config: AppConfig;

    beforeEach(() => {
      cleanupEnv = mockEnv({
        ...baseSlackEnv,
        OPENAI_API_KEY: validApiKeys.openai,
        ANTHROPIC_API_KEY: validApiKeys.anthropic,
        GOOGLE_API_KEY: validApiKeys.google,
        OPENROUTER_API_KEY: validApiKeys.openrouter,
        XAI_API_KEY: validApiKeys.xai,
        MISTRAL_API_KEY: validApiKeys.mistral,
        DEEPSEEK_API_KEY: validApiKeys.deepseek,
        MINIMAX_API_KEY: validApiKeys.minimax,
      });

      config = loadConfig();
    });

    describe('OpenRouter Models', () => {
      it('should return OpenRouter API key for models with /', () => {
        const apiKey = getApiKeyForModel(config, LLMModel.OPENROUTER_CLAUDE_SONNET);

        expect(apiKey).toBe(validApiKeys.openrouter);
      });

      it('should handle all OpenRouter model formats', () => {
        const models = [
          LLMModel.OPENROUTER_CLAUDE_SONNET,
          LLMModel.OPENROUTER_GPT_4,
          LLMModel.OPENROUTER_GEMINI_PRO,
          LLMModel.QWEN_2_5_72B,
        ];

        models.forEach((model) => {
          const apiKey = getApiKeyForModel(config, model);
          expect(apiKey).toBe(validApiKeys.openrouter);
        });
      });

      it('should throw error when OpenRouter key not configured', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
        delete process.env.OPENROUTER_API_KEY;
        const configWithoutOpenRouter = loadConfig();

        expect(() =>
          getApiKeyForModel(configWithoutOpenRouter, LLMModel.OPENROUTER_CLAUDE_SONNET)
        ).toThrow('OpenRouter API key not configured');
      });
    });

    describe('OpenAI Models', () => {
      it('should return OpenAI API key for gpt- models', () => {
        const apiKey = getApiKeyForModel(config, LLMModel.OPENAI_GPT_4);

        expect(apiKey).toBe(validApiKeys.openai);
      });

      it('should throw error when OpenAI key not configured', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          ANTHROPIC_API_KEY: validApiKeys.anthropic,
        });
        delete process.env.OPENAI_API_KEY;
        const configWithoutOpenAI = loadConfig();

        expect(() =>
          getApiKeyForModel(configWithoutOpenAI, LLMModel.OPENAI_GPT_4)
        ).toThrow('OpenAI API key not configured');
      });
    });

    describe('Anthropic Models', () => {
      it('should return Anthropic API key for claude- models', () => {
        const apiKey = getApiKeyForModel(config, LLMModel.ANTHROPIC_CLAUDE_SONNET);

        expect(apiKey).toBe(validApiKeys.anthropic);
      });

      it('should throw error when Anthropic key not configured', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
        delete process.env.ANTHROPIC_API_KEY;
        const configWithoutAnthropic = loadConfig();

        expect(() =>
          getApiKeyForModel(configWithoutAnthropic, LLMModel.ANTHROPIC_CLAUDE_SONNET)
        ).toThrow('Anthropic API key not configured');
      });
    });

    describe('Google Models', () => {
      it('should return Google API key for gemini- models', () => {
        const apiKey = getApiKeyForModel(config, LLMModel.GOOGLE_GEMINI_PRO);

        expect(apiKey).toBe(validApiKeys.google);
      });

      it('should throw error when Google key not configured', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
        delete process.env.GOOGLE_API_KEY;
        const configWithoutGoogle = loadConfig();

        expect(() =>
          getApiKeyForModel(configWithoutGoogle, LLMModel.GOOGLE_GEMINI_PRO)
        ).toThrow('Google API key not configured');
      });
    });

    describe('xAI Models', () => {
      it('should return xAI API key for grok- models', () => {
        const apiKey = getApiKeyForModel(config, LLMModel.XAI_GROK_2);

        expect(apiKey).toBe(validApiKeys.xai);
      });

      it('should throw error when xAI key not configured', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
        const configWithoutXAI = loadConfig();

        expect(() =>
          getApiKeyForModel(configWithoutXAI, LLMModel.XAI_GROK_2)
        ).toThrow('xAI API key not configured');
      });
    });

    describe('Mistral Models', () => {
      it('should return Mistral API key for mistral- models', () => {
        const apiKey = getApiKeyForModel(config, LLMModel.MISTRAL_LARGE);

        expect(apiKey).toBe(validApiKeys.mistral);
      });

      it('should throw error when Mistral key not configured', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
        delete process.env.MISTRAL_API_KEY;
        const configWithoutMistral = loadConfig();

        expect(() =>
          getApiKeyForModel(configWithoutMistral, LLMModel.MISTRAL_LARGE)
        ).toThrow('Mistral API key not configured');
      });
    });

    describe('DeepSeek Models', () => {
      it('should return DeepSeek API key for deepseek- models', () => {
        const apiKey = getApiKeyForModel(config, LLMModel.DEEPSEEK_CHAT);

        expect(apiKey).toBe(validApiKeys.deepseek);
      });

      it('should throw error when DeepSeek key not configured', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
        const configWithoutDeepSeek = loadConfig();

        expect(() =>
          getApiKeyForModel(configWithoutDeepSeek, LLMModel.DEEPSEEK_CHAT)
        ).toThrow('DeepSeek API key not configured');
      });
    });

    describe('MiniMax Models', () => {
      it('should return MiniMax API key for abab models', () => {
        const apiKey = getApiKeyForModel(config, LLMModel.MINIMAX_ABAB6_5);

        expect(apiKey).toBe(validApiKeys.minimax);
      });

      it('should throw error when MiniMax key not configured', () => {
        if (cleanupEnv) cleanupEnv();
        cleanupEnv = mockEnv({
          ...baseSlackEnv,
          OPENAI_API_KEY: validApiKeys.openai,
        });
        const configWithoutMiniMax = loadConfig();

        expect(() =>
          getApiKeyForModel(configWithoutMiniMax, LLMModel.MINIMAX_ABAB6_5)
        ).toThrow('MiniMax API key not configured');
      });
    });

    describe('Unknown Models', () => {
      it('should throw error for unknown model', () => {
        expect(() =>
          getApiKeyForModel(config, 'unknown-model-xyz' as LLMModel)
        ).toThrow('Unknown model: unknown-model-xyz');
      });
    });
  });
});
