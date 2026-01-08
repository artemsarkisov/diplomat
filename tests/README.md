# Diplomat Test Suite

This directory contains all tests for the Diplomat application.

## Directory Structure

```
tests/
├── unit/                    # Unit tests for individual modules
│   ├── llm/                # LLM provider tests
│   ├── storage/            # Storage and encryption tests
│   ├── config/             # Configuration tests
│   ├── prompt/             # Prompt management tests
│   └── slack/              # Slack handler unit tests
├── integration/            # Integration tests
│   ├── slack/              # Slack integration tests
│   └── llm/                # LLM provider integration tests
├── fixtures/               # Test data and mock responses
│   ├── mock-responses.ts   # Mock API responses
│   └── test-data.ts        # Test data constants
├── helpers/                # Test utilities
│   └── test-utils.ts       # Helper functions
├── setup.ts                # Test environment setup
└── README.md               # This file
```

## Running Tests

### All Tests
```bash
npm test
```

### Watch Mode (auto-rerun on changes)
```bash
npm run test:watch
```

### Coverage Report
```bash
npm run test:coverage
```

### Unit Tests Only
```bash
npm run test:unit
```

### Integration Tests Only
```bash
npm run test:integration
```

### Verbose Output
```bash
npm run test:verbose
```

### CI Mode (for continuous integration)
```bash
npm run test:ci
```

## Writing Tests

### Test File Naming

- Unit tests: `*.test.ts` in `tests/unit/`
- Integration tests: `*.test.ts` in `tests/integration/`

### Example Test Structure

```typescript
import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';

describe('ModuleName', () => {
  beforeEach(() => {
    // Setup before each test
  });

  afterEach(() => {
    // Cleanup after each test
  });

  describe('functionName', () => {
    it('should do something when condition is met', () => {
      // Arrange
      const input = 'test';

      // Act
      const result = functionName(input);

      // Assert
      expect(result).toBe('expected');
    });
  });
});
```

## Test Utilities

### Mock Environment Variables
```typescript
import { mockEnv } from '../helpers/test-utils';

const cleanup = mockEnv({
  NODE_ENV: 'test',
  ENCRYPTION_SECRET: 'test-secret',
});

// Your tests here

cleanup(); // Restore original environment
```

### Generate Test API Keys
```typescript
import { generateTestApiKey } from '../helpers/test-utils';

const openaiKey = generateTestApiKey('openai');
const anthropicKey = generateTestApiKey('anthropic');
```

### Create Mock Slack Client
```typescript
import { createMockSlackClient } from '../helpers/test-utils';

const mockClient = createMockSlackClient();
```

### Create Mock Slack Command
```typescript
import { createMockSlackCommand } from '../helpers/test-utils';

const mockCommand = createMockSlackCommand('test message', 'U123', 'T123');
```

## Test Fixtures

### Mock API Responses
```typescript
import { mockOpenAIResponse, mockAnthropicResponse } from '../fixtures/mock-responses';
```

### Test Data
```typescript
import { validApiKeys, testWorkspaces, testModels } from '../fixtures/test-data';
```

## Mocking External APIs

### Using Nock for HTTP Mocking
```typescript
import nock from 'nock';

nock('https://api.openai.com')
  .post('/v1/chat/completions')
  .reply(200, mockOpenAIResponse);
```

## Coverage Goals

- **Overall Target**: 70%
- **Critical Modules** (encryption, storage): 95%
- **LLM Providers**: 85%
- **Slack Integration**: 80%
- **Configuration**: 90%

## Current Coverage

Run `npm run test:coverage` to see current coverage report.

Coverage reports are generated in the `coverage/` directory:
- `coverage/lcov-report/index.html` - HTML coverage report (open in browser)
- `coverage/lcov.info` - LCOV format (for CI/CD)

## Best Practices

1. **Test Isolation**: Each test should be independent and not rely on other tests
2. **Mock External Dependencies**: Always mock external API calls
3. **Use Descriptive Names**: Test names should clearly describe what they test
4. **Follow AAA Pattern**: Arrange, Act, Assert
5. **Clean Up**: Always clean up resources (files, mocks, environment variables)
6. **Test Edge Cases**: Include tests for error conditions and boundary cases
7. **Keep Tests Fast**: Unit tests should run in milliseconds

## Debugging Tests

### Run Single Test File
```bash
npm test -- tests/unit/storage/encryption.test.ts
```

### Run Single Test Suite
```bash
npm test -- -t "Encryption Module"
```

### Run Single Test
```bash
npm test -- -t "should encrypt an API key"
```

### Enable Debug Output
```bash
NODE_ENV=test DEBUG=* npm test
```

## CI/CD Integration

Tests are automatically run in CI/CD pipelines using:
```bash
npm run test:ci
```

This command:
- Runs in CI mode (no watch, single run)
- Generates coverage report
- Uses limited workers for faster execution
- Fails if coverage thresholds are not met

## Troubleshooting

### Tests Timing Out
- Increase timeout in `jest.config.js` or use `jest.setTimeout(60000)` in specific tests
- Check for unresolved promises or async operations

### Mock Not Working
- Ensure mocks are set up before importing the module that uses them
- Use `jest.clearAllMocks()` in `afterEach` to reset mocks

### Environment Variable Issues
- Check `tests/setup.ts` for default test environment variables
- Use `mockEnv()` helper for test-specific environment setup

### Coverage Not Updating
- Delete `coverage/` directory and run tests again
- Ensure test files match the patterns in `jest.config.js`

## Contributing

When adding new features:
1. Write tests first (TDD approach recommended)
2. Ensure tests pass locally before pushing
3. Maintain or improve coverage percentage
4. Update this README if adding new test utilities or patterns
