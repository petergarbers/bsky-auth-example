import type { Actions } from './$types';
import { redirect } from '@sveltejs/kit';
import { initiateOAuthFlow } from '$lib/server/oauth';

export const actions: Actions = {
	default: async ({ request }) => {
		const formData = await request.formData();
		let handle = formData.get('handle') as string;

		console.log('[Login Action] Handle received:', handle);

		if (!handle || typeof handle !== 'string' || !handle.trim()) {
			return {
				error: 'Please enter your Bluesky handle'
			};
		}

		// Normalize handle: trim, lowercase, and add .bsky.social if needed
		handle = handle.trim().toLowerCase();
		if (!handle.includes('.')) {
			handle = `${handle}.bsky.social`;
		}

		console.log('[Login Action] Normalized handle:', handle);

		try {
			// Initiate OAuth flow
			const authUrl = await initiateOAuthFlow(handle);
			
			console.log('[Login Action] Redirecting to:', authUrl);
			
			// Redirect to authorization URL
			throw redirect(303, authUrl);
		} catch (err) {
			console.error('[Login Action] Error:', err);
			
			// If it's already a redirect, re-throw it
			if (err && typeof err === 'object' && 'status' in err && err.status === 303) {
				throw err;
			}

			return {
				error: err instanceof Error ? err.message : 'Failed to initiate login'
			};
		}
	}
};

