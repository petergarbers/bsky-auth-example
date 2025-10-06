/**
 * Logout API endpoint
 * 
 * Revokes the user's session and clears the session cookie.
 */

import { error, json, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { revokeSession } from '$lib/server/oauth';
import { deleteUserSession } from '$lib/server/session';

/**
 * POST /api/auth/logout
 * 
 * Response:
 * - Clears session cookie and redirects to home page
 */
export const POST: RequestHandler = async ({ cookies }) => {
	try {
		// Get session from cookie
		const sessionId = cookies.get('session');

		if (sessionId) {
			// Revoke OAuth session
			try {
				await revokeSession(sessionId);
			} catch (err) {
				// Log error but continue with logout
				console.error('Failed to revoke OAuth session:', err);
			}

			// Delete user session from store
			deleteUserSession(sessionId);
		}

		// Clear session cookie
		cookies.delete('session', {
			path: '/'
		});

		// Return success response
		return json({ success: true });
	} catch (err) {
		console.error('Logout error:', err);
		
		error(500, {
			message: 'Failed to logout'
		});
	}
};

/**
 * GET /api/auth/logout
 * 
 * Alternative endpoint for simple link-based logout
 */
export const GET: RequestHandler = async ({ cookies }) => {
	const sessionId = cookies.get('session');

	if (sessionId) {
		try {
			await revokeSession(sessionId);
			deleteUserSession(sessionId);
		} catch (err) {
			console.error('Failed to revoke session:', err);
		}
	}

	// Clear session cookie
	cookies.delete('session', {
		path: '/'
	});

	// Redirect to home page
	redirect(303, '/');
};


