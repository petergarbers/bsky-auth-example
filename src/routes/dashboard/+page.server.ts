/**
 * Dashboard page server-side logic
 * 
 * Implements route guard to ensure only authenticated users can access
 */

import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

/**
 * Server-side load function that acts as a route guard
 * Redirects unauthenticated users to the login page
 */
export const load: PageServerLoad = async ({ locals }) => {
	// Check if user is authenticated
	if (!locals.user) {
		// User is not authenticated, redirect to login
		redirect(303, '/login');
	}

	// User is authenticated, return their session data
	return {
		user: locals.user
	};
};

