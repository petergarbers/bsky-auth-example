/**
 * Tests for token refresh API endpoint
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the OAuth module
vi.mock('$lib/server/oauth', () => ({
	getSession: vi.fn()
}));

// Mock SvelteKit functions
vi.mock('@sveltejs/kit', () => ({
	error: (status: number, body: { message: string }) => {
		const err = new Error(body.message) as any;
		err.status = status;
		err.body = body;
		throw err;
	},
	json: (data: any) => ({ body: data })
}));

import { POST } from './+server';
import { getSession } from '$lib/server/oauth';

describe('POST /api/auth/refresh', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('should refresh session successfully', async () => {
		// Arrange
		const mockSession = {
			did: 'did:plc:user123'
		};

		vi.mocked(getSession).mockResolvedValueOnce(mockSession as any);

		const mockCookies = {
			get: vi.fn().mockReturnValue('session-123'),
			delete: vi.fn()
		};

		// Act
		const response = await POST({ cookies: mockCookies } as any);

		// Assert
		expect(getSession).toHaveBeenCalledWith('session-123');
		expect(response).toEqual({
			body: {
				success: true,
				did: 'did:plc:user123'
			}
		});
	});

	it('should return 401 when no session cookie exists', async () => {
		// Arrange
		const mockCookies = {
			get: vi.fn().mockReturnValue(null),
			delete: vi.fn()
		};

		// Act & Assert
		await expect(POST({ cookies: mockCookies } as any)).rejects.toMatchObject({
			status: 401,
			body: {
				message: 'No active session'
			}
		});

		expect(getSession).not.toHaveBeenCalled();
	});

	it('should return 401 and clear cookie when session is invalid', async () => {
		// Arrange
		vi.mocked(getSession).mockResolvedValueOnce(null);

		const mockCookies = {
			get: vi.fn().mockReturnValue('session-123'),
			delete: vi.fn()
		};

		// Act & Assert
		await expect(POST({ cookies: mockCookies } as any)).rejects.toMatchObject({
			status: 401,
			body: {
				message: 'Session expired or invalid'
			}
		});

		expect(mockCookies.delete).toHaveBeenCalledWith('session', { path: '/' });
	});

	it('should return 401 and clear cookie when session is expired', async () => {
		// Arrange
		vi.mocked(getSession).mockResolvedValueOnce(null);

		const mockCookies = {
			get: vi.fn().mockReturnValue('expired-session'),
			delete: vi.fn()
		};

		// Act & Assert
		await expect(POST({ cookies: mockCookies } as any)).rejects.toMatchObject({
			status: 401,
			body: {
				message: 'Session expired or invalid'
			}
		});

		expect(mockCookies.delete).toHaveBeenCalledWith('session', { path: '/' });
	});

	it('should handle OAuth client errors gracefully', async () => {
		// Arrange
		vi.mocked(getSession).mockRejectedValueOnce(new Error('OAuth error'));

		const mockCookies = {
			get: vi.fn().mockReturnValue('session-123'),
			delete: vi.fn()
		};

		// Act & Assert
		await expect(POST({ cookies: mockCookies } as any)).rejects.toMatchObject({
			status: 500,
			body: {
				message: 'Failed to refresh token'
			}
		});
	});

	it('should not delete cookie when getSession throws error', async () => {
		// Arrange
		vi.mocked(getSession).mockRejectedValueOnce(new Error('Network error'));

		const mockCookies = {
			get: vi.fn().mockReturnValue('session-123'),
			delete: vi.fn()
		};

		// Act
		await expect(POST({ cookies: mockCookies } as any)).rejects.toThrow();

		// Assert
		expect(mockCookies.delete).not.toHaveBeenCalled();
	});
});
