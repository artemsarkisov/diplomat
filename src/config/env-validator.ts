/**
 * Environment Validation and Security Configuration Checks
 * Ensures production environments are properly configured
 */

/**
 * Strictly determines if running in production environment
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Determines if running in development or test environment
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
}

/**
 * Validates that production environment is properly configured
 * Throws errors for misconfigurations that could compromise security
 */
export function validateProductionConfig(): void {
  if (!isProduction()) {
    // Only validate in production
    return;
  }

  const errors: string[] = [];

  // Critical: ENCRYPTION_SECRET must be set in production
  if (!process.env.ENCRYPTION_SECRET) {
    errors.push('ENCRYPTION_SECRET is required in production');
  }

  // Critical: Admin bypass must not be enabled in production
  if (process.env.ALLOW_ADMIN_BYPASS === 'true') {
    errors.push('ALLOW_ADMIN_BYPASS cannot be true in production - this is a critical security risk');
  }

  // Warning: Fallback encryption secret should not be set in production
  if (process.env.FALLBACK_ENCRYPTION_SECRET) {
    console.error('⚠️  WARNING: FALLBACK_ENCRYPTION_SECRET should not be set in production');
    console.error('⚠️  Production environments must use ENCRYPTION_SECRET only');
  }

  // Warning: DEBUG mode should not be enabled in production
  if (process.env.DEBUG === 'true') {
    console.warn('⚠️  WARNING: DEBUG mode is enabled in production');
    console.warn('⚠️  This may expose sensitive information in logs');
  }

  // If there are critical errors, fail fast
  if (errors.length > 0) {
    console.error('❌ Production configuration validation failed:');
    errors.forEach(error => console.error(`   - ${error}`));
    throw new Error('Invalid production configuration - cannot start application');
  }

  console.log('✅ Production configuration validated successfully');
}

/**
 * Validates NODE_ENV is set to a valid value
 */
export function validateNodeEnv(): void {
  const validEnvs = ['development', 'production', 'test'];
  const currentEnv = process.env.NODE_ENV;

  if (!currentEnv) {
    console.warn('⚠️  NODE_ENV is not set, defaulting to development mode');
    console.warn('⚠️  Set NODE_ENV=production for production deployments');
    process.env.NODE_ENV = 'development';
    return;
  }

  if (!validEnvs.includes(currentEnv)) {
    console.warn(`⚠️  Invalid NODE_ENV: ${currentEnv}`);
    console.warn(`⚠️  Valid values are: ${validEnvs.join(', ')}`);
    console.warn('⚠️  Defaulting to development mode');
    process.env.NODE_ENV = 'development';
  }
}

/**
 * Comprehensive environment validation
 * Should be called early in application startup
 */
export function validateEnvironment(): void {
  // First, ensure NODE_ENV is valid
  validateNodeEnv();

  // Then validate production-specific requirements
  validateProductionConfig();

  // Log current environment
  const env = isProduction() ? 'PRODUCTION' : isDevelopment() ? 'DEVELOPMENT' : 'UNKNOWN';
  console.log(`🌍 Environment: ${env}`);
}
