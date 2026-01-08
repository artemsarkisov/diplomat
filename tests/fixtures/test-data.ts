/**
 * Test Data and Constants
 */

/**
 * Valid test API keys for each provider
 */
export const validApiKeys = {
  openai: 'sk-test1234567890abcdefghijklmnopqrstuvwxyz1234567890',
  anthropic: 'sk-ant-test1234567890abcdefghijklmnopqrstuvwxyz',
  google: 'AIzaSyTest1234567890abcdefghijklmnop',
  openrouter: 'sk-or-test1234567890abcdefghijklmnopqrstuvwxyz',
  xai: 'xai-test1234567890abcdefghijklmnopqrstuvwxyz',
  mistral: 'test1234567890abcdefghijklmnopqr',
  deepseek: 'sk-test1234567890abcdefghijklmnopqrstuvwxyz1234567890',
  minimax: 'test1234567890abcdefghij',
};

/**
 * Invalid test API keys for each provider
 */
export const invalidApiKeys = {
  openai: {
    wrongPrefix: 'xk-wrongprefix1234567890',
    tooShort: 'sk-short',
    empty: '',
    whitespace: '   ',
  },
  anthropic: {
    wrongPrefix: 'sk-wrong-prefix',
    missing: 'wrongformat',
    tooShort: 'sk-ant-x',
  },
  google: {
    tooShort: 'short',
    empty: '',
  },
  openrouter: {
    wrongPrefix: 'sk-wrong-prefix',
    tooShort: 'sk-or-x',
  },
  xai: {
    wrongPrefix: 'wrong-prefix',
    tooShort: 'xai-x',
  },
};

/**
 * Test workspace configurations
 */
export const testWorkspaces = {
  team1: {
    teamId: 'T123456',
    provider: 'openrouter',
    apiKey: validApiKeys.openrouter,
    model: 'anthropic/claude-sonnet-4.5',
  },
  team2: {
    teamId: 'T789012',
    provider: 'openai',
    apiKey: validApiKeys.openai,
    model: 'gpt-4-turbo-preview',
  },
  enterprise: {
    teamId: 'T345678',
    enterpriseId: 'E123456',
    provider: 'anthropic',
    apiKey: validApiKeys.anthropic,
    model: 'claude-sonnet-4-5-20250929',
  },
};

/**
 * Test user IDs
 */
export const testUsers = {
  admin: {
    userId: 'U_ADMIN_123',
    isAdmin: true,
    isOwner: false,
  },
  owner: {
    userId: 'U_OWNER_456',
    isAdmin: false,
    isOwner: true,
  },
  regularUser: {
    userId: 'U_REGULAR_789',
    isAdmin: false,
    isOwner: false,
  },
};

/**
 * Test model names for each provider
 */
export const testModels = {
  openai: [
    'gpt-4-turbo-preview',
    'gpt-4',
    'gpt-3.5-turbo',
  ],
  anthropic: [
    'claude-sonnet-4-5-20250929',
    'claude-sonnet-4',
    'claude-opus-4',
  ],
  google: [
    'gemini-1.5-pro',
    'gemini-1.5-flash',
    'gemini-pro',
  ],
  openrouter: [
    'anthropic/claude-sonnet-4.5',
    'openai/gpt-4-turbo',
    'google/gemini-pro-1.5',
    'qwen/qwen-2.5-72b-instruct',
  ],
  xai: [
    'grok-2-latest',
    'grok-beta',
  ],
  mistral: [
    'mistral-large-latest',
    'mistral-medium-latest',
    'mistral-small-latest',
  ],
  deepseek: [
    'deepseek-chat',
    'deepseek-coder',
  ],
  minimax: [
    'abab6.5-chat',
    'abab6.5s-chat',
  ],
};

/**
 * Test LLM parameters
 */
export const testLLMParams = {
  default: {
    maxTokens: 1000,
    temperature: 0.7,
  },
  conservative: {
    maxTokens: 500,
    temperature: 0.3,
  },
  creative: {
    maxTokens: 2000,
    temperature: 0.9,
  },
};

/**
 * Test encryption data
 */
export const testEncryption = {
  plaintext: {
    short: 'test',
    medium: 'sk-test1234567890',
    long: 'sk-ant-test1234567890abcdefghijklmnopqrstuvwxyz1234567890abcdefghijklmnopqrstuvwxyz',
    withSpecialChars: 'test!@#$%^&*()_+-=[]{}|;:,.<>?',
  },
  secrets: {
    valid: 'test-encryption-secret-32-characters-long-for-testing',
    tooShort: 'short',
    empty: '',
  },
};
