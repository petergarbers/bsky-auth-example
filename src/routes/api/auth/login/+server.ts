/**
 * Login API endpoint
 * 
 * Initiates the OAuth flow by accepting a Bluesky handle and redirecting
 * the user to their PDS for authorization.
 */

import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { initiateOAuthFlow } from '$lib/server/oauth';

/**
 * POST /api/auth/login
 * 
 * Request body:
 * - handle: string (Bluesky handle, e.g., "user.bsky.social")
 * 
 * Response:
 * - Redirects to authorization URL
 */
export const POST: RequestHandler = async ({ request }) => {
	try {
		// Parse request body
		const body = await request.json();
		const { handle } = body;

		// Validate input
		if (!handle || typeof handle !== 'string') {
			error(400, {
				message: 'Invalid request: handle is required'
			});
		}

		// Trim and normalize handle
		const normalizedHandle = handle.trim().toLowerCase();
		
		// Basic validation for handle format
		if (!/^[\w.-]+$/.test(normalizedHandle) && !normalizedHandle.includes('.')) {
			error(400, {
				message: 'Invalid handle format'
			});
		}

		// Initiate OAuth flow
		const authUrl = await initiateOAuthFlow(normalizedHandle);

		// Redirect user to authorization URL
		redirect(303, authUrl);
	} catch (err) {
		console.error('Login error:', err);
		
		// Check if it's already an error from SvelteKit
		if (typeof err === 'object' && err !== null && 'status' in err) {
			throw err;
		}

		// Otherwise, return a generic error
		error(500, {
			message: err instanceof Error ? err.message : 'Failed to initiate login'
		});
	}
};


