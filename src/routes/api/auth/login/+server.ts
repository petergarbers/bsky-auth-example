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
		// Parse request body (handle both JSON and form data)
		const contentType = request.headers.get('content-type');
		console.log('[Login] Content-Type:', contentType);
		
		// Try reading as text first to debug
		const bodyText = await request.text();
		console.log('[Login] Raw body:', bodyText);
		
		let handle: string;
		
		if (contentType?.includes('application/json')) {
			const body = JSON.parse(bodyText);
			handle = body.handle;
		} else if (contentType?.includes('application/x-www-form-urlencoded')) {
			// Parse URL-encoded form data manually
			const params = new URLSearchParams(bodyText);
			console.log('[Login] URLSearchParams entries:', Array.from(params.entries()));
			handle = params.get('handle') as string;
		} else {
			error(400, {
				message: 'Unsupported content type'
			});
		}

		console.log('[Login] Handle received:', handle);

		// Validate input
		if (!handle || typeof handle !== 'string') {
			console.error('[Login] Validation failed - handle:', handle, 'type:', typeof handle);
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


