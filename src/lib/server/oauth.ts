/**
 * OAuth client configuration and utilities for AT Protocol authentication
 * 
 * This module initializes the @atproto/oauth-client-node library and provides
 * utilities for the OAuth 2.0 + PKCE + DPoP flow required by Bluesky.
 */

import { NodeOAuthClient } from '@atproto/oauth-client-node';
import { JoseKey } from '@atproto/jwk-jose';
import type { NodeSavedState, NodeSavedSession } from '@atproto/oauth-client-node';
import { config } from '$lib/server/config';
import { createUserSession } from '$lib/server/session';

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
		const keyPem = config.oauth.privateKey.replace(/\\n/g, '\n');
		
		// Import the private key using jose
		const key = await JoseKey.fromImportable(keyPem, config.oauth.keyId);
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
				client_id: config.oauth.clientId,
				redirect_uris: [config.oauth.redirectUri],
				grant_types: ['authorization_code', 'refresh_token'],
				response_types: ['code'],
				scope: 'atproto transition:generic',
				token_endpoint_auth_method: 'private_key_jwt',
				token_endpoint_auth_signing_alg: 'ES256',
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

		// For now, use DID as handle - we'll enhance this to fetch profile later
		// The AT Protocol OAuth session provides the DID
		// TODO: Fetch user profile using app.bsky.actor.getProfile endpoint
		const handle = session.did;

		// Create user session in our session store
		// Note: We're storing the session.did as a reference to the AT Protocol session
		// The actual OAuth tokens are managed by the @atproto/oauth-client-node library
		const { sessionId } = createUserSession({
			did: session.did,
			handle,
			// Placeholder values - will be populated when we fetch the profile
			displayName: undefined,
			avatar: undefined,
			// Store empty tokens for now - they're managed by the AT Protocol client
			accessToken: '',
			refreshToken: ''
		});

		return {
			did: session.did,
			handle,
			sessionId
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
