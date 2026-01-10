# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Diplomat** is a Node.js/TypeScript application that integrates with Slack to reformulate workplace messages using various LLM providers (OpenAI, Anthropic, Google). It transforms informal or poorly structured messages into professional, clear communication.

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express, Slack Bolt SDK
- **LLM Providers**: OpenAI SDK, Anthropic SDK, Google Generative AI SDK, OpenRouter
- **Storage**: Encrypted workspace configuration with AES-256-GCM
- **Testing**: Jest with comprehensive unit and integration tests

## Project Structure

```
src/
├── config/          # Environment-based configuration & validation
├── llm/             # LLM provider abstractions (OpenAI, Anthropic, Google, OpenRouter, OpenAI-compatible)
├── prompt/          # System prompt management
├── slack/           # Slack integration handlers
├── storage/         # Workspace configuration & encrypted API key storage
├── utils/           # Utility modules (safe logging, etc.)
└── index.ts         # Application entry point
```

## Common Development Commands

```bash
# Install dependencies
npm install

# Development (with hot reload)
npm run dev

# Build TypeScript
npm run build

# Run production build
npm start

# Lint code
npm run lint

# Testing
npm run test              # Run all tests
npm run test:watch        # Run tests in watch mode
npm run test:coverage     # Run tests with coverage report
npm run test:unit         # Run unit tests only
npm run test:integration  # Run integration tests only
npm run test:ci           # Run tests in CI mode
```

## Architecture Patterns

### LLM Provider Pattern
All LLM providers implement the `LLMProvider` interface from `src/llm/types.ts`. This allows:
- Easy addition of new LLM providers
- Swapping between models at runtime
- Consistent interface for message reformulation

**Supported Providers:**
- OpenAI (GPT-4, GPT-3.5)
- Anthropic (Claude models)
- Google (Gemini models)
- OpenRouter (multi-provider gateway)
- OpenAI-compatible (generic wrapper for OpenAI-compatible APIs)

To add a new provider:
1. Create a new class implementing `LLMProvider`
2. Update `LLMProviderFactory.createProvider()` to handle the new model
3. Add API key configuration in `src/config/config.ts`

### Configuration Management
All configuration is loaded from environment variables via `src/config/config.ts`. Never hardcode API keys or secrets.

**Key modules:**
- `config.ts` - Main configuration loader
- `env-validator.ts` - Strict environment validation (especially for production)

### Workspace Storage
Workspace-specific configurations (team-level API keys, model preferences) are stored securely:
- API keys encrypted with AES-256-GCM before storage
- Encryption module in `src/storage/encryption.ts`
- Workspace storage in `src/storage/workspace-storage.ts`
- Type definitions in `src/storage/types.ts`

**Security principles:**
- Never log decrypted API keys
- Use `safe-logger.ts` utility for logging
- Validate all user inputs
- Sanitize error messages to prevent information disclosure

### Slack Integration
Uses Slack Bolt SDK in Socket Mode (no public endpoints needed). Handlers are registered in `src/slack/slack-handler.ts`:
- `/diplomat` slash command - reformulate inline text
- Message shortcuts - reformulate existing messages

## System Prompt

The core reformulation logic is driven by a carefully crafted system prompt in `src/prompt/system-prompt.ts`. When modifying:
- Preserve the core principles: professionalism, clarity, meaning preservation
- Test with various message types (hostile, rushed, unclear)
- Ensure output is Slack-ready (no meta-commentary)

## Testing

The project includes comprehensive test coverage:
- **Unit tests**: Test individual modules in isolation (config, LLM providers, storage, system prompt)
- **Integration tests**: Test component interactions
- **Test framework**: Jest with TypeScript support
- **Mocking**: Uses `jest-mock-extended` for type-safe mocks

**Test file locations:**
- `tests/unit/` - Unit tests mirroring src/ structure
- `tests/integration/` - Integration tests

**Best practices:**
- Write tests for new features
- Maintain high coverage for critical paths (authentication, encryption, LLM provider logic)
- Use meaningful test descriptions
- Mock external dependencies (LLM APIs, Slack API)

## Environment Variables

Required variables (see `.env.example`):
- `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET`, `SLACK_APP_TOKEN`
- At least one of: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`

## Testing Locally

1. Set up a Slack app following README instructions
2. Create `.env` from `.env.example` with valid credentials
3. Run `npm run dev`
4. Test in your Slack workspace with `/diplomat [message]`

## Important Constraints

- **V1 Scope**: English only, Slack only
- **No Context Switching**: All interactions happen within Slack
- **Meaning Preservation**: Never add facts, commitments, or assumptions
- **Professional Tone**: Output must be workplace-appropriate

## Security Considerations

The project implements multiple security layers:

**Input Validation:**
- User message input validation to prevent injection attacks
- Strict production environment validation

**API Key Protection:**
- Encrypted storage of workspace-level API keys (AES-256-GCM)
- API key visibility restricted to admin users only
- Never log decrypted keys or sensitive data

**Error Handling:**
- Sanitized error messages to prevent information disclosure
- Safe logging utilities that redact sensitive information

**Best practices when adding features:**
- Validate all user inputs at entry points
- Use safe-logger for any logging
- Never expose internal implementation details in error messages
- Test security implications of new features

## Adding New Features

When extending Diplomat:
- Keep the provider pattern for LLM integrations
- Use dependency injection (see how `SlackHandler` receives dependencies)
- Follow TypeScript strict mode conventions
- Add environment variables through the config module
