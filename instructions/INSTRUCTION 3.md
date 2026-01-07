# Workspace-Level AI Provider Configuration (Slack)

## Goal

Add **workspace-level AI provider configuration** to Diplomat.

Slack workspace admins should be able to choose which AI provider Diplomat uses and securely provide the corresponding API key **via Slack**, as part of an onboarding/setup flow. This enables flexibility in AI provider choice while keeping secrets secure and manageable.

---

## Requirements

### 1. Slack-Based Setup (No Chat Messages for Secrets)

- Implement a Slack command:  
  `/diplomat setup` (admin-only)

- The command must open a **Slack modal** (or App Home UI) that allows:
  - Selecting an AI provider (e.g. OpenRouter, OpenAI, Anthropic, Google)
  - Entering the API key for the selected provider
  - Optionally selecting a default model (if applicable)

- **Do NOT** collect API keys via:
  - Slack messages
  - Channels
  - DMs

- The API key must:
  - Never be echoed back to the user
  - Never be posted to Slack

---

### 2. Configuration Scope

- Configuration is **per Slack workspace**, not per user.
- Store configuration using:
  - `team_id`
  - `enterprise_id` (if applicable)

---

### 3. Security Requirements

- API keys must be:
  - Stored encrypted at rest
  - Fully redacted from logs, error messages, and telemetry

- When displaying configuration status:
  - Show only a masked key (e.g. `sk-…abcd`)
  - Never expose the full key

---

### 4. Slack Commands

#### `/diplomat status`

Displays:
- Configured AI provider
- Default model (if set)
- Whether an API key is configured (masked)

#### `/diplomat reset` (admin-only)

- Removes the stored AI provider configuration
- Deletes the stored API key for the workspace

---

### 5. Runtime Behavior

- Diplomat must use the configured provider and API key for **all AI calls** within the workspace.

- If no provider is configured:
  - Gracefully notify the user
  - Instruct them to run `/diplomat setup`

---

### 6. Defaults & Compatibility

- Recommend **OpenRouter** as the default provider:
  - Single API key
  - Supports multiple models

- Preserve existing `.env`-based configuration for:
  - Local development
  - Single-tenant or self-hosted deployments

---

## Non-Goals

- Per-user API keys
- Automatic key rotation
- Billing, quotas, or usage tracking changes
