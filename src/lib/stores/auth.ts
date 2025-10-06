/**
 * Authentication store for managing user session state on the client
 * 
 * This store provides reactive authentication state and helper functions
 * for checking if a user is logged in, logging out, etc.
 */

import { writable, derived, type Readable } from 'svelte/store';
import type { UserSession } from '$lib/types/auth';

/**
 * User session store
 * Contains the current user's session data or null if not authenticated
 */
export const userSession = writable<UserSession | null>(null);

/**
 * Derived store that indicates whether a user is authenticated
 */
export const isAuthenticated: Readable<boolean> = derived(
	userSession,
	$userSession => $userSession !== null
);

/**
 * Derived store that provides the current user's DID
 */
export const currentUserDid: Readable<string | null> = derived(
	userSession,
	$userSession => $userSession?.did ?? null
);

/**
 * Derived store that provides the current user's handle
 */
export const currentUserHandle: Readable<string | null> = derived(
	userSession,
	$userSession => $userSession?.handle ?? null
);

/**
 * Load user session from the server
 * This should be called on app initialization to check if user is logged in
 */
export async function loadUserSession(): Promise<void> {
	try {
		const response = await fetch('/api/auth/session', {
			method: 'GET',
			credentials: 'include',
		});

		if (response.ok) {
			const session: UserSession = await response.json();
			userSession.set(session);
		} else {
			userSession.set(null);
		}
	} catch (error) {
		console.error('Failed to load user session:', error);
		userSession.set(null);
	}
}

/**
 * Logout the current user
 * Calls the logout endpoint and clears the session store
 */
export async function logout(): Promise<void> {
	try {
		const response = await fetch('/api/auth/logout', {
			method: 'POST',
			credentials: 'include',
		});

		if (response.ok) {
			userSession.set(null);
			// Redirect to home page after logout
			window.location.href = '/';
		} else {
			console.error('Logout failed');
		}
	} catch (error) {
		console.error('Logout error:', error);
	}
}

/**
 * Refresh the access token
 * Calls the refresh endpoint to get a new access token
 */
export async function refreshToken(): Promise<boolean> {
	try {
		const response = await fetch('/api/auth/refresh', {
			method: 'POST',
			credentials: 'include',
		});

		if (response.ok) {
			const session: UserSession = await response.json();
			userSession.set(session);
			return true;
		} else {
			userSession.set(null);
			return false;
		}
	} catch (error) {
		console.error('Token refresh error:', error);
		userSession.set(null);
		return false;
	}
}

/**
 * Check if the current user's token is expired or about to expire
 * Returns true if token should be refreshed
 */
export function shouldRefreshToken(session: UserSession | null): boolean {
	if (!session) {
		return false;
	}

	// Refresh if token expires within 5 minutes
	const bufferTime = 5 * 60 * 1000; // 5 minutes in milliseconds
	const now = Date.now();
	return session.expiresAt - bufferTime < now;
}

/**
 * Set up automatic token refresh
 * This will check the token expiration periodically and refresh if needed
 */
export function setupAutoRefresh(): void {
	// Check every minute
	const interval = setInterval(async () => {
		const session = getCurrentSession();
		if (shouldRefreshToken(session)) {
			await refreshToken();
		}
	}, 60 * 1000); // Check every minute

	// Clean up on page unload
	if (typeof window !== 'undefined') {
		window.addEventListener('beforeunload', () => {
			clearInterval(interval);
		});
	}
}

/**
 * Get the current session value (non-reactive)
 * Useful for one-time checks or in non-Svelte contexts
 */
function getCurrentSession(): UserSession | null {
	let session: UserSession | null = null;
	const unsubscribe = userSession.subscribe(value => {
		session = value;
	});
	unsubscribe();
	return session;
}

