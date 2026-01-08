/**
 * Jest Test Setup
 * Runs before all tests to configure the test environment
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.ENCRYPTION_SECRET = 'test-encryption-secret-32-characters-long-for-testing';
process.env.ALLOW_ADMIN_BYPASS = 'false';

// Mock Slack tokens (not used in tests but required by config)
process.env.SLACK_BOT_TOKEN = 'xoxb-test-token';
process.env.SLACK_SIGNING_SECRET = 'test-signing-secret';
process.env.SLACK_APP_TOKEN = 'xapp-test-token';

// Mock API keys (not used in tests but required by config)
process.env.OPENAI_API_KEY = 'sk-test-openai-key';
process.env.ANTHROPIC_API_KEY = 'sk-ant-test-anthropic-key';
process.env.GOOGLE_API_KEY = 'test-google-key';
process.env.OPENROUTER_API_KEY = 'sk-or-test-openrouter-key';

// Set default model
process.env.DEFAULT_MODEL = 'anthropic/claude-sonnet-4.5';

// Increase timeout for slow tests
jest.setTimeout(30000);

// Suppress console output during tests (optional)
// Uncomment if you want cleaner test output
// global.console = {
//   ...console,
//   log: jest.fn(),
//   debug: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
//   error: jest.fn(),
// };
