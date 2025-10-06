/**
 * Tests for OAuth callback endpoint
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the OAuth module
vi.mock('$lib/server/oauth', () => ({
	handleOAuthCallback: vi.fn()
}));

// Mock the session module
vi.mock('$lib/server/session', () => ({
	createUserSession: vi.fn()
}));

// Mock SvelteKit functions
vi.mock('@sveltejs/kit', () => ({
	error: (status: number, body: { message: string }) => {
		const err = new Error(body.message) as any;
		err.status = status;
		err.body = body;
		throw err;
	},
	redirect: (status: number, location: string) => {
		const err = new Error('Redirect') as any;
		err.status = status;
		err.location = location;
		throw err;
	}
}));

import { GET } from './+server';
import { handleOAuthCallback } from '$lib/server/oauth';

describe('GET /oauth/callback', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('should handle successful OAuth callback and set session cookie', async () => {
		// Arrange
		vi.mocked(handleOAuthCallback).mockResolvedValueOnce({
			did: 'did:plc:user123',
			handle: 'user.bsky.social',
			sessionId: 'session-123'
		});

		const mockUrl = new URL('http://localhost:5173/oauth/callback');
		mockUrl.searchParams.set('code', 'auth-code-123');
		mockUrl.searchParams.set('state', 'state-456');
		mockUrl.searchParams.set('iss', 'https://bsky.social');

		const mockCookies = {
			set: vi.fn()
		};

		// Act & Assert
		await expect(
			GET({ url: mockUrl, cookies: mockCookies } as any)
		).rejects.toMatchObject({
			status: 303,
			location: '/'
		});

		expect(handleOAuthCallback).toHaveBeenCalledWith(mockUrl.searchParams);
		expect(mockCookies.set).toHaveBeenCalledWith('session', 'session-123', {
			path: '/',
			httpOnly: true,
			secure: false, // development mode
			sameSite: 'lax',
			maxAge: 604800 // 7 days
		});
	});

	it('should return 400 when code parameter is missing', async () => {
		// Arrange
		const mockUrl = new URL('http://localhost:5173/oauth/callback');
		mockUrl.searchParams.set('state', 'state-456');
		mockUrl.searchParams.set('iss', 'https://bsky.social');

		const mockCookies = { set: vi.fn() };

		// Act & Assert
		await expect(
			GET({ url: mockUrl, cookies: mockCookies } as any)
		).rejects.toMatchObject({
			status: 400,
			body: {
				message: 'Invalid OAuth callback: missing required parameters'
			}
		});

		expect(handleOAuthCallback).not.toHaveBeenCalled();
	});

	it('should return 400 when state parameter is missing', async () => {
		// Arrange
		const mockUrl = new URL('http://localhost:5173/oauth/callback');
		mockUrl.searchParams.set('code', 'auth-code-123');
		mockUrl.searchParams.set('iss', 'https://bsky.social');

		const mockCookies = { set: vi.fn() };

		// Act & Assert
		await expect(
			GET({ url: mockUrl, cookies: mockCookies } as any)
		).rejects.toMatchObject({
			status: 400,
			body: {
				message: 'Invalid OAuth callback: missing required parameters'
			}
		});

		expect(handleOAuthCallback).not.toHaveBeenCalled();
	});

	it('should return 400 when iss parameter is missing', async () => {
		// Arrange
		const mockUrl = new URL('http://localhost:5173/oauth/callback');
		mockUrl.searchParams.set('code', 'auth-code-123');
		mockUrl.searchParams.set('state', 'state-456');

		const mockCookies = { set: vi.fn() };

		// Act & Assert
		await expect(
			GET({ url: mockUrl, cookies: mockCookies } as any)
		).rejects.toMatchObject({
			status: 400,
			body: {
				message: 'Invalid OAuth callback: missing required parameters'
			}
		});

		expect(handleOAuthCallback).not.toHaveBeenCalled();
	});

	it('should redirect to login with error when callback fails', async () => {
		// Arrange
		vi.mocked(handleOAuthCallback).mockRejectedValueOnce(
			new Error('Invalid authorization code')
		);

		const mockUrl = new URL('http://localhost:5173/oauth/callback');
		mockUrl.searchParams.set('code', 'invalid-code');
		mockUrl.searchParams.set('state', 'state-456');
		mockUrl.searchParams.set('iss', 'https://bsky.social');

		const mockCookies = { set: vi.fn() };

		// Act & Assert
		await expect(
			GET({ url: mockUrl, cookies: mockCookies } as any)
		).rejects.toMatchObject({
			status: 303,
			location: '/login?error=callback_failed'
		});
	});

	it('should use secure cookies in production', async () => {
		// Arrange
		const originalEnv = process.env.NODE_ENV;
		process.env.NODE_ENV = 'production';

		vi.mocked(handleOAuthCallback).mockResolvedValueOnce({
			did: 'did:plc:user123',
			handle: 'user.bsky.social',
			sessionId: 'session-123'
		});

		const mockUrl = new URL('http://localhost:5173/oauth/callback');
		mockUrl.searchParams.set('code', 'auth-code-123');
		mockUrl.searchParams.set('state', 'state-456');
		mockUrl.searchParams.set('iss', 'https://bsky.social');

		const mockCookies = { set: vi.fn() };

		// Act
		await expect(
			GET({ url: mockUrl, cookies: mockCookies } as any)
		).rejects.toMatchObject({
			status: 303
		});

		// Assert
		expect(mockCookies.set).toHaveBeenCalledWith(
			'session',
			'session-123',
			expect.objectContaining({
				secure: true
			})
		);

		// Cleanup
		process.env.NODE_ENV = originalEnv;
	});
});
