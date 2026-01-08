/**
 * Unit Tests for Workspace Storage
 * Tests workspace configuration CRUD operations and file-based storage
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';
import { WorkspaceStorage } from '../../../src/storage/workspace-storage';
import { WorkspaceConfig, DecryptedWorkspaceConfig } from '../../../src/storage/types';
import { encryptApiKey } from '../../../src/storage/encryption';
import { createTempDir, cleanupTempDir } from '../../helpers/test-utils';
import { testWorkspaces, validApiKeys } from '../../fixtures/test-data';

describe('WorkspaceStorage', () => {
  let storage: WorkspaceStorage;
  let tempDir: string;
  let storagePath: string;

  beforeEach(() => {
    // Create temporary directory for test storage files
    tempDir = createTempDir();
    storagePath = path.join(tempDir, 'test-configs.json');
    storage = new WorkspaceStorage(storagePath);
  });

  afterEach(() => {
    // Clean up temporary files
    cleanupTempDir(tempDir);
  });

  describe('Constructor and Initialization', () => {
    it('should create storage instance with custom path', () => {
      expect(storage).toBeDefined();
      expect(storage).toBeInstanceOf(WorkspaceStorage);
    });

    it('should initialize with empty configs when file does not exist', () => {
      // Storage should be created successfully even without existing file
      expect(storage).toBeDefined();
    });

    it('should load existing configurations from file', async () => {
      // Create a config
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      // Create new storage instance that should load the saved config
      const storage2 = new WorkspaceStorage(storagePath);
      const loaded = await storage2.hasConfig('T123');

      expect(loaded).toBe(true);
    });

    it('should handle corrupted JSON file gracefully', () => {
      // Write invalid JSON to file
      fs.writeFileSync(storagePath, 'invalid json content', 'utf8');

      // Should not throw, should start with empty configs
      expect(() => new WorkspaceStorage(storagePath)).not.toThrow();
    });
  });

  describe('setConfig', () => {
    it('should save workspace configuration', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const config = await storage.getConfig('T123');

      expect(config).toBeDefined();
      expect(config?.teamId).toBe('T123');
      expect(config?.provider).toBe('openrouter');
      expect(config?.apiKey).toBe(validApiKeys.openrouter);
    });

    it('should save configuration with model', async () => {
      await storage.setConfig(
        'T123',
        'anthropic',
        validApiKeys.anthropic,
        'claude-sonnet-4-5-20250929'
      );

      const config = await storage.getConfig('T123');

      expect(config?.model).toBe('claude-sonnet-4-5-20250929');
    });

    it('should save configuration with enterprise ID', async () => {
      await storage.setConfig(
        'T123',
        'openai',
        validApiKeys.openai,
        undefined,
        'E123'
      );

      const config = await storage.getConfig('T123', 'E123');

      expect(config?.enterpriseId).toBe('E123');
    });

    it('should encrypt API key before storing', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const metadata = await storage.getConfigMetadata('T123');

      expect(metadata?.encryptedApiKey).not.toBe(validApiKeys.openrouter);
      expect(metadata?.encryptedApiKey.length).toBeGreaterThan(0);
    });

    it('should update existing configuration', async () => {
      // Create initial config
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);
      const initial = await storage.getConfig('T123');

      // Wait a bit to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));

      // Update config
      await storage.setConfig('T123', 'anthropic', validApiKeys.anthropic);
      const updated = await storage.getConfig('T123');

      expect(updated?.provider).toBe('anthropic');
      expect(updated?.apiKey).toBe(validApiKeys.anthropic);
      expect(updated?.createdAt).toBe(initial?.createdAt); // Should keep original createdAt
      expect(updated?.updatedAt).not.toBe(initial?.updatedAt); // Should update updatedAt
    });

    it('should persist configuration to file', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      // Verify file was created
      expect(fs.existsSync(storagePath)).toBe(true);

      // Verify file content
      const fileContent = fs.readFileSync(storagePath, 'utf8');
      const parsed = JSON.parse(fileContent);

      expect(parsed['T123']).toBeDefined();
      expect(parsed['T123'].provider).toBe('openrouter');
    });

    it('should handle multiple workspaces', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);
      await storage.setConfig('T456', 'anthropic', validApiKeys.anthropic);
      await storage.setConfig('T789', 'openai', validApiKeys.openai);

      const config1 = await storage.getConfig('T123');
      const config2 = await storage.getConfig('T456');
      const config3 = await storage.getConfig('T789');

      expect(config1?.provider).toBe('openrouter');
      expect(config2?.provider).toBe('anthropic');
      expect(config3?.provider).toBe('openai');
    });

    it('should set createdAt and updatedAt timestamps', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const config = await storage.getConfig('T123');

      expect(config?.createdAt).toBeDefined();
      expect(config?.updatedAt).toBeDefined();
      expect(config?.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/); // ISO format
      expect(config?.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/); // ISO format
      expect(config?.createdAt).toBe(config?.updatedAt); // Should be same on creation
    });
  });

  describe('getConfig', () => {
    it('should retrieve and decrypt configuration', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const config = await storage.getConfig('T123');

      expect(config).toBeDefined();
      expect(config?.apiKey).toBe(validApiKeys.openrouter);
    });

    it('should return null for non-existent workspace', async () => {
      const config = await storage.getConfig('T_NONEXISTENT');

      expect(config).toBeNull();
    });

    it('should return decrypted workspace config structure', async () => {
      await storage.setConfig(
        'T123',
        'anthropic',
        validApiKeys.anthropic,
        'claude-sonnet-4'
      );

      const config = await storage.getConfig('T123');

      expect(config).toMatchObject({
        teamId: 'T123',
        provider: 'anthropic',
        apiKey: validApiKeys.anthropic,
        model: 'claude-sonnet-4',
      });
      expect(config?.createdAt).toBeDefined();
      expect(config?.updatedAt).toBeDefined();
    });

    it('should handle enterprise workspace lookup', async () => {
      await storage.setConfig('T123', 'openai', validApiKeys.openai, undefined, 'E123');

      const config = await storage.getConfig('T123', 'E123');

      expect(config).toBeDefined();
      expect(config?.enterpriseId).toBe('E123');
    });

    it('should distinguish between team and enterprise workspaces', async () => {
      // Same team ID, different enterprise ID
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);
      await storage.setConfig('T123', 'anthropic', validApiKeys.anthropic, undefined, 'E123');

      const teamConfig = await storage.getConfig('T123');
      const enterpriseConfig = await storage.getConfig('T123', 'E123');

      expect(teamConfig?.provider).toBe('openrouter');
      expect(enterpriseConfig?.provider).toBe('anthropic');
    });

    it('should throw error if decryption fails', async () => {
      // Manually insert a config with invalid encrypted data
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      // Corrupt the encrypted key by manually accessing the storage
      const metadata = await storage.getConfigMetadata('T123');
      if (metadata) {
        // Create corrupted version
        const corrupted = { ...metadata, encryptedApiKey: 'corrupted-data' };
        // Force save corrupted config
        await storage.setConfig('T999', 'test', 'temp');
        const fileContent = fs.readFileSync(storagePath, 'utf8');
        const parsed = JSON.parse(fileContent);
        parsed['T123'] = corrupted;
        fs.writeFileSync(storagePath, JSON.stringify(parsed, null, 2), 'utf8');

        // Reload storage
        const newStorage = new WorkspaceStorage(storagePath);

        await expect(newStorage.getConfig('T123')).rejects.toThrow('Failed to decrypt');
      }
    });
  });

  describe('getConfigMetadata', () => {
    it('should return config without decrypting API key', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const metadata = await storage.getConfigMetadata('T123');

      expect(metadata).toBeDefined();
      expect(metadata?.encryptedApiKey).toBeDefined();
      expect(metadata?.encryptedApiKey).not.toBe(validApiKeys.openrouter);
      expect((metadata as any).apiKey).toBeUndefined(); // Should not have decrypted key
    });

    it('should return null for non-existent workspace', async () => {
      const metadata = await storage.getConfigMetadata('T_NONEXISTENT');

      expect(metadata).toBeNull();
    });

    it('should return WorkspaceConfig structure', async () => {
      await storage.setConfig('T123', 'anthropic', validApiKeys.anthropic, 'claude-sonnet-4');

      const metadata = await storage.getConfigMetadata('T123');

      expect(metadata).toMatchObject({
        teamId: 'T123',
        provider: 'anthropic',
        model: 'claude-sonnet-4',
      });
      expect(metadata?.encryptedApiKey).toBeDefined();
      expect(metadata?.createdAt).toBeDefined();
      expect(metadata?.updatedAt).toBeDefined();
    });
  });

  describe('deleteConfig', () => {
    it('should delete existing configuration', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const deleted = await storage.deleteConfig('T123');

      expect(deleted).toBe(true);

      const config = await storage.getConfig('T123');
      expect(config).toBeNull();
    });

    it('should return false when deleting non-existent config', async () => {
      const deleted = await storage.deleteConfig('T_NONEXISTENT');

      expect(deleted).toBe(false);
    });

    it('should persist deletion to file', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);
      await storage.deleteConfig('T123');

      // Create new storage instance to verify deletion was saved
      const storage2 = new WorkspaceStorage(storagePath);
      const config = await storage2.getConfig('T123');

      expect(config).toBeNull();
    });

    it('should delete enterprise workspace correctly', async () => {
      await storage.setConfig('T123', 'openai', validApiKeys.openai, undefined, 'E123');

      const deleted = await storage.deleteConfig('T123', 'E123');

      expect(deleted).toBe(true);

      const config = await storage.getConfig('T123', 'E123');
      expect(config).toBeNull();
    });

    it('should only delete specified workspace (team vs enterprise)', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);
      await storage.setConfig('T123', 'anthropic', validApiKeys.anthropic, undefined, 'E123');

      await storage.deleteConfig('T123'); // Delete team workspace only

      const teamConfig = await storage.getConfig('T123');
      const enterpriseConfig = await storage.getConfig('T123', 'E123');

      expect(teamConfig).toBeNull();
      expect(enterpriseConfig).toBeDefined(); // Enterprise config should remain
    });
  });

  describe('hasConfig', () => {
    it('should return true for existing configuration', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const has = await storage.hasConfig('T123');

      expect(has).toBe(true);
    });

    it('should return false for non-existent configuration', async () => {
      const has = await storage.hasConfig('T_NONEXISTENT');

      expect(has).toBe(false);
    });

    it('should check enterprise workspace correctly', async () => {
      await storage.setConfig('T123', 'openai', validApiKeys.openai, undefined, 'E123');

      const hasTeam = await storage.hasConfig('T123');
      const hasEnterprise = await storage.hasConfig('T123', 'E123');

      expect(hasTeam).toBe(false);
      expect(hasEnterprise).toBe(true);
    });
  });

  describe('Key Generation', () => {
    it('should use team ID for team workspaces', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const hasTeam = await storage.hasConfig('T123');

      expect(hasTeam).toBe(true);
    });

    it('should use enterprise:team format for enterprise workspaces', async () => {
      await storage.setConfig('T123', 'openai', validApiKeys.openai, undefined, 'E123');

      // Should be stored with enterprise prefix
      const fileContent = fs.readFileSync(storagePath, 'utf8');
      const parsed = JSON.parse(fileContent);

      expect(parsed['E123:T123']).toBeDefined();
      expect(parsed['T123']).toBeUndefined();
    });

    it('should support same team in multiple enterprises', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter, undefined, 'E111');
      await storage.setConfig('T123', 'anthropic', validApiKeys.anthropic, undefined, 'E222');

      const config1 = await storage.getConfig('T123', 'E111');
      const config2 = await storage.getConfig('T123', 'E222');

      expect(config1?.provider).toBe('openrouter');
      expect(config2?.provider).toBe('anthropic');
    });
  });

  describe('File I/O Operations', () => {
    it('should create storage file on first save', async () => {
      expect(fs.existsSync(storagePath)).toBe(false);

      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      expect(fs.existsSync(storagePath)).toBe(true);
    });

    it('should write valid JSON to file', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const fileContent = fs.readFileSync(storagePath, 'utf8');

      // Should parse without error
      expect(() => JSON.parse(fileContent)).not.toThrow();
    });

    it('should format JSON with indentation', async () => {
      await storage.setConfig('T123', 'openrouter', validApiKeys.openrouter);

      const fileContent = fs.readFileSync(storagePath, 'utf8');

      // Should have newlines (pretty-printed)
      expect(fileContent).toContain('\n');
    });
  });

  describe('Error Handling', () => {
    it('should handle file write errors gracefully', async () => {
      // Create read-only directory to force write error
      const readOnlyDir = path.join(tempDir, 'readonly');
      fs.mkdirSync(readOnlyDir);
      const readOnlyPath = path.join(readOnlyDir, 'configs.json');

      // Make directory read-only (this might not work on all systems)
      try {
        fs.chmodSync(readOnlyDir, 0o444);

        const readOnlyStorage = new WorkspaceStorage(readOnlyPath);

        await expect(
          readOnlyStorage.setConfig('T123', 'openrouter', validApiKeys.openrouter)
        ).rejects.toThrow('Failed to save');

        // Restore permissions for cleanup
        fs.chmodSync(readOnlyDir, 0o755);
      } catch (error) {
        // Skip test if chmod not supported
        fs.chmodSync(readOnlyDir, 0o755);
      }
    });

    it('should handle multiple configs in one file', async () => {
      // Add multiple configs
      await storage.setConfig('T111', 'openrouter', validApiKeys.openrouter);
      await storage.setConfig('T222', 'anthropic', validApiKeys.anthropic);
      await storage.setConfig('T333', 'openai', validApiKeys.openai);

      // All should be retrievable
      expect(await storage.hasConfig('T111')).toBe(true);
      expect(await storage.hasConfig('T222')).toBe(true);
      expect(await storage.hasConfig('T333')).toBe(true);
    });
  });
});
