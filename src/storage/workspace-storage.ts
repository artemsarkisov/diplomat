import * as fs from "fs";
import * as path from "path";
import { WorkspaceConfig, DecryptedWorkspaceConfig } from "./types";
import { encryptApiKey, decryptApiKey } from "./encryption";
import { safeLogError } from "../utils/safe-logger";

/**
 * Simple file-based storage for workspace configurations
 * In production, this should be replaced with a proper database
 */
export class WorkspaceStorage {
  private storagePath: string;
  private configs: Map<string, WorkspaceConfig>;

  constructor(storagePath?: string) {
    this.storagePath = storagePath || path.join(process.cwd(), ".workspace-configs.json");
    this.configs = new Map();
    this.load();
  }

  /**
   * Load configurations from disk
   */
  private load(): void {
    try {
      if (fs.existsSync(this.storagePath)) {
        const data = fs.readFileSync(this.storagePath, "utf8");
        const parsed = JSON.parse(data);

        for (const [key, value] of Object.entries(parsed)) {
          this.configs.set(key, value as WorkspaceConfig);
        }

        console.log(`✓ Loaded ${this.configs.size} workspace configurations`);
      } else {
        console.log("✓ No existing workspace configurations found");
      }
    } catch (error) {
      safeLogError("Failed to load workspace configurations:", error);
      // Don't throw - start with empty configs
    }
  }

  /**
   * Save configurations to disk
   */
  private save(): void {
    try {
      const data = Object.fromEntries(this.configs);
      fs.writeFileSync(this.storagePath, JSON.stringify(data, null, 2), "utf8");
    } catch (error) {
      safeLogError("Failed to save workspace configurations:", error);
      throw new Error("Failed to save workspace configuration");
    }
  }

  /**
   * Get workspace configuration key
   */
  private getKey(teamId: string, enterpriseId?: string): string {
    return enterpriseId ? `${enterpriseId}:${teamId}` : teamId;
  }

  /**
   * Save workspace configuration
   */
  async setConfig(
    teamId: string,
    provider: string,
    apiKey: string,
    model?: string,
    enterpriseId?: string
  ): Promise<void> {
    const key = this.getKey(teamId, enterpriseId);
    const encryptedApiKey = encryptApiKey(apiKey);

    const now = new Date().toISOString();
    const existing = this.configs.get(key);

    const config: WorkspaceConfig = {
      teamId,
      enterpriseId,
      provider,
      encryptedApiKey,
      model,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    this.configs.set(key, config);
    this.save();

    console.log(`✓ Saved configuration for workspace: ${key}`);
  }

  /**
   * Get workspace configuration (with decrypted API key)
   */
  async getConfig(teamId: string, enterpriseId?: string): Promise<DecryptedWorkspaceConfig | null> {
    const key = this.getKey(teamId, enterpriseId);
    const config = this.configs.get(key);

    if (!config) {
      return null;
    }

    try {
      const apiKey = decryptApiKey(config.encryptedApiKey);

      return {
        teamId: config.teamId,
        enterpriseId: config.enterpriseId,
        provider: config.provider,
        apiKey,
        model: config.model,
        createdAt: config.createdAt,
        updatedAt: config.updatedAt,
      };
    } catch (error) {
      console.error(`Failed to decrypt API key for workspace ${key}:`, error);
      throw new Error("Failed to decrypt workspace configuration");
    }
  }

  /**
   * Get workspace configuration (without decrypting API key)
   */
  async getConfigMetadata(teamId: string, enterpriseId?: string): Promise<WorkspaceConfig | null> {
    const key = this.getKey(teamId, enterpriseId);
    return this.configs.get(key) || null;
  }

  /**
   * Delete workspace configuration
   */
  async deleteConfig(teamId: string, enterpriseId?: string): Promise<boolean> {
    const key = this.getKey(teamId, enterpriseId);
    const existed = this.configs.has(key);

    if (existed) {
      this.configs.delete(key);
      this.save();
      console.log(`✓ Deleted configuration for workspace: ${key}`);
    }

    return existed;
  }

  /**
   * Check if workspace has configuration
   */
  async hasConfig(teamId: string, enterpriseId?: string): Promise<boolean> {
    const key = this.getKey(teamId, enterpriseId);
    return this.configs.has(key);
  }
}

// Singleton instance
let storageInstance: WorkspaceStorage | null = null;

export function getWorkspaceStorage(): WorkspaceStorage {
  if (!storageInstance) {
    storageInstance = new WorkspaceStorage();
  }
  return storageInstance;
}
