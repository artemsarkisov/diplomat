# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Diplomat** is a Node.js/TypeScript application that integrates with Slack to reformulate workplace messages using various LLM providers (OpenAI, Anthropic, Google). It transforms informal or poorly structured messages into professional, clear communication.

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express, Slack Bolt SDK
- **LLM Providers**: OpenAI SDK, Anthropic SDK, Google Generative AI SDK

## Project Structure

```
src/
├── config/          # Environment-based configuration
├── llm/             # LLM provider abstractions (OpenAI, Anthropic, Google)
├── prompt/          # System prompt management
├── slack/           # Slack integration handlers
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
```

## Architecture Patterns

### LLM Provider Pattern
All LLM providers implement the `LLMProvider` interface from `src/llm/types.ts`. This allows:
- Easy addition of new LLM providers
- Swapping between models at runtime
- Consistent interface for message reformulation

To add a new provider:
1. Create a new class implementing `LLMProvider`
2. Update `LLMProviderFactory.createProvider()` to handle the new model
3. Add API key configuration in `src/config/config.ts`

### Configuration Management
All configuration is loaded from environment variables via `src/config/config.ts`. Never hardcode API keys or secrets.

### Slack Integration
Uses Slack Bolt SDK in Socket Mode (no public endpoints needed). Handlers are registered in `src/slack/slack-handler.ts`:
- `/diplomat` slash command - reformulate inline text
- Message shortcuts - reformulate existing messages

## System Prompt

The core reformulation logic is driven by a carefully crafted system prompt in `src/prompt/system-prompt.ts`. When modifying:
- Preserve the core principles: professionalism, clarity, meaning preservation
- Test with various message types (hostile, rushed, unclear)
- Ensure output is Slack-ready (no meta-commentary)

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

## Adding New Features

When extending Diplomat:
- Keep the provider pattern for LLM integrations
- Use dependency injection (see how `SlackHandler` receives dependencies)
- Follow TypeScript strict mode conventions
- Add environment variables through the config module
