import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import UserProfile from './UserProfile.svelte';
import type { UserSession } from '$lib/types/auth';

const mockUser: UserSession = {
	did: 'did:plc:test123',
	handle: 'alice.bsky.social',
	displayName: 'Alice Wonderland',
	avatar: 'https://example.com/avatar.jpg',
	accessToken: 'test-access-token',
	refreshToken: 'test-refresh-token',
	expiresAt: Date.now() + 3600000
};

const mockUserWithoutAvatar: UserSession = {
	...mockUser,
	avatar: undefined
};

const mockUserWithoutDisplayName: UserSession = {
	...mockUser,
	displayName: undefined
};

describe('UserProfile Component', () => {
	describe('Full variant', () => {
		it('should render user avatar when provided', () => {
			render(UserProfile, { props: { user: mockUser, variant: 'full' } });
			
			const avatar = screen.getByAltText("alice.bsky.social's avatar") as HTMLImageElement;
			expect(avatar).toBeInTheDocument();
			expect(avatar.src).toContain('avatar.jpg');
		});

		it('should render placeholder avatar when avatar not provided', () => {
			render(UserProfile, { props: { user: mockUserWithoutAvatar, variant: 'full' } });
			
			// Check for SVG placeholder
			const placeholder = document.querySelector('.avatar-large-placeholder');
			expect(placeholder).toBeInTheDocument();
		});

		it('should display user display name', () => {
			render(UserProfile, { props: { user: mockUser, variant: 'full' } });
			
			expect(screen.getByText('Alice Wonderland')).toBeInTheDocument();
		});

		it('should fall back to handle when display name not provided', () => {
			render(UserProfile, { props: { user: mockUserWithoutDisplayName, variant: 'full' } });
			
			expect(screen.getByText('alice.bsky.social')).toBeInTheDocument();
		});

		it('should display user handle with @ prefix', () => {
			render(UserProfile, { props: { user: mockUser, variant: 'full' } });
			
			expect(screen.getByText('@alice.bsky.social')).toBeInTheDocument();
		});

		it('should display user DID', () => {
			render(UserProfile, { props: { user: mockUser, variant: 'full' } });
			
			expect(screen.getByText('did:plc:test123')).toBeInTheDocument();
		});
	});

	describe('Compact variant', () => {
		it('should render user avatar when provided', () => {
			render(UserProfile, { props: { user: mockUser, variant: 'compact' } });
			
			const avatar = screen.getByAltText("alice.bsky.social's avatar") as HTMLImageElement;
			expect(avatar).toBeInTheDocument();
			expect(avatar.src).toContain('avatar.jpg');
		});

		it('should render placeholder avatar when avatar not provided', () => {
			render(UserProfile, { props: { user: mockUserWithoutAvatar, variant: 'compact' } });
			
			// Check for SVG placeholder
			const placeholder = document.querySelector('.avatar-small-placeholder');
			expect(placeholder).toBeInTheDocument();
		});

		it('should display user display name', () => {
			render(UserProfile, { props: { user: mockUser, variant: 'compact' } });
			
			expect(screen.getByText('Alice Wonderland')).toBeInTheDocument();
		});

		it('should fall back to handle when display name not provided', () => {
			render(UserProfile, { props: { user: mockUserWithoutDisplayName, variant: 'compact' } });
			
			expect(screen.getByText('alice.bsky.social')).toBeInTheDocument();
		});

		it('should display user handle with @ prefix', () => {
			render(UserProfile, { props: { user: mockUser, variant: 'compact' } });
			
			expect(screen.getByText('@alice.bsky.social')).toBeInTheDocument();
		});

		it('should not display DID in compact mode', () => {
			render(UserProfile, { props: { user: mockUser, variant: 'compact' } });
			
			expect(screen.queryByText('did:plc:test123')).not.toBeInTheDocument();
		});
	});

	describe('Default variant', () => {
		it('should default to full variant when not specified', () => {
			render(UserProfile, { props: { user: mockUser } });
			
			// Full variant should show DID
			expect(screen.getByText('did:plc:test123')).toBeInTheDocument();
		});
	});
});

