import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import LoginPage from './+page.svelte';

describe('Login Page', () => {
	beforeEach(() => {
		// Reset fetch mock before each test
		global.fetch = vi.fn();
	});

	it('should render the login heading', () => {
		render(LoginPage);
		expect(screen.getByRole('heading', { name: /sign in with bluesky/i })).toBeInTheDocument();
	});

	it('should display the bluesky logo', () => {
		render(LoginPage);
		const logo = screen.getByRole('img', { name: /bluesky logo/i });
		expect(logo).toBeInTheDocument();
	});

	it('should render the handle input field', () => {
		render(LoginPage);
		const input = screen.getByLabelText(/bluesky handle/i);
		expect(input).toBeInTheDocument();
		expect(input).toHaveAttribute('placeholder', 'alice.bsky.social');
	});

	it('should render a login button', () => {
		render(LoginPage);
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		expect(loginButton).toBeInTheDocument();
	});

	it('should render descriptive text about the login process', () => {
		render(LoginPage);
		expect(
			screen.getByText(/enter your bluesky handle to sign in/i)
		).toBeInTheDocument();
	});

	it('should have a button that is not disabled by default', () => {
		render(LoginPage);
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		expect(loginButton).not.toBeDisabled();
	});

	it('should show error when submitting empty form', async () => {
		const user = userEvent.setup();
		render(LoginPage);
		
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		await user.click(loginButton);
		
		await waitFor(() => {
			expect(screen.getByText(/please enter your bluesky handle/i)).toBeInTheDocument();
		});
	});

	it('should accept user input in the handle field', async () => {
		const user = userEvent.setup();
		render(LoginPage);
		
		const input = screen.getByLabelText(/bluesky handle/i) as HTMLInputElement;
		await user.type(input, 'alice.bsky.social');
		
		expect(input.value).toBe('alice.bsky.social');
	});

	it('should show loading state when submitting', async () => {
		const user = userEvent.setup();
		
		// Mock fetch to not resolve immediately
		global.fetch = vi.fn(() => new Promise(() => {}));
		
		render(LoginPage);
		
		const input = screen.getByLabelText(/bluesky handle/i);
		await user.type(input, 'alice.bsky.social');
		
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		await user.click(loginButton);
		
		await waitFor(() => {
			expect(screen.getByText(/connecting/i)).toBeInTheDocument();
		});
	});

	it('should add .bsky.social suffix if not included', async () => {
		const user = userEvent.setup();
		
		global.fetch = vi.fn(() => 
			Promise.resolve({
				ok: true,
				url: 'https://bsky.app/authorize',
				json: () => Promise.resolve({})
			} as Response)
		);
		
		render(LoginPage);
		
		const input = screen.getByLabelText(/bluesky handle/i);
		await user.type(input, 'alice');
		
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		await user.click(loginButton);
		
		await waitFor(() => {
			expect(global.fetch).toHaveBeenCalledWith(
				'/api/auth/login',
				expect.objectContaining({
					method: 'POST',
					body: JSON.stringify({ handle: 'alice.bsky.social' })
				})
			);
		});
	});

	it('should display error message when login fails', async () => {
		const user = userEvent.setup();
		
		global.fetch = vi.fn(() => 
			Promise.resolve({
				ok: false,
				json: () => Promise.resolve({ message: 'Invalid handle format' })
			} as Response)
		);
		
		render(LoginPage);
		
		const input = screen.getByLabelText(/bluesky handle/i);
		await user.type(input, 'invalid@handle');
		
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		await user.click(loginButton);
		
		await waitFor(() => {
			expect(screen.getByText(/invalid handle format/i)).toBeInTheDocument();
		});
	});

	it('should clear error message when user starts typing', async () => {
		const user = userEvent.setup();
		render(LoginPage);
		
		// Trigger error by submitting empty form
		const loginButton = screen.getByRole('button', { name: /sign in with bluesky/i });
		await user.click(loginButton);
		
		await waitFor(() => {
			expect(screen.getByText(/please enter your bluesky handle/i)).toBeInTheDocument();
		});
		
		// Type in input
		const input = screen.getByLabelText(/bluesky handle/i);
		await user.type(input, 'a');
		
		// Error should be cleared
		await waitFor(() => {
			expect(screen.queryByText(/please enter your bluesky handle/i)).not.toBeInTheDocument();
		});
	});
});

