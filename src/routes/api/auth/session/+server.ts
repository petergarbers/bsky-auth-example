/**
 * Session API endpoint
 * 
 * Returns the current user's session data if authenticated
 */

import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/**
 * GET /api/auth/session
 * 
 * Returns the current user session from locals
 * 
 * Response:
 * - 200: User session data
 * - 401: Not authenticated
 */
export const GET: RequestHandler = async ({ locals }) => {
	// Check if user is authenticated (set by hooks.server.ts)
	if (!locals.user) {
		return json({ authenticated: false }, { status: 401 });
	}

	// Return user session data
	return json(locals.user);
};

