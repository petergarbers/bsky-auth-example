/**
 * Token refresh API endpoint
 * 
 * Refreshes an expired access token using the refresh token.
 * Note: With the @atproto/oauth-client-node library, token refresh
 * is typically handled automatically by the session object.
 */

import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getSession } from '$lib/server/oauth';

/**
 * POST /api/auth/refresh
 * 
 * Response:
 * - Returns refreshed session status
 */
export const POST: RequestHandler = async ({ cookies }) => {
	try {
		// Get session from cookie
		const sessionId = cookies.get('session');

		if (!sessionId) {
			error(401, {
				message: 'No active session'
			});
		}

		// Try to restore/refresh session
		// The @atproto/oauth-client-node library handles token refresh automatically
		const session = await getSession(sessionId);

		if (!session) {
			// Session is invalid or expired
			cookies.delete('session', {
				path: '/'
			});

			error(401, {
				message: 'Session expired or invalid'
			});
		}

		// Session is valid (and may have been refreshed automatically)
		return json({
			success: true,
			did: session.did
		});
	} catch (err) {
		console.error('Token refresh error:', err);
		
		// Check if it's already an error from SvelteKit
		if (typeof err === 'object' && err !== null && 'status' in err) {
			throw err;
		}

		error(500, {
			message: 'Failed to refresh token'
		});
	}
};


