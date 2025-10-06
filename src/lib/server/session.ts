/**
 * Session management for OAuth state and user authentication
 * 
 * In production, consider using Redis or a database for persistent storage.
 * This implementation uses in-memory storage for development simplicity.
 */

import type { OAuthSession, UserSession } from '$lib/types/auth';

/**
 * In-memory session storage
 * WARNING: This will lose data on server restart. Use Redis/DB in production.
 */
const oauthSessions = new Map<string, OAuthSession>();
const userSessions = new Map<string, UserSession>();

/**
 * Session cleanup interval (1 hour)
 */
const CLEANUP_INTERVAL = 60 * 60 * 1000;

/**
 * OAuth session expiration time (10 minutes)
 */
const OAUTH_SESSION_EXPIRY = 10 * 60 * 1000;

/**
 * User session expiration time (7 days)
 */
const USER_SESSION_EXPIRY = 7 * 24 * 60 * 60 * 1000;

/**
 * Cleanup expired sessions periodically
 */
function startCleanup() {
	setInterval(() => {
		const now = Date.now();
		
		// Clean up expired OAuth sessions
		for (const [sessionId, session] of oauthSessions.entries()) {
			if (session.expiresAt < now) {
				oauthSessions.delete(sessionId);
			}
		}
		
		// Clean up expired user sessions
		for (const [sessionId, session] of userSessions.entries()) {
			if (session.expiresAt < now) {
				userSessions.delete(sessionId);
			}
		}
	}, CLEANUP_INTERVAL);
}

// Start cleanup on module load
startCleanup();

/**
 * OAuth Session Management
 */

export function createOAuthSession(data: Omit<OAuthSession, 'id' | 'createdAt' | 'expiresAt'>): OAuthSession {
	const now = Date.now();
	const session: OAuthSession = {
		...data,
		id: generateSessionId(),
		createdAt: now,
		expiresAt: now + OAUTH_SESSION_EXPIRY
	};
	
	oauthSessions.set(session.id, session);
	return session;
}

export function getOAuthSession(sessionId: string): OAuthSession | null {
	const session = oauthSessions.get(sessionId);
	if (!session) return null;
	
	// Check if expired
	if (session.expiresAt < Date.now()) {
		oauthSessions.delete(sessionId);
		return null;
	}
	
	return session;
}

export function deleteOAuthSession(sessionId: string): void {
	oauthSessions.delete(sessionId);
}

/**
 * User Session Management
 */

export function createUserSession(data: Omit<UserSession, 'expiresAt'>): { session: UserSession; sessionId: string } {
	const session: UserSession = {
		...data,
		expiresAt: Date.now() + USER_SESSION_EXPIRY
	};
	
	const sessionId = generateSessionId();
	userSessions.set(sessionId, session);
	return { session, sessionId };
}

export function getUserSession(sessionId: string): UserSession | null {
	const session = userSessions.get(sessionId);
	if (!session) return null;
	
	// Check if expired
	if (session.expiresAt < Date.now()) {
		userSessions.delete(sessionId);
		return null;
	}
	
	return session;
}

export function updateUserSession(sessionId: string, updates: Partial<UserSession>): UserSession | null {
	const session = userSessions.get(sessionId);
	if (!session) return null;
	
	const updatedSession = { ...session, ...updates };
	userSessions.set(sessionId, updatedSession);
	return updatedSession;
}

export function deleteUserSession(sessionId: string): void {
	userSessions.delete(sessionId);
}

/**
 * Helper: Generate a secure random session ID
 */
function generateSessionId(): string {
	const array = new Uint8Array(32);
	crypto.getRandomValues(array);
	return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Helper: Get all session stats (for debugging)
 */
export function getSessionStats() {
	return {
		oauthSessions: oauthSessions.size,
		userSessions: userSessions.size
	};
}


