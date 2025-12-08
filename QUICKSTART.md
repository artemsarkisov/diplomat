# Quick Start Guide

This guide will help you get Diplomat up and running in your Slack workspace in under 10 minutes.

## Prerequisites Checklist

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Slack workspace where you can install apps
- [ ] At least one LLM API key (choose one):
  - [ ] Anthropic Claude API key ([get here](https://console.anthropic.com/))
  - [ ] OpenAI API key ([get here](https://platform.openai.com/))
  - [ ] Google Gemini API key ([get here](https://ai.google.dev/))

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Create Slack App

1. Go to https://api.slack.com/apps
2. Click **"Create New App"** → **"From scratch"**
3. Name: `Diplomat`
4. Select your workspace

### Configure Bot Permissions

1. Go to **"OAuth & Permissions"** in sidebar
2. Under **"Bot Token Scopes"**, add:
   - `chat:write`
   - `commands`
   - `channels:history`
   - `groups:history`
   - `im:history`
   - `mpim:history`
3. Click **"Install to Workspace"**
4. Copy the **"Bot User OAuth Token"** (starts with `xoxb-`)

### Enable Socket Mode

1. Go to **"Socket Mode"** in sidebar
2. Enable Socket Mode
3. Click **"Generate Token"**
   - Token Name: `diplomat-socket`
   - Scope: `connections:write`
4. Copy the token (starts with `xapp-`)

### Add Slash Command

1. Go to **"Slash Commands"**
2. Click **"Create New Command"**
   - Command: `/diplomat`
   - Request URL: (leave blank)
   - Short Description: `Reformulate a message professionally`
   - Usage Hint: `[message to rewrite]`
3. Click **"Save"**

### Get Signing Secret

1. Go to **"Basic Information"**
2. Under **"App Credentials"**, copy the **"Signing Secret"**

## Step 3: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```bash
# Slack Configuration
SLACK_BOT_TOKEN=xoxb-your-bot-token-here
SLACK_SIGNING_SECRET=your-signing-secret-here
SLACK_APP_TOKEN=xapp-your-app-token-here

# Add at least one API key
ANTHROPIC_API_KEY=sk-ant-your-key-here
# OPENAI_API_KEY=sk-your-key-here
# GOOGLE_API_KEY=your-key-here
```

## Step 4: Build and Run

```bash
# Build the TypeScript code
npm run build

# Start the application
npm start
```

You should see:
```
✨ Diplomat is running on port 3000!
```

## Step 5: Test in Slack

Open Slack and try:

```
/diplomat Hey can someone pls get this done??? It's been like a week
```

You should receive a reformulated version like:

> Hi team, checking in on this task. It's been about a week since we initially discussed it—could you please share a status update? Thanks!

## Troubleshooting

### "Missing required environment variables"
- Make sure you created `.env` from `.env.example`
- Check all values are filled in (no placeholder text)

### "At least one LLM API key must be provided"
- Add at least one valid API key: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, or `GOOGLE_API_KEY`
- Verify the API key has credits/is active

### Slash command not responding
- Check Socket Mode is enabled in Slack app settings
- Verify `SLACK_APP_TOKEN` is correct (starts with `xapp-`)
- Ensure the app is installed to your workspace
- Look at the console logs for errors

### API errors
- Verify your API key is valid
- Check you have sufficient credits/quota
- Review the console logs for specific error messages

## Next Steps

Once everything is working:

1. **Add Message Shortcut** (optional):
   - Go to Slack App → "Interactivity & Shortcuts"
   - Create message shortcut: `rewrite_with_diplomat`
   - Now you can right-click messages to reformulate them

2. **Customize System Prompt**:
   - Edit `src/prompt/system-prompt.ts`
   - Rebuild: `npm run build`
   - Restart the app

3. **Switch Models**:
   - Change `DEFAULT_MODEL` in `.env`
   - Options: `claude-sonnet-4-5-20250929`, `gpt-4-turbo-preview`, `gemini-1.5-pro`

## Getting Help

- Check the full [README.md](README.md) for detailed documentation
- Review [CLAUDE.md](CLAUDE.md) for architecture details
- Open an issue if you encounter problems
