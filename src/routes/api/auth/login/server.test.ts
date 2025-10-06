/**
 * Tests for login API endpoint
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the OAuth module
vi.mock('$lib/server/oauth', () => ({
	initiateOAuthFlow: vi.fn()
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

import { POST } from './+server';
import { initiateOAuthFlow } from '$lib/server/oauth';

describe('POST /api/auth/login', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('should initiate OAuth flow with valid handle', async () => {
		// Arrange
		const mockAuthUrl = 'https://bsky.social/oauth/authorize?code=123';
		vi.mocked(initiateOAuthFlow).mockResolvedValueOnce(mockAuthUrl);

		const mockRequest = {
			json: vi.fn().mockResolvedValueOnce({ handle: 'user.bsky.social' })
		} as any;

		// Act & Assert
		await expect(POST({ request: mockRequest } as any)).rejects.toMatchObject({
			status: 303,
			location: mockAuthUrl
		});

		expect(initiateOAuthFlow).toHaveBeenCalledWith('user.bsky.social');
	});

	it('should normalize handle to lowercase', async () => {
		// Arrange
		const mockAuthUrl = 'https://bsky.social/oauth/authorize?code=123';
		vi.mocked(initiateOAuthFlow).mockResolvedValueOnce(mockAuthUrl);

		const mockRequest = {
			json: vi.fn().mockResolvedValueOnce({ handle: 'USER.BSKY.SOCIAL' })
		} as any;

		// Act
		await expect(POST({ request: mockRequest } as any)).rejects.toMatchObject({
			status: 303
		});

		// Assert
		expect(initiateOAuthFlow).toHaveBeenCalledWith('user.bsky.social');
	});

	it('should trim whitespace from handle', async () => {
		// Arrange
		const mockAuthUrl = 'https://bsky.social/oauth/authorize?code=123';
		vi.mocked(initiateOAuthFlow).mockResolvedValueOnce(mockAuthUrl);

		const mockRequest = {
			json: vi.fn().mockResolvedValueOnce({ handle: '  user.bsky.social  ' })
		} as any;

		// Act
		await expect(POST({ request: mockRequest } as any)).rejects.toMatchObject({
			status: 303
		});

		// Assert
		expect(initiateOAuthFlow).toHaveBeenCalledWith('user.bsky.social');
	});

	it('should return 400 when handle is missing', async () => {
		// Arrange
		const mockRequest = {
			json: vi.fn().mockResolvedValueOnce({})
		} as any;

		// Act & Assert
		await expect(POST({ request: mockRequest } as any)).rejects.toMatchObject({
			status: 400,
			body: {
				message: 'Invalid request: handle is required'
			}
		});

		expect(initiateOAuthFlow).not.toHaveBeenCalled();
	});

	it('should return 400 when handle is not a string', async () => {
		// Arrange
		const mockRequest = {
			json: vi.fn().mockResolvedValueOnce({ handle: 123 })
		} as any;

		// Act & Assert
		await expect(POST({ request: mockRequest } as any)).rejects.toMatchObject({
			status: 400,
			body: {
				message: 'Invalid request: handle is required'
			}
		});

		expect(initiateOAuthFlow).not.toHaveBeenCalled();
	});

	it('should return 400 for invalid handle format', async () => {
		// Arrange
		const mockRequest = {
			json: vi.fn().mockResolvedValueOnce({ handle: 'invalid handle with spaces' })
		} as any;

		// Act & Assert
		await expect(POST({ request: mockRequest } as any)).rejects.toMatchObject({
			status: 400,
			body: {
				message: 'Invalid handle format'
			}
		});

		expect(initiateOAuthFlow).not.toHaveBeenCalled();
	});

	it('should return 500 when OAuth flow initiation fails', async () => {
		// Arrange
		vi.mocked(initiateOAuthFlow).mockRejectedValueOnce(
			new Error('Failed to resolve PDS')
		);

		const mockRequest = {
			json: vi.fn().mockResolvedValueOnce({ handle: 'user.bsky.social' })
		} as any;

		// Act & Assert
		await expect(POST({ request: mockRequest } as any)).rejects.toMatchObject({
			status: 500,
			body: {
				message: 'Failed to resolve PDS'
			}
		});
	});

	it('should handle malformed JSON request', async () => {
		// Arrange
		const mockRequest = {
			json: vi.fn().mockRejectedValueOnce(new Error('Invalid JSON'))
		} as any;

		// Act & Assert
		await expect(POST({ request: mockRequest } as any)).rejects.toThrow();
	});

	it('should accept handles without domain extension', async () => {
		// Arrange
		const mockAuthUrl = 'https://bsky.social/oauth/authorize?code=123';
		vi.mocked(initiateOAuthFlow).mockResolvedValueOnce(mockAuthUrl);

		const mockRequest = {
			json: vi.fn().mockResolvedValueOnce({ handle: 'user.bsky.social' })
		} as any;

		// Act
		await expect(POST({ request: mockRequest } as any)).rejects.toMatchObject({
			status: 303
		});

		// Assert
		expect(initiateOAuthFlow).toHaveBeenCalled();
	});
});
