/**
 * Unit Tests for Encryption Module
 * Tests encryption, decryption, API key masking, and redaction functionality
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { encryptApiKey, decryptApiKey, maskApiKey, redactApiKeys } from '../../../src/storage/encryption';
import { mockEnv } from '../../helpers/test-utils';
import { testEncryption, validApiKeys } from '../../fixtures/test-data';

describe('Encryption Module', () => {
  let cleanupEnv: (() => void) | null = null;

  beforeEach(() => {
    // Ensure encryption secret is set for tests
    cleanupEnv = mockEnv({
      ENCRYPTION_SECRET: testEncryption.secrets.valid,
      NODE_ENV: 'test',
    });
  });

  afterEach(() => {
    if (cleanupEnv) {
      cleanupEnv();
      cleanupEnv = null;
    }
  });

  describe('encryptApiKey', () => {
    it('should encrypt an API key', () => {
      const encrypted = encryptApiKey(validApiKeys.openai);

      expect(encrypted).toBeDefined();
      expect(typeof encrypted).toBe('string');
      expect(encrypted).not.toBe(validApiKeys.openai);
      expect(encrypted.length).toBeGreaterThan(0);
    });

    it('should produce different encrypted outputs for same input (random salt)', () => {
      const key = validApiKeys.openai;
      const encrypted1 = encryptApiKey(key);
      const encrypted2 = encryptApiKey(key);

      expect(encrypted1).not.toBe(encrypted2);
    });

    it('should handle short API keys', () => {
      const encrypted = encryptApiKey(testEncryption.plaintext.short);
      expect(encrypted).toBeDefined();
      expect(typeof encrypted).toBe('string');
    });

    it('should handle long API keys', () => {
      const encrypted = encryptApiKey(testEncryption.plaintext.long);
      expect(encrypted).toBeDefined();
      expect(typeof encrypted).toBe('string');
    });

    it('should handle API keys with special characters', () => {
      const encrypted = encryptApiKey(testEncryption.plaintext.withSpecialChars);
      expect(encrypted).toBeDefined();
      expect(typeof encrypted).toBe('string');
    });
  });

  describe('decryptApiKey', () => {
    it('should decrypt an encrypted API key correctly', () => {
      const original = validApiKeys.openai;
      const encrypted = encryptApiKey(original);
      const decrypted = decryptApiKey(encrypted);

      expect(decrypted).toBe(original);
    });

    it('should handle round-trip encryption/decryption for all provider keys', () => {
      Object.entries(validApiKeys).forEach(([provider, key]) => {
        const encrypted = encryptApiKey(key);
        const decrypted = decryptApiKey(encrypted);
        expect(decrypted).toBe(key);
      });
    });

    it('should throw error for invalid encrypted data', () => {
      expect(() => decryptApiKey('invalid-data')).toThrow();
    });

    it('should throw error for corrupted encrypted data', () => {
      const encrypted = encryptApiKey(validApiKeys.openai);
      const corrupted = encrypted.substring(0, encrypted.length - 10) + 'corrupted';

      expect(() => decryptApiKey(corrupted)).toThrow();
    });

    it('should throw error for empty encrypted data', () => {
      expect(() => decryptApiKey('')).toThrow();
    });
  });

  describe('maskApiKey', () => {
    it('should mask long API keys correctly', () => {
      const masked = maskApiKey('sk-1234567890abcdefghijklmnop');
      expect(masked).toBe('sk-1...mnop');
    });

    it('should mask short keys with asterisks', () => {
      const masked = maskApiKey('short');
      expect(masked).toBe('****');
    });

    it('should handle OpenAI key format', () => {
      const masked = maskApiKey(validApiKeys.openai);
      expect(masked).toMatch(/^sk-.*\.\.\..{4}$/);
    });

    it('should handle Anthropic key format', () => {
      const masked = maskApiKey(validApiKeys.anthropic);
      expect(masked).toMatch(/^sk-a\.\.\..{4}$/);
    });

    it('should handle empty string', () => {
      const masked = maskApiKey('');
      expect(masked).toBe('****');
    });

    it('should handle keys with exactly 10 characters', () => {
      const masked = maskApiKey('1234567890');
      expect(masked).toBe('1234...7890');
    });
  });

  describe('redactApiKeys', () => {
    it('should redact OpenAI keys in text', () => {
      const text = `My OpenAI key is ${validApiKeys.openai}`;
      const redacted = redactApiKeys(text);

      expect(redacted).toContain('[REDACTED_API_KEY]');
      expect(redacted).not.toContain(validApiKeys.openai);
    });

    it('should redact Anthropic keys in text', () => {
      const text = `My Anthropic key is ${validApiKeys.anthropic}`;
      const redacted = redactApiKeys(text);

      expect(redacted).toContain('[REDACTED_API_KEY]');
      expect(redacted).not.toContain(validApiKeys.anthropic);
    });

    it('should redact multiple keys in same text', () => {
      const text = `OpenAI: ${validApiKeys.openai}, Anthropic: ${validApiKeys.anthropic}`;
      const redacted = redactApiKeys(text);

      expect(redacted).toContain('[REDACTED_API_KEY]');
      expect(redacted).not.toContain(validApiKeys.openai);
      expect(redacted).not.toContain(validApiKeys.anthropic);
    });

    it('should not modify text without API keys', () => {
      const text = 'This is a normal message without any keys';
      const redacted = redactApiKeys(text);

      expect(redacted).toBe(text);
    });

    it('should redact OpenRouter keys', () => {
      const text = `OpenRouter key: ${validApiKeys.openrouter}`;
      const redacted = redactApiKeys(text);

      expect(redacted).toContain('[REDACTED_API_KEY]');
      expect(redacted).not.toContain(validApiKeys.openrouter);
    });

    it('should handle empty string', () => {
      const redacted = redactApiKeys('');
      expect(redacted).toBe('');
    });
  });

  describe('Production Security', () => {
    it('should throw error in production without ENCRYPTION_SECRET', () => {
      if (cleanupEnv) cleanupEnv();

      cleanupEnv = mockEnv({
        NODE_ENV: 'production',
        ENCRYPTION_SECRET: '',
      });

      expect(() => encryptApiKey('test-key')).toThrow();
    });

    it('should allow fallback in development mode', () => {
      if (cleanupEnv) cleanupEnv();

      cleanupEnv = mockEnv({
        NODE_ENV: 'development',
        ENCRYPTION_SECRET: '',
        FALLBACK_ENCRYPTION_SECRET: 'fallback-secret-for-testing',
      });

      const encrypted = encryptApiKey('test-key');
      expect(encrypted).toBeDefined();
    });
  });
});
