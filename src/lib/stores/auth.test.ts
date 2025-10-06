import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { get } from 'svelte/store';
import {
	userSession,
	isAuthenticated,
	currentUserDid,
	currentUserHandle,
	loadUserSession,
	logout,
	refreshToken,
	shouldRefreshToken
} from './auth';
import type { UserSession } from '$lib/types/auth';

const mockUserSession: UserSession = {
	did: 'did:plc:test123',
	handle: 'alice.bsky.social',
	displayName: 'Alice Wonderland',
	avatar: 'https://example.com/avatar.jpg',
	accessToken: 'test-access-token',
	refreshToken: 'test-refresh-token',
	expiresAt: Date.now() + 3600000 // 1 hour from now
};

describe('Auth Store', () => {
	beforeEach(() => {
		// Reset store to null before each test
		userSession.set(null);
		
		// Reset fetch mock
		global.fetch = vi.fn();
	});

	afterEach(() => {
		vi.clearAllMocks();
	});

	describe('userSession store', () => {
		it('should initialize as null', () => {
			expect(get(userSession)).toBeNull();
		});

		it('should update when set', () => {
			userSession.set(mockUserSession);
			expect(get(userSession)).toEqual(mockUserSession);
		});
	});

	describe('isAuthenticated derived store', () => {
		it('should be false when user is null', () => {
			userSession.set(null);
			expect(get(isAuthenticated)).toBe(false);
		});

		it('should be true when user is set', () => {
			userSession.set(mockUserSession);
			expect(get(isAuthenticated)).toBe(true);
		});
	});

	describe('currentUserDid derived store', () => {
		it('should return null when user is null', () => {
			userSession.set(null);
			expect(get(currentUserDid)).toBeNull();
		});

		it('should return user DID when user is set', () => {
			userSession.set(mockUserSession);
			expect(get(currentUserDid)).toBe('did:plc:test123');
		});
	});

	describe('currentUserHandle derived store', () => {
		it('should return null when user is null', () => {
			userSession.set(null);
			expect(get(currentUserHandle)).toBeNull();
		});

		it('should return user handle when user is set', () => {
			userSession.set(mockUserSession);
			expect(get(currentUserHandle)).toBe('alice.bsky.social');
		});
	});

	describe('loadUserSession', () => {
		it('should load user session when API returns success', async () => {
			global.fetch = vi.fn(() =>
				Promise.resolve({
					ok: true,
					json: () => Promise.resolve(mockUserSession)
				} as Response)
			);

			await loadUserSession();

			expect(global.fetch).toHaveBeenCalledWith('/api/auth/session', {
				method: 'GET',
				credentials: 'include'
			});
			expect(get(userSession)).toEqual(mockUserSession);
		});

		it('should set session to null when API returns error', async () => {
			global.fetch = vi.fn(() =>
				Promise.resolve({
					ok: false,
					status: 401
				} as Response)
			);

			await loadUserSession();

			expect(get(userSession)).toBeNull();
		});

		it('should set session to null when API throws error', async () => {
			global.fetch = vi.fn(() => Promise.reject(new Error('Network error')));

			await loadUserSession();

			expect(get(userSession)).toBeNull();
		});
	});

	describe('logout', () => {
		it('should call logout endpoint and clear session', async () => {
			// Set up mock window.location
			delete (window as any).location;
			window.location = { href: '' } as any;

			userSession.set(mockUserSession);

			global.fetch = vi.fn(() =>
				Promise.resolve({
					ok: true
				} as Response)
			);

			await logout();

			expect(global.fetch).toHaveBeenCalledWith('/api/auth/logout', {
				method: 'POST',
				credentials: 'include'
			});
			expect(get(userSession)).toBeNull();
			expect(window.location.href).toBe('/');
		});

		it('should handle logout failure gracefully', async () => {
			const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

			global.fetch = vi.fn(() =>
				Promise.resolve({
					ok: false,
					status: 500
				} as Response)
			);

			await logout();

			expect(consoleError).toHaveBeenCalled();
			
			consoleError.mockRestore();
		});
	});

	describe('refreshToken', () => {
		it('should refresh token and update session', async () => {
			const newSession = {
				...mockUserSession,
				accessToken: 'new-access-token',
				expiresAt: Date.now() + 7200000
			};

			global.fetch = vi.fn(() =>
				Promise.resolve({
					ok: true,
					json: () => Promise.resolve(newSession)
				} as Response)
			);

			const result = await refreshToken();

			expect(global.fetch).toHaveBeenCalledWith('/api/auth/refresh', {
				method: 'POST',
				credentials: 'include'
			});
			expect(result).toBe(true);
			expect(get(userSession)).toEqual(newSession);
		});

		it('should clear session and return false on refresh failure', async () => {
			userSession.set(mockUserSession);

			global.fetch = vi.fn(() =>
				Promise.resolve({
					ok: false,
					status: 401
				} as Response)
			);

			const result = await refreshToken();

			expect(result).toBe(false);
			expect(get(userSession)).toBeNull();
		});
	});

	describe('shouldRefreshToken', () => {
		it('should return false when session is null', () => {
			expect(shouldRefreshToken(null)).toBe(false);
		});

		it('should return false when token is not close to expiry', () => {
			const session = {
				...mockUserSession,
				expiresAt: Date.now() + 3600000 // 1 hour from now
			};
			expect(shouldRefreshToken(session)).toBe(false);
		});

		it('should return true when token expires within 5 minutes', () => {
			const session = {
				...mockUserSession,
				expiresAt: Date.now() + 240000 // 4 minutes from now
			};
			expect(shouldRefreshToken(session)).toBe(true);
		});

		it('should return true when token is expired', () => {
			const session = {
				...mockUserSession,
				expiresAt: Date.now() - 1000 // 1 second ago
			};
			expect(shouldRefreshToken(session)).toBe(true);
		});
	});
});

