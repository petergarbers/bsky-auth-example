/**
 * Home page server-side logic
 * 
 * Passes authentication status to the page
 */

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	return {
		user: locals.user ?? null
	};
};

