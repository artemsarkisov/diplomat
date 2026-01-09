import * as crypto from "crypto";
import { isProduction } from "../config/env-validator";

/**
 * Encryption utilities for secure API key storage
 */

// Use AES-256-GCM for encryption
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const SALT_LENGTH = 64;

/**
 * Derive encryption key from master secret
 */
function deriveKey(secret: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(secret, salt, 100000, 32, "sha256");
}

/**
 * Get or generate master encryption secret
 */
function getMasterSecret(): string {
  // In production, ENCRYPTION_SECRET is REQUIRED
  if (process.env.ENCRYPTION_SECRET) {
    return process.env.ENCRYPTION_SECRET;
  }

  // Security: Fail if encryption secret is not set in production
  // Random secrets would cause data loss on restart
  if (isProduction()) {
    throw new Error(
      "ENCRYPTION_SECRET environment variable is required in production. " +
        "Encrypted data cannot be recovered without a persistent secret."
    );
  }

  // Development mode: Allow fallback with warning
  if (process.env.FALLBACK_ENCRYPTION_SECRET) {
    console.warn("⚠️  DEVELOPMENT MODE: Using FALLBACK_ENCRYPTION_SECRET");
    return process.env.FALLBACK_ENCRYPTION_SECRET;
  }

  // Last resort for local development only
  console.warn("⚠️  DEVELOPMENT MODE: Generating random encryption secret");
  console.warn("⚠️  This will change on restart - encrypted data will be lost!");
  console.warn("⚠️  Set ENCRYPTION_SECRET or FALLBACK_ENCRYPTION_SECRET for persistent encryption");
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Encrypt an API key
 * Returns: base64-encoded string containing salt:iv:authTag:encryptedData
 */
export function encryptApiKey(apiKey: string): string {
  try {
    const masterSecret = getMasterSecret();
    const salt = crypto.randomBytes(SALT_LENGTH);
    const key = deriveKey(masterSecret, salt);
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(apiKey, "utf8", "base64");
    encrypted += cipher.final("base64");

    const authTag = cipher.getAuthTag();

    // Combine salt:iv:authTag:encrypted for storage
    const combined = Buffer.concat([
      salt,
      iv,
      authTag,
      Buffer.from(encrypted, "base64"),
    ]);

    return combined.toString("base64");
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error("Failed to encrypt API key");
  }
}

/**
 * Decrypt an API key
 */
export function decryptApiKey(encryptedData: string): string {
  try {
    const masterSecret = getMasterSecret();
    const combined = Buffer.from(encryptedData, "base64");

    // Extract components
    const salt = combined.subarray(0, SALT_LENGTH);
    const iv = combined.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
    const authTag = combined.subarray(
      SALT_LENGTH + IV_LENGTH,
      SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH
    );
    const encrypted = combined.subarray(SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH);

    const key = deriveKey(masterSecret, salt);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted.toString("base64"), "base64", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("Decryption error:", error);
    throw new Error("Failed to decrypt API key");
  }
}

/**
 * Mask an API key for display (show only first and last few chars)
 */
export function maskApiKey(apiKey: string): string {
  if (!apiKey || apiKey.length < 8) {
    return "****";
  }

  const prefix = apiKey.substring(0, 4);
  const suffix = apiKey.substring(apiKey.length - 4);

  return `${prefix}...${suffix}`;
}

/**
 * Redact API keys from strings (for logging)
 */
export function redactApiKeys(text: string): string {
  // Redact common API key patterns
  const patterns = [
    /sk-[a-zA-Z0-9-_]{20,}/g, // OpenAI/OpenRouter style
    /sk-ant-[a-zA-Z0-9-_]{20,}/g, // Anthropic style
    /AIza[a-zA-Z0-9-_]{20,}/g, // Google style
    /xai-[a-zA-Z0-9-_]{20,}/g, // xAI style
  ];

  let redacted = text;
  for (const pattern of patterns) {
    redacted = redacted.replace(pattern, "[REDACTED_API_KEY]");
  }

  return redacted;
}
