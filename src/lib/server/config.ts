/**
 * Server configuration
 * 
 * Centralized configuration management for server-side environment variables.
 * Provides type-safe access to configuration with validation and defaults.
 */

import { env } from '$env/dynamic/private';

/**
 * Check if running in test mode
 * Check both NODE_ENV and if vitest is running
 */
const isTestMode = env.NODE_ENV === 'test' || typeof process.env.VITEST !== 'undefined' || process.env.npm_lifecycle_event?.includes('test');

/**
 * Get required environment variable
 * Throws an error if the variable is not set (unless in test mode)
 */
function getRequiredEnv(key: string): string {
	const value = env[key];
	console.log(`[Config] Looking for ${key}:`, value ? '✓ Found' : '✗ Missing');
	if (!value) {
		if (isTestMode) {
			// In test mode, return a placeholder
			return `test-${key.toLowerCase()}`;
		}
		console.error(`[Config] Available env vars:`, Object.keys(env).filter(k => k.includes('OAUTH') || k.includes('SESSION')));
		throw new Error(`Missing required environment variable: ${key}`);
	}
	return value;
}

/**
 * Get optional environment variable with default
 */
function getEnv(key: string, defaultValue: string): string {
	return env[key] || defaultValue;
}

/**
 * Server configuration object
 */
export const config = {
	/**
	 * Node environment (development, production, test)
	 */
	nodeEnv: getEnv('NODE_ENV', 'development'),

	/**
	 * Whether running in production mode
	 */
	isProduction: getEnv('NODE_ENV', 'development') === 'production',

	/**
	 * Whether running in development mode
	 */
	isDevelopment: getEnv('NODE_ENV', 'development') === 'development',

	/**
	 * OAuth configuration
	 */
	oauth: {
		clientId: getRequiredEnv('OAUTH_CLIENT_ID'),
		redirectUri: getRequiredEnv('OAUTH_REDIRECT_URI'),
		privateKey: getRequiredEnv('OAUTH_PRIVATE_KEY'),
		keyId: getRequiredEnv('OAUTH_KEY_ID')
	},

	/**
	 * Session configuration
	 */
	session: {
		secret: getEnv('SESSION_SECRET', 'development-secret-change-in-production'),
		encryptionKey: getEnv('ENCRYPTION_KEY', 'development-encryption-key'),
		/**
		 * Session cookie max age in seconds (7 days)
		 */
		maxAge: 60 * 60 * 24 * 7
	},

	/**
	 * App configuration
	 */
	app: {
		url: getEnv('PUBLIC_APP_URL', 'http://localhost:5173')
	}
} as const;

/**
 * Validate configuration on module load
 * This ensures we fail fast if required environment variables are missing
 */
function validateConfig() {
	// Skip validation in test mode
	if (isTestMode) {
		return;
	}

	try {
		// Try to access required config to trigger validation
		config.oauth.clientId;
		config.oauth.redirectUri;
		config.oauth.privateKey;
		config.oauth.keyId;
	} catch (error) {
		console.error('Configuration validation failed:', error);
		// In production, we want to fail hard
		if (config.isProduction) {
			throw error;
		}
		// In development, just warn
		console.warn('Some configuration values are missing. Server may not work correctly.');
	}
}

// Validate on import
validateConfig();

