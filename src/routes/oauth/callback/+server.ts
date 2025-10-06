/**
 * OAuth callback endpoint
 * 
 * Handles the OAuth callback from the authorization server,
 * exchanges the authorization code for tokens, and establishes a user session.
 */

import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { handleOAuthCallback } from '$lib/server/oauth';
import { createUserSession } from '$lib/server/session';

/**
 * GET /oauth/callback
 * 
 * Query parameters:
 * - code: Authorization code
 * - state: OAuth state parameter (for CSRF protection)
 * - iss: Issuer URL (PDS server)
 * 
 * Response:
 * - Redirects to home page with session cookie
 */
export const GET: RequestHandler = async ({ url, cookies }) => {
	try {
		// Extract OAuth callback parameters from URL
		const params = url.searchParams;
		
		// Validate required parameters
		const code = params.get('code');
		const state = params.get('state');
		const iss = params.get('iss');

		if (!code || !state || !iss) {
			error(400, {
				message: 'Invalid OAuth callback: missing required parameters'
			});
		}

		// Handle OAuth callback and exchange code for tokens
		const result = await handleOAuthCallback(params);

		// Create user session
		// Note: In a production app, you would store more session data
		// For now, we'll use the DID as the session identifier
		const sessionId = result.sessionId;

		// Set session cookie (httpOnly, secure in production)
		cookies.set('session', sessionId, {
			path: '/',
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			maxAge: 60 * 60 * 24 * 7 // 7 days
		});

		// Redirect to home page (or wherever the user was trying to go)
		redirect(303, '/');
	} catch (err) {
		console.error('OAuth callback error:', err);
		
		// Check if it's already an error from SvelteKit
		if (typeof err === 'object' && err !== null && 'status' in err) {
			throw err;
		}

		// Redirect to login page with error
		redirect(303, '/login?error=callback_failed');
	}
};

