/**
 * Authentication and OAuth type definitions
 */

/**
 * OAuth session data stored during the authentication flow
 */
export interface OAuthSession {
	/** Unique session identifier */
	id: string;
	/** OAuth state parameter for CSRF protection */
	state: string;
	/** PKCE code verifier */
	codeVerifier: string;
	/** User's DID (Decentralized Identifier) */
	did?: string;
	/** Timestamp when session was created */
	createdAt: number;
	/** Timestamp when session expires */
	expiresAt: number;
}

/**
 * Authenticated user session
 */
export interface UserSession {
	/** User's DID */
	did: string;
	/** User's handle (e.g., user.bsky.social) */
	handle: string;
	/** User's display name */
	displayName?: string;
	/** User's avatar URL */
	avatar?: string;
	/** Access token for API requests */
	accessToken: string;
	/** Refresh token for renewing access */
	refreshToken: string;
	/** Token expiration timestamp */
	expiresAt: number;
}

/**
 * OAuth callback parameters from AT Protocol
 */
export interface OAuthCallbackParams {
	/** Authorization code */
	code: string;
	/** OAuth state parameter */
	state: string;
	/** Issuer URL (PDS server) */
	iss: string;
}

/**
 * User profile information from AT Protocol
 */
export interface UserProfile {
	did: string;
	handle: string;
	displayName?: string;
	avatar?: string;
	description?: string;
}


