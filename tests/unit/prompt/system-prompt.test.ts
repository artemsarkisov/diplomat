/**
 * Unit Tests for System Prompt Manager
 * Tests prompt management, custom prompts, and default prompt content
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import { SystemPromptManager, DEFAULT_SYSTEM_PROMPT } from '../../../src/prompt/system-prompt';

describe('SystemPromptManager', () => {
  let promptManager: SystemPromptManager;

  beforeEach(() => {
    promptManager = new SystemPromptManager();
  });

  describe('Constructor and Initialization', () => {
    it('should create SystemPromptManager instance', () => {
      expect(promptManager).toBeDefined();
      expect(promptManager).toBeInstanceOf(SystemPromptManager);
    });

    it('should initialize without custom prompt', () => {
      expect(promptManager.hasCustomPrompt()).toBe(false);
    });

    it('should return default prompt initially', () => {
      const prompt = promptManager.getPrompt();
      expect(prompt).toBe(DEFAULT_SYSTEM_PROMPT);
    });
  });

  describe('getPrompt', () => {
    it('should return default prompt when no custom prompt is set', () => {
      const prompt = promptManager.getPrompt();

      expect(prompt).toBe(DEFAULT_SYSTEM_PROMPT);
      expect(prompt).toContain('Diplomat');
      expect(prompt).toContain('reformulates workplace chat messages');
    });

    it('should return custom prompt when set', () => {
      const customPrompt = 'This is a custom system prompt for testing';
      promptManager.setCustomPrompt(customPrompt);

      const prompt = promptManager.getPrompt();

      expect(prompt).toBe(customPrompt);
      expect(prompt).not.toBe(DEFAULT_SYSTEM_PROMPT);
    });

    it('should return default prompt after reset', () => {
      promptManager.setCustomPrompt('Custom prompt');
      promptManager.resetToDefault();

      const prompt = promptManager.getPrompt();

      expect(prompt).toBe(DEFAULT_SYSTEM_PROMPT);
    });
  });

  describe('setCustomPrompt', () => {
    it('should store custom prompt', () => {
      const customPrompt = 'Custom prompt for testing';
      promptManager.setCustomPrompt(customPrompt);

      expect(promptManager.getPrompt()).toBe(customPrompt);
    });

    it('should allow updating custom prompt', () => {
      promptManager.setCustomPrompt('First custom prompt');
      promptManager.setCustomPrompt('Second custom prompt');

      expect(promptManager.getPrompt()).toBe('Second custom prompt');
    });

    it('should handle empty string as custom prompt', () => {
      promptManager.setCustomPrompt('');

      expect(promptManager.getPrompt()).toBe('');
      expect(promptManager.hasCustomPrompt()).toBe(true);
    });

    it('should handle multiline custom prompts', () => {
      const multilinePrompt = `Line 1
Line 2
Line 3`;
      promptManager.setCustomPrompt(multilinePrompt);

      expect(promptManager.getPrompt()).toBe(multilinePrompt);
    });

    it('should handle prompts with special characters', () => {
      const specialPrompt = 'Prompt with special chars: @#$%^&*()';
      promptManager.setCustomPrompt(specialPrompt);

      expect(promptManager.getPrompt()).toBe(specialPrompt);
    });
  });

  describe('resetToDefault', () => {
    it('should clear custom prompt', () => {
      promptManager.setCustomPrompt('Custom prompt');
      promptManager.resetToDefault();

      expect(promptManager.hasCustomPrompt()).toBe(false);
    });

    it('should restore default prompt after reset', () => {
      promptManager.setCustomPrompt('Custom prompt');
      promptManager.resetToDefault();

      expect(promptManager.getPrompt()).toBe(DEFAULT_SYSTEM_PROMPT);
    });

    it('should be idempotent', () => {
      promptManager.setCustomPrompt('Custom prompt');
      promptManager.resetToDefault();
      promptManager.resetToDefault();

      expect(promptManager.getPrompt()).toBe(DEFAULT_SYSTEM_PROMPT);
      expect(promptManager.hasCustomPrompt()).toBe(false);
    });

    it('should work when no custom prompt was set', () => {
      promptManager.resetToDefault();

      expect(promptManager.getPrompt()).toBe(DEFAULT_SYSTEM_PROMPT);
      expect(promptManager.hasCustomPrompt()).toBe(false);
    });
  });

  describe('hasCustomPrompt', () => {
    it('should return false initially', () => {
      expect(promptManager.hasCustomPrompt()).toBe(false);
    });

    it('should return true after setting custom prompt', () => {
      promptManager.setCustomPrompt('Custom prompt');

      expect(promptManager.hasCustomPrompt()).toBe(true);
    });

    it('should return false after reset', () => {
      promptManager.setCustomPrompt('Custom prompt');
      promptManager.resetToDefault();

      expect(promptManager.hasCustomPrompt()).toBe(false);
    });

    it('should return true even for empty string prompt', () => {
      promptManager.setCustomPrompt('');

      expect(promptManager.hasCustomPrompt()).toBe(true);
    });
  });

  describe('DEFAULT_SYSTEM_PROMPT', () => {
    it('should be defined', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toBeDefined();
      expect(typeof DEFAULT_SYSTEM_PROMPT).toBe('string');
      expect(DEFAULT_SYSTEM_PROMPT.length).toBeGreaterThan(0);
    });

    it('should contain key Diplomat branding', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Diplomat');
    });

    it('should describe core objective', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('reformulates');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('workplace');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('professional');
    });

    it('should include style and tone requirements', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Style & Tone');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Professional');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Clear and concise');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Polite');
    });

    it('should include structural requirements', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Structural Requirements');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('paragraphs');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('clarity');
    });

    it('should emphasize meaning preservation', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Meaning Preservation');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Do not introduce additional content');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Keep all the user\'s intended meaning');
    });

    it('should include safety guidelines', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Safety');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('no toxic or rude language');
    });

    it('should specify output format', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Output Format');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Return ONLY the rewritten message');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('without');
    });

    it('should mention Slack as target platform', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Slack');
    });

    it('should prohibit meta-commentary', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('meta-commentary');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('explanations');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('disclaimers');
    });

    it('should emphasize no new content creation', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Do NOT add new ideas');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('commitments');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('assumptions');
    });

    it('should specify tone characteristics', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('calm');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('factual');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('collaborative');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('solution-oriented');
    });

    it('should list things to avoid', () => {
      expect(DEFAULT_SYSTEM_PROMPT).toContain('Avoid');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('passive aggression');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('sarcasm');
      expect(DEFAULT_SYSTEM_PROMPT).toContain('blame');
    });
  });

  describe('Instance Isolation', () => {
    it('should maintain independent state across instances', () => {
      const manager1 = new SystemPromptManager();
      const manager2 = new SystemPromptManager();

      manager1.setCustomPrompt('Custom prompt 1');
      manager2.setCustomPrompt('Custom prompt 2');

      expect(manager1.getPrompt()).toBe('Custom prompt 1');
      expect(manager2.getPrompt()).toBe('Custom prompt 2');
    });

    it('should not affect other instances when resetting', () => {
      const manager1 = new SystemPromptManager();
      const manager2 = new SystemPromptManager();

      manager1.setCustomPrompt('Custom prompt');
      manager2.setCustomPrompt('Another prompt');

      manager1.resetToDefault();

      expect(manager1.getPrompt()).toBe(DEFAULT_SYSTEM_PROMPT);
      expect(manager2.getPrompt()).toBe('Another prompt');
    });
  });
});
