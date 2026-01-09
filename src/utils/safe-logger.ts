/**
 * Safe Logger Utility
 * Provides logging functions that automatically redact sensitive information like API keys
 */

import { redactApiKeys } from '../storage/encryption';

/**
 * Safely logs an error message by redacting any API keys or sensitive data
 * @param message - The log message context
 * @param error - The error object or message to log
 */
export function safeLogError(message: string, error: any): void {
  const errorString = error instanceof Error ? error.message : String(error);
  const redacted = redactApiKeys(errorString);
  console.error(message, redacted);

  // Log full stack trace only in debug mode to secure location
  if (process.env.DEBUG === 'true' && error instanceof Error && error.stack) {
    const redactedStack = redactApiKeys(error.stack);
    console.debug('Stack trace:', redactedStack);
  }
}

/**
 * Safely logs a warning message by redacting any API keys or sensitive data
 * @param message - The warning message
 * @param data - Optional data to include (will be redacted)
 */
export function safeLogWarn(message: string, data?: any): void {
  if (data !== undefined) {
    const dataString = typeof data === 'string' ? data : JSON.stringify(data);
    const redacted = redactApiKeys(dataString);
    console.warn(message, redacted);
  } else {
    console.warn(message);
  }
}

/**
 * Safely logs info by redacting any API keys or sensitive data
 * @param message - The info message
 * @param data - Optional data to include (will be redacted)
 */
export function safeLogInfo(message: string, data?: any): void {
  if (data !== undefined) {
    const dataString = typeof data === 'string' ? data : JSON.stringify(data);
    const redacted = redactApiKeys(dataString);
    console.log(message, redacted);
  } else {
    console.log(message);
  }
}

/**
 * Creates a safe error message for displaying to users
 * Strips technical details and provides a generic, user-friendly message
 * @param fallbackMessage - Generic message to show users
 * @param error - The actual error (will be logged server-side)
 * @param context - Optional context for server-side logging
 * @returns User-friendly error message
 */
export function createSafeUserMessage(
  fallbackMessage: string,
  error: any,
  context?: string
): string {
  // Log the full error server-side
  if (context) {
    safeLogError(`${context}:`, error);
  } else {
    safeLogError('Error:', error);
  }

  // Return generic message to user
  return fallbackMessage;
}
