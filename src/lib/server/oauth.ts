/**
 * OAuth client configuration and utilities for AT Protocol authentication
 * 
 * This module initializes the @atproto/oauth-client-node library and provides
 * utilities for the OAuth 2.0 + PKCE + DPoP flow required by Bluesky.
 */

import { NodeOAuthClient } from '@atproto/oauth-client-node';
import { JoseKey } from '@atproto/jwk-jose';
import type { NodeSavedState, NodeSavedSession } from '@atproto/oauth-client-node';

/**
 * Environment variable validation
 */
function getRequiredEnv(key: string): string {
	const value = process.env[key];
	if (!value) {
		throw new Error(`Missing required environment variable: ${key}`);
	}
	return value;
}

/**
 * OAuth client configuration
 */
const config = {
	clientId: getRequiredEnv('OAUTH_CLIENT_ID'),
	privateKey: getRequiredEnv('OAUTH_PRIVATE_KEY'),
	keyId: getRequiredEnv('OAUTH_KEY_ID'),
	redirectUri: getRequiredEnv('OAUTH_REDIRECT_URI')
};

/**
 * In-memory state store for OAuth flow state
 * WARNING: This will lose data on server restart. Use Redis/DB in production.
 */
const stateStore = new Map<string, NodeSavedState>();

/**
 * In-memory session store for authenticated sessions
 * WARNING: This will lose data on server restart. Use Redis/DB in production.
 */
const sessionStore = new Map<string, NodeSavedSession>();

/**
 * Parse the private key for OAuth client authentication
 */
async function getPrivateKey() {
	try {
		// Remove escaped newlines from environment variable
		const keyPem = config.privateKey.replace(/\\n/g, '\n');
		
		// Import the private key using jose
		const key = await JoseKey.fromImportable(keyPem, config.keyId);
		return key;
	} catch (error) {
		throw new Error(`Failed to parse OAuth private key: ${error}`);
	}
}

/**
 * Initialize OAuth client
 * This is called lazily when needed to avoid blocking server startup
 */
let oauthClient: NodeOAuthClient | null = null;

async function getOAuthClient(): Promise<NodeOAuthClient> {
	if (oauthClient) {
		return oauthClient;
	}

	try {
		const privateKey = await getPrivateKey();

		oauthClient = new NodeOAuthClient({
			clientMetadata: {
				client_id: config.clientId,
				redirect_uris: [config.redirectUri],
				grant_types: ['authorization_code', 'refresh_token'],
				response_types: ['code'],
				scope: 'atproto transition:generic',
				token_endpoint_auth_method: 'private_key_jwt',
				dpop_bound_access_tokens: true
			},
			keyset: [privateKey],
			// State store implementation using simple Map store
			stateStore: {
				async get(key: string) {
					return stateStore.get(key);
				},
				async set(key: string, value: NodeSavedState) {
					stateStore.set(key, value);
				},
				async del(key: string) {
					stateStore.delete(key);
				}
			},
			// Session store implementation using simple Map store
			sessionStore: {
				async get(key: string) {
					return sessionStore.get(key);
				},
				async set(key: string, value: NodeSavedSession) {
					sessionStore.set(key, value);
				},
				async del(key: string) {
					sessionStore.delete(key);
				}
			}
		});

		return oauthClient;
	} catch (error) {
		throw new Error(`Failed to initialize OAuth client: ${error}`);
	}
}

/**
 * Initiate OAuth authorization flow
 * 
 * @param handle - User's Bluesky handle (e.g., "user.bsky.social")
 * @returns Authorization URL to redirect the user to
 */
export async function initiateOAuthFlow(handle: string): Promise<string> {
	const client = await getOAuthClient();
	
	try {
		// Resolve the user's PDS (Personal Data Server) from their handle
		// and generate the authorization URL with PKCE
		const authUrl = await client.authorize(handle, {
			scope: 'atproto transition:generic'
		});

		return authUrl.toString();
	} catch (error) {
		throw new Error(`Failed to initiate OAuth flow: ${error}`);
	}
}

/**
 * Complete OAuth callback and exchange code for tokens
 * 
 * @param params - OAuth callback parameters from URL
 * @returns Session information
 */
export async function handleOAuthCallback(params: URLSearchParams): Promise<{
	did: string;
	handle: string;
	sessionId: string;
}> {
	const client = await getOAuthClient();

	try {
		// Exchange authorization code for tokens and create session
		const { session } = await client.callback(params);

		// For now, we'll extract handle from the session or use DID
		// The full profile can be fetched separately using the AT Protocol API
		const handle = session.did;

		return {
			did: session.did,
			handle,
			sessionId: session.did // Use DID as session ID for now
		};
	} catch (error) {
		throw new Error(`OAuth callback failed: ${error}`);
	}
}

/**
 * Get an existing session by DID
 * 
 * @param did - User's DID
 * @returns Session or null if not found
 */
export async function getSession(did: string) {
	const client = await getOAuthClient();
	
	try {
		return await client.restore(did);
	} catch (error) {
		return null;
	}
}

/**
 * Revoke a session (logout)
 * 
 * @param did - User's DID
 */
export async function revokeSession(did: string): Promise<void> {
	const client = await getOAuthClient();
	
	try {
		const session = await client.restore(did);
		if (session) {
			await session.signOut();
		}
	} catch (error) {
		// Silently fail - session might already be invalid
		console.error(`Failed to revoke session: ${error}`);
	}
}

/**
 * Export OAuth client for advanced use cases
 */
export { getOAuthClient };
