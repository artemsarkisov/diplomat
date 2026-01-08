/**
 * Unit Tests for Slack Handler
 * Tests Slack command routing, admin authorization, workspace configuration, and message reformulation
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { SlackHandler } from '../../../src/slack/slack-handler';
import { LLMProvider } from '../../../src/llm/types';
import { SystemPromptManager } from '../../../src/prompt/system-prompt';
import { WorkspaceStorage } from '../../../src/storage/workspace-storage';
import { mockEnv, createTempDir, cleanupTempDir } from '../../helpers/test-utils';
import { validApiKeys } from '../../fixtures/test-data';
import * as path from 'path';

// Mock modules
jest.mock('../../../src/storage/index', () => ({
  getWorkspaceStorage: jest.fn(),
}));

describe('SlackHandler', () => {
  let slackHandler: SlackHandler;
  let mockApp: any;
  let mockProvider: LLMProvider;
  let mockPromptManager: SystemPromptManager;
  let mockStorage: jest.Mocked<WorkspaceStorage>;
  let cleanupEnv: (() => void) | null = null;
  let tempDir: string;
  let storagePath: string;

  beforeEach(() => {
    // Setup temp directory for storage
    tempDir = createTempDir();
    storagePath = path.join(tempDir, 'test-configs.json');

    // Setup environment
    cleanupEnv = mockEnv({
      NODE_ENV: 'test',
      ENCRYPTION_SECRET: 'test-encryption-secret-32-chars',
    });

    // Create mock Slack App
    mockApp = {
      command: jest.fn(),
      shortcut: jest.fn(),
      view: jest.fn(),
    };

    // Create mock LLM Provider
    const mockGenerateResponse = jest.fn() as any;
    mockGenerateResponse.mockResolvedValue('Reformulated message');

    mockProvider = {
      name: 'test-provider',
      generateResponse: mockGenerateResponse,
    } as LLMProvider;

    // Create mock SystemPromptManager
    mockPromptManager = {
      getPrompt: jest.fn().mockReturnValue('System prompt'),
    } as any;

    // Create mock storage
    mockStorage = {
      getConfig: jest.fn(),
      getConfigMetadata: jest.fn(),
      setConfig: jest.fn(),
      deleteConfig: jest.fn(),
      hasConfig: jest.fn(),
    } as any;

    // Mock getWorkspaceStorage to return our mock
    const { getWorkspaceStorage } = require('../../../src/storage/index');
    (getWorkspaceStorage as jest.Mock).mockReturnValue(mockStorage);

    // Create SlackHandler instance
    slackHandler = new SlackHandler(mockApp, mockProvider, mockPromptManager);
  });

  afterEach(() => {
    if (cleanupEnv) {
      cleanupEnv();
      cleanupEnv = null;
    }
    cleanupTempDir(tempDir);
    jest.clearAllMocks();
  });

  describe('Constructor and Initialization', () => {
    it('should create SlackHandler instance', () => {
      expect(slackHandler).toBeDefined();
      expect(slackHandler).toBeInstanceOf(SlackHandler);
    });

    it('should register /diplomat command handler', () => {
      expect(mockApp.command).toHaveBeenCalledWith('/diplomat', expect.any(Function));
    });

    it('should register message shortcut handler', () => {
      expect(mockApp.shortcut).toHaveBeenCalledWith('rewrite_with_diplomat', expect.any(Function));
    });

    it('should register modal submission handler', () => {
      expect(mockApp.view).toHaveBeenCalledWith('diplomat_setup_modal', expect.any(Function));
    });
  });

  describe('validateApiKeyFormat', () => {
    it('should reject empty API key', () => {
      const result = (slackHandler as any).validateApiKeyFormat('openai', '');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('empty');
    });

    it('should reject API key that is too short', () => {
      const result = (slackHandler as any).validateApiKeyFormat('openai', 'short');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('too short');
    });

    it('should reject API key that is too long', () => {
      const longKey = 'x'.repeat(600);
      const result = (slackHandler as any).validateApiKeyFormat('openai', longKey);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('too long');
    });

    describe('OpenAI validation', () => {
      it('should accept valid OpenAI key', () => {
        const result = (slackHandler as any).validateApiKeyFormat('openai', validApiKeys.openai);
        expect(result.valid).toBe(true);
      });

      it('should reject OpenAI key without sk- prefix', () => {
        const result = (slackHandler as any).validateApiKeyFormat('openai', 'invalid-key-format-123456789012345678901234567890');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('sk-');
      });

      it('should reject OpenAI key that is too short', () => {
        const result = (slackHandler as any).validateApiKeyFormat('openai', 'sk-short');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('too short');
      });
    });

    describe('Anthropic validation', () => {
      it('should accept valid Anthropic key', () => {
        const result = (slackHandler as any).validateApiKeyFormat('anthropic', validApiKeys.anthropic);
        expect(result.valid).toBe(true);
      });

      it('should reject Anthropic key without sk-ant- prefix', () => {
        const result = (slackHandler as any).validateApiKeyFormat('anthropic', 'sk-invalid-key-format');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('sk-ant-');
      });
    });

    describe('Google validation', () => {
      it('should accept valid Google key', () => {
        const result = (slackHandler as any).validateApiKeyFormat('google', validApiKeys.google);
        expect(result.valid).toBe(true);
      });

      it('should reject Google key that is too short', () => {
        const result = (slackHandler as any).validateApiKeyFormat('google', 'short-key-12345');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('too short');
      });
    });

    describe('OpenRouter validation', () => {
      it('should accept valid OpenRouter key', () => {
        const result = (slackHandler as any).validateApiKeyFormat('openrouter', validApiKeys.openrouter);
        expect(result.valid).toBe(true);
      });

      it('should reject OpenRouter key without sk-or- prefix', () => {
        const result = (slackHandler as any).validateApiKeyFormat('openrouter', 'sk-invalid-key');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('sk-or-');
      });
    });

    describe('xAI validation', () => {
      it('should accept valid xAI key', () => {
        const result = (slackHandler as any).validateApiKeyFormat('xai', validApiKeys.xai);
        expect(result.valid).toBe(true);
      });

      it('should reject xAI key without xai- prefix', () => {
        const result = (slackHandler as any).validateApiKeyFormat('xai', 'invalid-key-format');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('xai-');
      });
    });

    describe('Mistral validation', () => {
      it('should accept valid Mistral key', () => {
        const result = (slackHandler as any).validateApiKeyFormat('mistral', validApiKeys.mistral);
        expect(result.valid).toBe(true);
      });

      it('should reject Mistral key that is too short', () => {
        const result = (slackHandler as any).validateApiKeyFormat('mistral', 'short-key');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('too short');
      });
    });

    describe('DeepSeek validation', () => {
      it('should accept valid DeepSeek key', () => {
        const result = (slackHandler as any).validateApiKeyFormat('deepseek', validApiKeys.deepseek);
        expect(result.valid).toBe(true);
      });

      it('should reject DeepSeek key without sk- prefix', () => {
        const result = (slackHandler as any).validateApiKeyFormat('deepseek', 'invalid-key-format-123456789012');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('sk-');
      });
    });

    describe('MiniMax validation', () => {
      it('should accept valid MiniMax key', () => {
        const result = (slackHandler as any).validateApiKeyFormat('minimax', validApiKeys.minimax);
        expect(result.valid).toBe(true);
      });

      it('should reject MiniMax key that is too short', () => {
        const result = (slackHandler as any).validateApiKeyFormat('minimax', 'short-key');
        expect(result.valid).toBe(false);
        expect(result.error).toContain('too short');
      });
    });

    it('should accept unknown provider with basic validation', () => {
      const result = (slackHandler as any).validateApiKeyFormat('unknown-provider', 'valid-key-with-enough-length');
      expect(result.valid).toBe(true);
    });
  });

  describe('isWorkspaceAdmin', () => {
    let mockClient: any;

    beforeEach(() => {
      mockClient = {
        users: {
          info: jest.fn(),
        },
      };
    });

    it('should return true for workspace admin', async () => {
      mockClient.users.info.mockResolvedValue({
        user: { is_admin: true },
      });

      const result = await (slackHandler as any).isWorkspaceAdmin('U123', 'T123', mockClient);

      expect(result).toBe(true);
      expect(mockClient.users.info).toHaveBeenCalledWith({ user: 'U123' });
    });

    it('should return true for workspace owner', async () => {
      mockClient.users.info.mockResolvedValue({
        user: { is_owner: true },
      });

      const result = await (slackHandler as any).isWorkspaceAdmin('U123', 'T123', mockClient);

      expect(result).toBe(true);
    });

    it('should return false for regular user', async () => {
      mockClient.users.info.mockResolvedValue({
        user: { is_admin: false, is_owner: false },
      });

      const result = await (slackHandler as any).isWorkspaceAdmin('U123', 'T123', mockClient);

      expect(result).toBe(false);
    });

    it('should fail closed on API error', async () => {
      mockClient.users.info.mockRejectedValue(new Error('API error'));

      const result = await (slackHandler as any).isWorkspaceAdmin('U123', 'T123', mockClient);

      expect(result).toBe(false);
    });

    it('should allow bypass in development mode', async () => {
      if (cleanupEnv) cleanupEnv();
      cleanupEnv = mockEnv({
        NODE_ENV: 'development',
        ALLOW_ADMIN_BYPASS: 'true',
        ENCRYPTION_SECRET: 'test-secret',
      });

      mockClient.users.info.mockRejectedValue(new Error('API error'));

      const result = await (slackHandler as any).isWorkspaceAdmin('U123', 'T123', mockClient);

      expect(result).toBe(true);
    });
  });

  describe('getDefaultModelForProvider', () => {
    it('should return correct default for openrouter', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('openrouter');
      expect(model).toBe('anthropic/claude-sonnet-4.5');
    });

    it('should return correct default for anthropic', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('anthropic');
      expect(model).toBe('claude-sonnet-4-5-20250929');
    });

    it('should return correct default for openai', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('openai');
      expect(model).toBe('gpt-4-turbo-preview');
    });

    it('should return correct default for google', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('google');
      expect(model).toBe('gemini-1.5-pro');
    });

    it('should return correct default for mistral', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('mistral');
      expect(model).toBe('mistral-large-latest');
    });

    it('should return correct default for xai', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('xai');
      expect(model).toBe('grok-2-latest');
    });

    it('should return correct default for deepseek', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('deepseek');
      expect(model).toBe('deepseek-chat');
    });

    it('should return correct default for minimax', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('minimax');
      expect(model).toBe('abab6.5-chat');
    });

    it('should return openrouter default for unknown provider', () => {
      const model = (slackHandler as any).getDefaultModelForProvider('unknown');
      expect(model).toBe('anthropic/claude-sonnet-4.5');
    });
  });

  describe('getProviderForWorkspace', () => {
    it('should return workspace provider when config exists', async () => {
      mockStorage.getConfig.mockResolvedValue({
        teamId: 'T123',
        provider: 'anthropic',
        apiKey: validApiKeys.anthropic,
        model: 'claude-sonnet-4-5-20250929',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const provider = await (slackHandler as any).getProviderForWorkspace('T123');

      expect(provider).toBeDefined();
      expect(mockStorage.getConfig).toHaveBeenCalledWith('T123', undefined);
    });

    it('should return default provider when no config exists', async () => {
      mockStorage.getConfig.mockResolvedValue(null);

      const provider = await (slackHandler as any).getProviderForWorkspace('T123');

      expect(provider).toBe(mockProvider);
    });

    it('should handle enterprise workspace', async () => {
      mockStorage.getConfig.mockResolvedValue({
        teamId: 'T123',
        enterpriseId: 'E123',
        provider: 'openai',
        apiKey: validApiKeys.openai,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      await (slackHandler as any).getProviderForWorkspace('T123', 'E123');

      expect(mockStorage.getConfig).toHaveBeenCalledWith('T123', 'E123');
    });

    it('should return default provider on error', async () => {
      mockStorage.getConfig.mockRejectedValue(new Error('Storage error'));

      const provider = await (slackHandler as any).getProviderForWorkspace('T123');

      expect(provider).toBe(mockProvider);
    });
  });
});
