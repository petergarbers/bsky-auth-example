import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import LoginPage from './+page.svelte';

describe('Login Page', () => {
	it('should render the login heading', () => {
		render(LoginPage);
		expect(screen.getByRole('heading', { name: /sign in with bluesky/i })).toBeInTheDocument();
	});

	it('should display the bluesky logo or branding', () => {
		render(LoginPage);
		// Check for an image with alt text containing "bluesky"
		const logo = screen.queryByRole('img', { name: /bluesky/i });
		expect(logo).toBeInTheDocument();
	});

	it('should render a login button', () => {
		render(LoginPage);
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		expect(loginButton).toBeInTheDocument();
	});

	it('should render descriptive text about the login process', () => {
		render(LoginPage);
		expect(
			screen.getByText(/connect your bluesky account/i)
		).toBeInTheDocument();
	});

	it('should have a button that is not disabled by default', () => {
		render(LoginPage);
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		expect(loginButton).not.toBeDisabled();
	});
});

