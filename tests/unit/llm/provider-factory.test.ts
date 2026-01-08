/**
 * Unit Tests for LLM Provider Factory
 * Tests provider selection logic for all supported models
 */

import { describe, it, expect } from '@jest/globals';
import { LLMProviderFactory } from '../../../src/llm/provider-factory';
import { LLMConfig, LLMModel } from '../../../src/llm/types';
import { validApiKeys, testModels } from '../../fixtures/test-data';

describe('LLMProviderFactory', () => {
  describe('createProvider', () => {
    describe('OpenAI Provider', () => {
      it('should create OpenAI provider for gpt-4-turbo-preview', () => {
        const config: LLMConfig = {
          model: LLMModel.OPENAI_GPT_4,
          apiKey: validApiKeys.openai,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('openai');
      });

      it('should create OpenAI provider for all gpt- prefixed models', () => {
        testModels.openai.forEach((model) => {
          const config: LLMConfig = {
            model: model as LLMModel,
            apiKey: validApiKeys.openai,
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe('openai');
        });
      });

      it('should pass through config parameters', () => {
        const config: LLMConfig = {
          model: LLMModel.OPENAI_GPT_4,
          apiKey: validApiKeys.openai,
          maxTokens: 2000,
          temperature: 0.5,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('openai');
      });
    });

    describe('Anthropic Provider', () => {
      it('should create Anthropic provider for claude-sonnet-4', () => {
        const config: LLMConfig = {
          model: LLMModel.ANTHROPIC_CLAUDE_SONNET,
          apiKey: validApiKeys.anthropic,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('anthropic');
      });

      it('should create Anthropic provider for all claude- prefixed models', () => {
        testModels.anthropic.forEach((model) => {
          const config: LLMConfig = {
            model: model as LLMModel,
            apiKey: validApiKeys.anthropic,
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe('anthropic');
        });
      });
    });

    describe('Google Provider', () => {
      it('should create Google provider for gemini-1.5-pro', () => {
        const config: LLMConfig = {
          model: LLMModel.GOOGLE_GEMINI_PRO,
          apiKey: validApiKeys.google,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('google');
      });

      it('should create Google provider for all gemini- prefixed models', () => {
        testModels.google.forEach((model) => {
          const config: LLMConfig = {
            model: model as LLMModel,
            apiKey: validApiKeys.google,
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe('google');
        });
      });
    });

    describe('OpenRouter Provider', () => {
      it('should create OpenRouter provider for models with /', () => {
        const config: LLMConfig = {
          model: LLMModel.OPENROUTER_CLAUDE_SONNET,
          apiKey: validApiKeys.openrouter,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('openrouter');
      });

      it('should create OpenRouter provider for all slash-formatted models', () => {
        testModels.openrouter.forEach((model) => {
          const config: LLMConfig = {
            model: model as LLMModel,
            apiKey: validApiKeys.openrouter,
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe('openrouter');
        });
      });

      it('should prioritize OpenRouter for models with / even if they have other prefixes', () => {
        const config: LLMConfig = {
          model: 'anthropic/claude-sonnet-4.5' as LLMModel,
          apiKey: validApiKeys.openrouter,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider.name).toBe('openrouter');
      });
    });

    describe('xAI Provider (OpenAI-compatible)', () => {
      it('should create xAI provider for grok-2-latest', () => {
        const config: LLMConfig = {
          model: LLMModel.XAI_GROK_2,
          apiKey: validApiKeys.xai,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('xai');
      });

      it('should create xAI provider for all grok- prefixed models', () => {
        testModels.xai.forEach((model) => {
          const config: LLMConfig = {
            model: model as LLMModel,
            apiKey: validApiKeys.xai,
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe('xai');
        });
      });
    });

    describe('Mistral Provider (OpenAI-compatible)', () => {
      it('should create Mistral provider for mistral-large-latest', () => {
        const config: LLMConfig = {
          model: LLMModel.MISTRAL_LARGE,
          apiKey: validApiKeys.mistral,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('mistral');
      });

      it('should create Mistral provider for all mistral- prefixed models', () => {
        testModels.mistral.forEach((model) => {
          const config: LLMConfig = {
            model: model as LLMModel,
            apiKey: validApiKeys.mistral,
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe('mistral');
        });
      });
    });

    describe('DeepSeek Provider (OpenAI-compatible)', () => {
      it('should create DeepSeek provider for deepseek-chat', () => {
        const config: LLMConfig = {
          model: LLMModel.DEEPSEEK_CHAT,
          apiKey: validApiKeys.deepseek,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('deepseek');
      });

      it('should create DeepSeek provider for all deepseek- prefixed models', () => {
        testModels.deepseek.forEach((model) => {
          const config: LLMConfig = {
            model: model as LLMModel,
            apiKey: validApiKeys.deepseek,
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe('deepseek');
        });
      });
    });

    describe('MiniMax Provider (OpenAI-compatible)', () => {
      it('should create MiniMax provider for abab6.5-chat', () => {
        const config: LLMConfig = {
          model: LLMModel.MINIMAX_ABAB6_5,
          apiKey: validApiKeys.minimax,
        };

        const provider = LLMProviderFactory.createProvider(config);

        expect(provider).toBeDefined();
        expect(provider.name).toBe('minimax');
      });

      it('should create MiniMax provider for all abab prefixed models', () => {
        testModels.minimax.forEach((model) => {
          const config: LLMConfig = {
            model: model as LLMModel,
            apiKey: validApiKeys.minimax,
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe('minimax');
        });
      });
    });

    describe('Error Handling', () => {
      it('should throw error for unsupported model', () => {
        const config: LLMConfig = {
          model: 'unsupported-model-xyz' as LLMModel,
          apiKey: 'test-key',
        };

        expect(() => LLMProviderFactory.createProvider(config)).toThrow('Unsupported model');
      });

      it('should throw error with model name in message', () => {
        const config: LLMConfig = {
          model: 'invalid-model' as LLMModel,
          apiKey: 'test-key',
        };

        expect(() => LLMProviderFactory.createProvider(config)).toThrow('invalid-model');
      });

      it('should throw error for empty model string', () => {
        const config: LLMConfig = {
          model: '' as LLMModel,
          apiKey: 'test-key',
        };

        expect(() => LLMProviderFactory.createProvider(config)).toThrow('Unsupported model');
      });
    });

    describe('Provider Priority', () => {
      it('should check for / first before other patterns', () => {
        // This tests that OpenRouter is prioritized for slash-containing models
        const config: LLMConfig = {
          model: 'gpt-4/special' as LLMModel, // Contains both gpt- and /
          apiKey: validApiKeys.openrouter,
        };

        const provider = LLMProviderFactory.createProvider(config);

        // Should be OpenRouter, not OpenAI, because / is checked first
        expect(provider.name).toBe('openrouter');
      });
    });

    describe('All Supported Models Coverage', () => {
      const testCases: Array<{ model: LLMModel; expectedProvider: string }> = [
        { model: LLMModel.OPENAI_GPT_4, expectedProvider: 'openai' },
        { model: LLMModel.ANTHROPIC_CLAUDE_SONNET, expectedProvider: 'anthropic' },
        { model: LLMModel.GOOGLE_GEMINI_PRO, expectedProvider: 'google' },
        { model: LLMModel.OPENROUTER_CLAUDE_SONNET, expectedProvider: 'openrouter' },
        { model: LLMModel.OPENROUTER_GPT_4, expectedProvider: 'openrouter' },
        { model: LLMModel.OPENROUTER_GEMINI_PRO, expectedProvider: 'openrouter' },
        { model: LLMModel.XAI_GROK_BETA, expectedProvider: 'xai' },
        { model: LLMModel.XAI_GROK_2, expectedProvider: 'xai' },
        { model: LLMModel.MISTRAL_LARGE, expectedProvider: 'mistral' },
        { model: LLMModel.MISTRAL_MEDIUM, expectedProvider: 'mistral' },
        { model: LLMModel.MISTRAL_SMALL, expectedProvider: 'mistral' },
        { model: LLMModel.DEEPSEEK_CHAT, expectedProvider: 'deepseek' },
        { model: LLMModel.DEEPSEEK_CODER, expectedProvider: 'deepseek' },
        { model: LLMModel.MINIMAX_ABAB6_5, expectedProvider: 'minimax' },
        { model: LLMModel.MINIMAX_ABAB6_5S, expectedProvider: 'minimax' },
        { model: LLMModel.QWEN_2_5_72B, expectedProvider: 'openrouter' },
      ];

      testCases.forEach(({ model, expectedProvider }) => {
        it(`should create ${expectedProvider} provider for ${model}`, () => {
          const config: LLMConfig = {
            model,
            apiKey: 'test-key',
          };

          const provider = LLMProviderFactory.createProvider(config);

          expect(provider.name).toBe(expectedProvider);
        });
      });
    });
  });

  describe('getDefaultModel', () => {
    it('should return default model', () => {
      const defaultModel = LLMProviderFactory.getDefaultModel();

      expect(defaultModel).toBeDefined();
      expect(typeof defaultModel).toBe('string');
    });

    it('should return Anthropic Claude Sonnet as default', () => {
      const defaultModel = LLMProviderFactory.getDefaultModel();

      expect(defaultModel).toBe(LLMModel.ANTHROPIC_CLAUDE_SONNET);
    });

    it('should return a supported model', () => {
      const defaultModel = LLMProviderFactory.getDefaultModel();

      const config: LLMConfig = {
        model: defaultModel,
        apiKey: 'test-key',
      };

      // Should not throw
      expect(() => LLMProviderFactory.createProvider(config)).not.toThrow();
    });
  });
});
