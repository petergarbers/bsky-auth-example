<script lang="ts">
	import { onMount } from 'svelte';
	import { logout } from '$lib/stores/auth';
	import UserProfile from '$lib/components/UserProfile.svelte';
	import type { PageData } from './$types';

	export let data: PageData;

	let isLoggingOut = false;

	async function handleLogout(): Promise<void> {
		isLoggingOut = true;
		await logout();
		// logout() handles the redirect
	}

	onMount(() => {
		console.log('Dashboard mounted for user:', data.user.handle);
	});
</script>

<svelte:head>
	<title>Dashboard - Bluesky Login</title>
</svelte:head>

<div class="dashboard-container">
	<header class="dashboard-header">
		<div class="header-content">
			<h1>Dashboard</h1>
			<button 
				class="logout-button" 
				on:click={handleLogout}
				disabled={isLoggingOut}
			>
				{#if isLoggingOut}
					<span class="loading-spinner"></span>
					Logging out...
				{:else}
					Log Out
				{/if}
			</button>
		</div>
	</header>

	<main class="dashboard-main">
		<div class="welcome-section">
			<div class="welcome-card">
				<div class="user-info">
					<UserProfile user={data.user} variant="full" />
				</div>

				<div class="session-info">
					<h3>Session Information</h3>
					<dl>
						<dt>Authenticated:</dt>
						<dd>
							<span class="status-badge status-active">Active</span>
						</dd>
						<dt>Token Expires:</dt>
						<dd>{new Date(data.user.expiresAt).toLocaleString()}</dd>
					</dl>
				</div>
			</div>
		</div>

		<div class="info-section">
			<div class="info-card">
				<h3>🎉 Successfully Connected!</h3>
				<p>
					You've successfully authenticated with your Bluesky account using OAuth 2.0.
					This implementation includes:
				</p>
				<ul>
					<li><strong>PKCE</strong> - Proof Key for Code Exchange for enhanced security</li>
					<li><strong>PAR</strong> - Pushed Authorization Requests</li>
					<li><strong>DPoP</strong> - Demonstrating Proof of Possession for token binding</li>
					<li><strong>Session Management</strong> - Secure server-side session storage</li>
				</ul>
			</div>

			<div class="info-card">
				<h3>🔐 Your Data is Secure</h3>
				<p>
					Your access tokens are stored securely in server-side sessions with httpOnly cookies.
					The tokens are never exposed to client-side JavaScript, protecting against XSS attacks.
				</p>
			</div>
		</div>
	</main>
</div>

<style>
	.dashboard-container {
		min-height: 100vh;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	}

	.dashboard-header {
		background: rgba(255, 255, 255, 0.95);
		backdrop-filter: blur(10px);
		box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
	}

	.header-content {
		max-width: 80rem;
		margin: 0 auto;
		padding: 1.5rem 2rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.dashboard-header h1 {
		font-size: 1.5rem;
		font-weight: 700;
		color: #1f2937;
		margin: 0;
	}

	.logout-button {
		background: #ef4444;
		color: white;
		font-size: 0.875rem;
		font-weight: 600;
		padding: 0.5rem 1.5rem;
		border: none;
		border-radius: 0.5rem;
		cursor: pointer;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.logout-button:hover:not(:disabled) {
		background: #dc2626;
		transform: translateY(-1px);
		box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
	}

	.logout-button:disabled {
		background: #9ca3af;
		cursor: not-allowed;
		transform: none;
	}

	.dashboard-main {
		max-width: 80rem;
		margin: 0 auto;
		padding: 2rem;
	}

	.welcome-section {
		margin-bottom: 2rem;
	}

	.welcome-card {
		background: white;
		border-radius: 1rem;
		padding: 2rem;
		box-shadow:
			0 20px 25px -5px rgba(0, 0, 0, 0.1),
			0 10px 10px -5px rgba(0, 0, 0, 0.04);
	}

	.user-info {
		margin-bottom: 2rem;
		padding-bottom: 2rem;
		border-bottom: 1px solid #e5e7eb;
	}

	.session-info h3 {
		font-size: 1.125rem;
		font-weight: 600;
		color: #1f2937;
		margin: 0 0 1rem 0;
	}

	.session-info dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.75rem;
		margin: 0;
	}

	.session-info dt {
		font-weight: 600;
		color: #4b5563;
	}

	.session-info dd {
		margin: 0;
		color: #6b7280;
	}

	.status-badge {
		display: inline-block;
		padding: 0.25rem 0.75rem;
		border-radius: 9999px;
		font-size: 0.75rem;
		font-weight: 600;
	}

	.status-active {
		background: #d1fae5;
		color: #065f46;
	}

	.info-section {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		gap: 1.5rem;
	}

	.info-card {
		background: white;
		border-radius: 1rem;
		padding: 1.5rem;
		box-shadow:
			0 10px 15px -3px rgba(0, 0, 0, 0.1),
			0 4px 6px -2px rgba(0, 0, 0, 0.05);
	}

	.info-card h3 {
		font-size: 1.25rem;
		font-weight: 600;
		color: #1f2937;
		margin: 0 0 1rem 0;
	}

	.info-card p {
		color: #4b5563;
		line-height: 1.6;
		margin: 0 0 1rem 0;
	}

	.info-card ul {
		margin: 0;
		padding-left: 1.5rem;
		color: #4b5563;
	}

	.info-card li {
		margin-bottom: 0.5rem;
		line-height: 1.5;
	}

	.loading-spinner {
		display: inline-block;
		width: 1rem;
		height: 1rem;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-radius: 50%;
		border-top-color: white;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 768px) {
		.header-content {
			padding: 1rem;
		}

		.dashboard-header h1 {
			font-size: 1.25rem;
		}

		.dashboard-main {
			padding: 1rem;
		}

		.user-info {
			flex-direction: column;
			text-align: center;
			align-items: center;
		}

		.session-info dl {
			grid-template-columns: 1fr;
			gap: 0.5rem;
		}

		.session-info dt {
			font-weight: 700;
		}

		.info-section {
			grid-template-columns: 1fr;
		}
	}
</style>

