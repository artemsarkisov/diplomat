/**
 * Workspace configuration types
 */

/**
 * AI provider configuration for a workspace
 */
export interface WorkspaceConfig {
  teamId: string;
  enterpriseId?: string;
  provider: string; // e.g., "openrouter", "anthropic", "openai", "google", "mistral", etc.
  encryptedApiKey: string; // Encrypted API key
  model?: string; // Optional default model
  createdAt: string;
  updatedAt: string;
}

/**
 * Decrypted workspace configuration (runtime use only, never persisted)
 */
export interface DecryptedWorkspaceConfig extends Omit<WorkspaceConfig, 'encryptedApiKey'> {
  apiKey: string; // Decrypted API key
}
