# Diplomat

**Diplomat** is an AI-powered Slack assistant that transforms informal, unstructured, or poorly written workplace messages into clear, well-structured, professional, and polite communication.

## Features

- 🤖 **Multi-LLM Support**: Works with OpenAI GPT-4, Anthropic Claude, and Google Gemini
- ⚡ **Slack Native**: Integrates directly into Slack via slash commands and message actions
- 📝 **Professional Rewriting**: Optimized system prompt for workplace communication
- 🎯 **Context Preservation**: Maintains original meaning while improving tone and structure
- ⚙️ **Customizable**: Adjustable system prompt and model selection

## How It Works

Diplomat helps you:
1. Transform rough drafts into polished messages
2. Ensure professional, non-toxic communication
3. Improve grammar, structure, and clarity
4. Save time on message composition

### Example

**Before (your draft):**
> I don't get why this is still not done. You said last week it would be finished. Can you finally give me an ETA??

**After (Diplomat):**
> Hi team, following up on this task. We initially discussed completing it by Friday—could you share a quick update on the current status and any revised ETA? Thank you.

## Prerequisites

- Node.js 18+ and npm
- A Slack workspace where you can install apps
- API key for at least one LLM provider:
  - [Anthropic Claude](https://console.anthropic.com/)
  - [OpenAI GPT](https://platform.openai.com/)
  - [Google Gemini](https://ai.google.dev/)

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd diplomat
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your credentials (see Configuration section below).

4. **Build the application:**
   ```bash
   npm run build
   ```

## Slack App Setup

1. **Create a Slack App:**
   - Go to https://api.slack.com/apps
   - Click "Create New App" → "From scratch"
   - Name it "Diplomat" and select your workspace

2. **Configure Socket Mode:**
   - Go to "Socket Mode" in the sidebar
   - Enable Socket Mode
   - Generate an App-Level Token with `connections:write` scope
   - Copy the token (starts with `xapp-`) to `SLACK_APP_TOKEN` in `.env`

3. **Add Bot Token Scopes:**
   - Go to "OAuth & Permissions"
   - Add these Bot Token Scopes:
     - `chat:write`
     - `commands`
     - `channels:history`
     - `groups:history`
     - `im:history`
     - `mpim:history`
   - Install the app to your workspace
   - Copy the "Bot User OAuth Token" (starts with `xoxb-`) to `SLACK_BOT_TOKEN` in `.env`

4. **Add Slash Command:**
   - Go to "Slash Commands"
   - Create a new command:
     - Command: `/diplomat`
     - Request URL: (leave blank for Socket Mode)
     - Short Description: "Reformulate a message professionally"
     - Usage Hint: "[message to rewrite]"

5. **Add Message Shortcut (Optional):**
   - Go to "Interactivity & Shortcuts"
   - Enable Interactivity
   - Create a new shortcut:
     - Type: "On messages"
     - Name: "Rewrite with Diplomat"
     - Callback ID: `rewrite_with_diplomat`
     - Description: "Reformulate this message professionally"

6. **Get Signing Secret:**
   - Go to "Basic Information"
   - Copy the "Signing Secret" to `SLACK_SIGNING_SECRET` in `.env`

## Configuration

Edit the `.env` file with your credentials:

```bash
# Slack Configuration
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
SLACK_APP_TOKEN=xapp-your-app-token

# At least one LLM API key is required
ANTHROPIC_API_KEY=your-anthropic-api-key
OPENAI_API_KEY=your-openai-api-key
GOOGLE_API_KEY=your-google-api-key

# Optional: Choose default model
DEFAULT_MODEL=claude-sonnet-4-5-20250929

# Optional: Tune generation parameters
MAX_TOKENS=1000
TEMPERATURE=0.7
```

### Supported Models

- **OpenAI**: `gpt-4-turbo-preview`
- **Anthropic**: `claude-sonnet-4-5-20250929`
- **Google**: `gemini-1.5-pro`

## Usage

### Start the application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

### Using in Slack

**Slash Command:**
```
/diplomat I need this done asap!! What's the holdup??
```

**Message Shortcut:**
1. Right-click on any message in Slack
2. Select "Rewrite with Diplomat"
3. Receive the reformulated version privately

## Development Commands

- `npm run build` - Compile TypeScript to JavaScript
- `npm run dev` - Run in development mode with ts-node
- `npm start` - Start the compiled application
- `npm run lint` - Run ESLint

## Architecture

```
src/
├── config/          # Configuration management
│   └── config.ts
├── llm/             # LLM provider abstractions
│   ├── types.ts
│   ├── openai-provider.ts
│   ├── anthropic-provider.ts
│   ├── google-provider.ts
│   └── provider-factory.ts
├── prompt/          # System prompt management
│   └── system-prompt.ts
├── slack/           # Slack integration
│   └── slack-handler.ts
└── index.ts         # Application entry point
```

### Key Design Decisions

- **Provider Pattern**: LLM providers implement a common interface, making it easy to add new models
- **Socket Mode**: Uses Slack Socket Mode to avoid exposing public endpoints
- **Separation of Concerns**: Clear separation between Slack handling, LLM interaction, and configuration
- **Environment-based Config**: All secrets and settings via environment variables

## System Prompt

The default system prompt is optimized for workplace message reformulation. It focuses on:
- Preserving original meaning
- Improving structure and clarity
- Ensuring professional, constructive tone
- Avoiding fabrication or added content

The full system prompt can be found in `src/prompt/system-prompt.ts`.

## Troubleshooting

**"Missing required environment variables"**
- Ensure all required variables in `.env` are set
- Check that `.env` file is in the project root

**"At least one LLM API key must be provided"**
- Add at least one of: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `GOOGLE_API_KEY`

**Slack commands not responding:**
- Verify Socket Mode is enabled
- Check that the app is installed in your workspace
- Ensure `SLACK_APP_TOKEN` is correct
- Check application logs for errors

**LLM errors:**
- Verify API keys are valid and have sufficient credits
- Check rate limits on your LLM provider account
- Review logs for specific error messages

## Future Enhancements (V2+)

- Support for additional platforms (Microsoft Teams, email)
- Tone presets (concise, empathetic, assertive)
- Message sentiment analysis
- Multi-language support
- Custom prompt templates per user
- Usage analytics dashboard

## License

MIT

## Support

For issues, questions, or contributions, please open an issue on the repository.
