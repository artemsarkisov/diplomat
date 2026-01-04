# Diplomat

**Diplomat** is an AI-powered Slack assistant that transforms informal, unstructured, or poorly written workplace messages into clear, well-structured, professional, and polite communication.

## Features

- 🤖 **Multi-LLM Support**: Works with OpenAI, Anthropic, Google, xAI, Mistral, DeepSeek, MiniMax, and 200+ models via OpenRouter
- ⚡ **Slack Native**: Integrates directly into Slack via slash commands and message actions
- 📝 **Professional Rewriting**: Optimized system prompt for workplace communication
- 🎯 **Context Preservation**: Maintains original meaning while improving tone and structure
- ⚙️ **Customizable**: Adjustable system prompt and model selection
- 🔌 **OpenRouter Integration**: Access any model with a single API key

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
  - [OpenRouter](https://openrouter.ai/) (Recommended - access 200+ models with one key)
  - [Anthropic Claude](https://console.anthropic.com/)
  - [OpenAI GPT](https://platform.openai.com/)
  - [Google Gemini](https://ai.google.dev/)
  - [xAI Grok](https://x.ai/)
  - [Mistral AI](https://mistral.ai/)
  - [DeepSeek](https://www.deepseek.com/)
  - [MiniMax](https://www.minimaxi.com/)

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
# Option 1: Use OpenRouter (recommended - access to all models with one key)
OPENROUTER_API_KEY=your-openrouter-api-key

# Option 2: Use direct providers
ANTHROPIC_API_KEY=your-anthropic-api-key
OPENAI_API_KEY=your-openai-api-key
GOOGLE_API_KEY=your-google-api-key

# Additional providers
XAI_API_KEY=your-xai-api-key
MISTRAL_API_KEY=your-mistral-api-key
DEEPSEEK_API_KEY=your-deepseek-api-key
MINIMAX_API_KEY=your-minimax-api-key

# Optional: Choose default model
DEFAULT_MODEL=claude-sonnet-4-5-20250929

# Optional: Tune generation parameters
MAX_TOKENS=1000
TEMPERATURE=0.7
```

### Supported Models

#### Direct Providers
- **OpenAI**: `gpt-4-turbo-preview`
- **Anthropic**: `claude-sonnet-4-5-20250929`
- **Google**: `gemini-1.5-pro`
- **xAI**: `grok-2-latest`, `grok-beta`
- **Mistral**: `mistral-large-latest`, `mistral-medium-latest`, `mistral-small-latest`
- **DeepSeek**: `deepseek-chat`, `deepseek-coder`
- **MiniMax**: `abab6.5-chat`, `abab6.5s-chat`

#### OpenRouter Models
OpenRouter provides access to 200+ models through a single API key. Some popular options:
- **Anthropic**: `anthropic/claude-sonnet-4.5`
- **OpenAI**: `openai/gpt-4-turbo`
- **Google**: `google/gemini-pro-1.5`
- **Meta**: `meta-llama/llama-3.3-70b-instruct`
- **Mistral**: `mistralai/mistral-large`
- **Qwen**: `qwen/qwen-2.5-72b-instruct`, `qwen/qwq-32b-preview`
- **And many more**: See [openrouter.ai/models](https://openrouter.ai/models) for the full list

#### Using OpenRouter

1. **Get an API key** from [openrouter.ai](https://openrouter.ai/)
2. **Add your key** to `.env`:
   ```bash
   OPENROUTER_API_KEY=sk-or-v1-your-key-here
   ```
3. **Choose a model** from [openrouter.ai/models](https://openrouter.ai/models)
4. **Add it to** `src/llm/types.ts`:
   ```typescript
   export enum LLMModel {
     // ... existing models ...
     OPENROUTER_YOUR_MODEL = "provider/model-name",
   }
   ```
5. **Set as default** in `.env`:
   ```bash
   DEFAULT_MODEL=provider/model-name
   ```

**Benefits of OpenRouter:**
- Single API key for all models
- Automatic failover between providers
- Pay-as-you-go pricing
- No need to manage multiple API keys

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
│   ├── openrouter-provider.ts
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
- Add at least one of: `OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `GOOGLE_API_KEY`

**"OpenRouter API key not configured"**
- Ensure `OPENROUTER_API_KEY` is set in `.env`
- Verify the key starts with `sk-or-v1-`
- Check that your OpenRouter account has credits

**Slack commands not responding:**
- Verify Socket Mode is enabled
- Check that the app is installed in your workspace
- Ensure `SLACK_APP_TOKEN` is correct
- Check application logs for errors

**LLM errors:**
- Verify API keys are valid and have sufficient credits
- Check rate limits on your LLM provider account
- For OpenRouter: check [openrouter.ai/activity](https://openrouter.ai/activity) for detailed error logs
- Review logs for specific error messages

**Model not found or unsupported:**
- Verify the model name matches exactly (case-sensitive)
- For OpenRouter models, ensure the format is `provider/model-name` (with a `/`)
- Check [openrouter.ai/models](https://openrouter.ai/models) for available models
- Ensure the model is added to `LLMModel` enum in `src/llm/types.ts`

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
