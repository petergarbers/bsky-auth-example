/**
 * Tests for logout API endpoint
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the OAuth module
vi.mock('$lib/server/oauth', () => ({
	revokeSession: vi.fn()
}));

// Mock the session module
vi.mock('$lib/server/session', () => ({
	deleteUserSession: vi.fn()
}));

// Mock SvelteKit functions
vi.mock('@sveltejs/kit', () => ({
	json: (data: any) => ({ body: data }),
	redirect: (status: number, location: string) => {
		const err = new Error('Redirect') as any;
		err.status = status;
		err.location = location;
		throw err;
	}
}));

import { POST, GET } from './+server';
import { revokeSession } from '$lib/server/oauth';
import { deleteUserSession } from '$lib/server/session';

describe('Logout Endpoints', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('POST /api/auth/logout', () => {
		it('should revoke session and clear cookie', async () => {
			// Arrange
			const mockCookies = {
				get: vi.fn().mockReturnValue('session-123'),
				delete: vi.fn()
			};

			vi.mocked(revokeSession).mockResolvedValueOnce(undefined);

			// Act
			const response = await POST({ cookies: mockCookies } as any);

			// Assert
			expect(revokeSession).toHaveBeenCalledWith('session-123');
			expect(deleteUserSession).toHaveBeenCalledWith('session-123');
			expect(mockCookies.delete).toHaveBeenCalledWith('session', { path: '/' });
			expect(response).toEqual({ body: { success: true } });
		});

		it('should clear cookie even when session does not exist', async () => {
			// Arrange
			const mockCookies = {
				get: vi.fn().mockReturnValue(null),
				delete: vi.fn()
			};

			// Act
			const response = await POST({ cookies: mockCookies } as any);

			// Assert
			expect(revokeSession).not.toHaveBeenCalled();
			expect(deleteUserSession).not.toHaveBeenCalled();
			expect(mockCookies.delete).toHaveBeenCalledWith('session', { path: '/' });
			expect(response).toEqual({ body: { success: true } });
		});

		it('should continue logout even when revoke fails', async () => {
			// Arrange
			const mockCookies = {
				get: vi.fn().mockReturnValue('session-123'),
				delete: vi.fn()
			};

			vi.mocked(revokeSession).mockRejectedValueOnce(new Error('Revoke failed'));

			// Act
			const response = await POST({ cookies: mockCookies } as any);

			// Assert
			expect(deleteUserSession).toHaveBeenCalledWith('session-123');
			expect(mockCookies.delete).toHaveBeenCalledWith('session', { path: '/' });
			expect(response).toEqual({ body: { success: true } });
		});

		it('should handle multiple logout attempts gracefully', async () => {
			// Arrange
			const mockCookies = {
				get: vi.fn().mockReturnValue('session-123'),
				delete: vi.fn()
			};

			// Act
			await POST({ cookies: mockCookies } as any);
			
			// Second logout attempt
			mockCookies.get.mockReturnValue(null);
			const response = await POST({ cookies: mockCookies } as any);

			// Assert
			expect(response).toEqual({ body: { success: true } });
		});
	});

	describe('GET /api/auth/logout', () => {
		it('should revoke session and redirect to home', async () => {
			// Arrange
			const mockCookies = {
				get: vi.fn().mockReturnValue('session-123'),
				delete: vi.fn()
			};

			vi.mocked(revokeSession).mockResolvedValueOnce(undefined);

			// Act & Assert
			await expect(GET({ cookies: mockCookies } as any)).rejects.toMatchObject({
				status: 303,
				location: '/'
			});

			expect(revokeSession).toHaveBeenCalledWith('session-123');
			expect(deleteUserSession).toHaveBeenCalledWith('session-123');
			expect(mockCookies.delete).toHaveBeenCalledWith('session', { path: '/' });
		});

		it('should redirect even when no session exists', async () => {
			// Arrange
			const mockCookies = {
				get: vi.fn().mockReturnValue(null),
				delete: vi.fn()
			};

			// Act & Assert
			await expect(GET({ cookies: mockCookies } as any)).rejects.toMatchObject({
				status: 303,
				location: '/'
			});

			expect(mockCookies.delete).toHaveBeenCalledWith('session', { path: '/' });
		});

		it('should redirect even when revoke fails', async () => {
			// Arrange
			const mockCookies = {
				get: vi.fn().mockReturnValue('session-123'),
				delete: vi.fn()
			};

			vi.mocked(revokeSession).mockRejectedValueOnce(new Error('Revoke failed'));

			// Act & Assert
			await expect(GET({ cookies: mockCookies } as any)).rejects.toMatchObject({
				status: 303,
				location: '/'
			});

			expect(mockCookies.delete).toHaveBeenCalledWith('session', { path: '/' });
		});
	});
});
