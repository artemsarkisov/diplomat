/**
 * Test Utilities and Helper Functions
 */

import * as fs from 'fs';
import * as path from 'path';

/**
 * Create a temporary directory for testing
 */
export function createTempDir(): string {
  const tmpDir = path.join(__dirname, '../../tmp-test-' + Date.now());
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }
  return tmpDir;
}

/**
 * Clean up temporary directory
 */
export function cleanupTempDir(dirPath: string): void {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
}

/**
 * Create a temporary test file
 */
export function createTempFile(dir: string, filename: string, content: string): string {
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, content, 'utf-8');
  return filePath;
}

/**
 * Wait for a specified number of milliseconds
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Mock environment variables for a test
 */
export function mockEnv(vars: Record<string, string>): () => void {
  const originalEnv = { ...process.env };

  Object.entries(vars).forEach(([key, value]) => {
    process.env[key] = value;
  });

  // Return cleanup function
  return () => {
    process.env = originalEnv;
  };
}

/**
 * Generate a random string for testing
 */
export function randomString(length: number = 10): string {
  return Math.random().toString(36).substring(2, 2 + length);
}

/**
 * Generate a test API key for a specific provider
 */
export function generateTestApiKey(provider: string): string {
  switch (provider) {
    case 'openai':
      return `sk-test-${randomString(40)}`;
    case 'anthropic':
      return `sk-ant-test-${randomString(40)}`;
    case 'google':
      return randomString(39);
    case 'openrouter':
      return `sk-or-test-${randomString(40)}`;
    case 'xai':
      return `xai-test-${randomString(40)}`;
    case 'mistral':
      return randomString(32);
    case 'deepseek':
      return `sk-test-${randomString(40)}`;
    case 'minimax':
      return randomString(32);
    default:
      return randomString(32);
  }
}

/**
 * Create a mock Slack client
 */
export function createMockSlackClient() {
  return {
    users: {
      info: jest.fn().mockResolvedValue({
        user: {
          is_admin: true,
          is_owner: false,
        },
      }),
    },
    chat: {
      postMessage: jest.fn().mockResolvedValue({ ok: true }),
      postEphemeral: jest.fn().mockResolvedValue({ ok: true }),
    },
    views: {
      open: jest.fn().mockResolvedValue({ ok: true }),
      update: jest.fn().mockResolvedValue({ ok: true }),
    },
  };
}

/**
 * Create a mock Slack command event
 */
export function createMockSlackCommand(text: string = '', userId: string = 'U123', teamId: string = 'T123') {
  return {
    command: {
      text,
      user_id: userId,
      team_id: teamId,
      channel_id: 'C123',
      response_url: 'https://hooks.slack.com/commands/1234/5678',
    },
    ack: jest.fn().mockResolvedValue(undefined),
    respond: jest.fn().mockResolvedValue(undefined),
    client: createMockSlackClient(),
  };
}

/**
 * Create a mock Slack modal submission
 */
export function createMockModalSubmission(provider: string, apiKey: string, model?: string) {
  return {
    body: {
      team: { id: 'T123' },
      user: { id: 'U123' },
      enterprise: undefined,
    },
    view: {
      state: {
        values: {
          provider_block: {
            provider_select: {
              selected_option: {
                value: provider,
              },
            },
          },
          api_key_block: {
            api_key_input: {
              value: apiKey,
            },
          },
          model_block: model ? {
            model_input: {
              value: model,
            },
          } : {},
        },
      },
    },
    ack: jest.fn().mockResolvedValue(undefined),
    client: createMockSlackClient(),
  };
}

/**
 * Assert that a function throws with a specific message
 */
export async function expectToThrow(fn: () => Promise<any>, errorMessage?: string): Promise<void> {
  try {
    await fn();
    throw new Error('Expected function to throw, but it did not');
  } catch (error) {
    if (error instanceof Error && errorMessage) {
      expect(error.message).toContain(errorMessage);
    }
  }
}
