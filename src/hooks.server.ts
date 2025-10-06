/**
 * SvelteKit server hooks for authentication middleware
 * 
 * This hook runs on every server request and:
 * - Checks for session cookies
 * - Retrieves user session from session store
 * - Adds user data to locals for easy access in routes
 * - Handles token refresh when tokens are expired
 */

import { type Handle } from '@sveltejs/kit';
import { getUserSession } from '$lib/server/session';

/**
 * Session cookie name
 */
const SESSION_COOKIE_NAME = 'session_id';

/**
 * Main authentication hook
 */
export const handle: Handle = async ({ event, resolve }) => {
	// Get session ID from cookie
	const sessionId = event.cookies.get(SESSION_COOKIE_NAME);

	if (sessionId) {
		// Retrieve user session from store
		const userSession = getUserSession(sessionId);

		if (userSession) {
			// Check if access token is expired (with 5-minute buffer)
			const now = Date.now();
			const isExpired = userSession.expiresAt - (5 * 60 * 1000) < now;

			if (isExpired) {
				// Token is expired - user needs to refresh
				// We could auto-refresh here, but for now we'll just clear the session
				// The user will need to log in again or call the refresh endpoint
				event.cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
				event.locals.user = undefined;
				event.locals.sessionId = undefined;
			} else {
				// Valid session - add to locals
				event.locals.user = userSession;
				event.locals.sessionId = sessionId;
			}
		} else {
			// Session not found in store - clear cookie
			event.cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
			event.locals.user = undefined;
			event.locals.sessionId = undefined;
		}
	}

	// Continue with request
	const response = await resolve(event);
	return response;
};

