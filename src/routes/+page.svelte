<script lang="ts">
	import type { PageData } from './$types';

	export let data: PageData;
</script>

<svelte:head>
	<title>Bluesky Login App</title>
</svelte:head>

<div class="home-container">
	<div class="home-content">
		<div class="logo-container">
			<svg
				class="logo"
				viewBox="0 0 600 530"
				aria-label="Bluesky Logo"
				role="img"
			>
				<title>Bluesky</title>
				<path
					fill="currentColor"
					d="M135.72 44.03c66.496 49.921 138.02 151.14 164.28 205.46 26.262-54.316 97.782-155.54 164.28-205.46 47.98-36.021 125.72-63.892 125.72 24.795 0 17.712-10.155 148.79-16.111 170.07-20.703 73.984-96.144 92.854-163.25 81.433 117.3 19.964 147.14 86.092 82.697 152.22-122.39 125.59-175.91-31.511-189.63-71.766-2.514-7.3797-3.6904-10.832-3.7077-7.8964-0.0174-2.9357-1.1937 0.51669-3.7077 7.8964-13.714 40.255-67.233 197.36-189.63 71.766-64.444-66.128-34.605-132.26 82.697-152.22-67.108 11.421-142.55-7.4491-163.25-81.433-5.9562-21.282-16.111-152.36-16.111-170.07 0-88.687 77.742-60.816 125.72-24.795z"
				/>
			</svg>
		</div>

		<h1>Bluesky OAuth Login</h1>
		
		<p class="subtitle">
			A demonstration of secure Bluesky authentication using the AT Protocol OAuth implementation.
		</p>

		{#if data.user}
			<!-- User is authenticated -->
			<div class="auth-status authenticated">
				<div class="status-icon">✓</div>
				<div class="status-text">
					<strong>Signed in as @{data.user.handle}</strong>
					<span>You're authenticated and ready to go!</span>
				</div>
			</div>

			<div class="action-buttons">
				<a href="/dashboard" class="button button-primary">
					Go to Dashboard
				</a>
				<form method="POST" action="/api/auth/logout">
					<button type="submit" class="button button-secondary">
						Log Out
					</button>
				</form>
			</div>
		{:else}
			<!-- User is not authenticated -->
			<div class="auth-status not-authenticated">
				<div class="status-icon">🔐</div>
				<div class="status-text">
					<strong>Not signed in</strong>
					<span>Sign in with your Bluesky account to continue</span>
				</div>
			</div>

			<div class="action-buttons">
				<a href="/login" class="button button-primary">
					Sign In with Bluesky
				</a>
			</div>
		{/if}

		<div class="features">
			<h2>Features</h2>
			<div class="feature-grid">
				<div class="feature-card">
					<div class="feature-icon">🔒</div>
					<h3>Secure Authentication</h3>
					<p>Implements OAuth 2.0 with PKCE for enhanced security</p>
				</div>
				<div class="feature-card">
					<div class="feature-icon">🚀</div>
					<h3>AT Protocol</h3>
					<p>Built on Bluesky's decentralized AT Protocol</p>
				</div>
				<div class="feature-card">
					<div class="feature-icon">🛡️</div>
					<h3>DPoP Protection</h3>
					<p>Token binding prevents unauthorized access</p>
				</div>
				<div class="feature-card">
					<div class="feature-icon">⚡</div>
					<h3>Modern Stack</h3>
					<p>Built with SvelteKit for optimal performance</p>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.home-container {
		min-height: 100vh;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem 1rem;
	}

	.home-content {
		max-width: 56rem;
		width: 100%;
		background: white;
		border-radius: 1.5rem;
		padding: 3rem 2rem;
		box-shadow:
			0 20px 25px -5px rgba(0, 0, 0, 0.1),
			0 10px 10px -5px rgba(0, 0, 0, 0.04);
	}

	.logo-container {
		display: flex;
		justify-content: center;
		margin-bottom: 2rem;
	}

	.logo {
		width: 5rem;
		height: 5rem;
		color: #1185fe;
	}

	h1 {
		text-align: center;
		font-size: 2.5rem;
		font-weight: 700;
		color: #1f2937;
		margin: 0 0 1rem 0;
	}

	.subtitle {
		text-align: center;
		color: #6b7280;
		font-size: 1.125rem;
		line-height: 1.6;
		margin: 0 0 2rem 0;
		max-width: 40rem;
		margin-left: auto;
		margin-right: auto;
	}

	.auth-status {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 1.5rem;
		border-radius: 0.75rem;
		margin-bottom: 2rem;
	}

	.auth-status.authenticated {
		background: #d1fae5;
		border: 1px solid #6ee7b7;
	}

	.auth-status.not-authenticated {
		background: #fef3c7;
		border: 1px solid #fcd34d;
	}

	.status-icon {
		font-size: 2rem;
		flex-shrink: 0;
	}

	.status-text {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.status-text strong {
		color: #1f2937;
		font-size: 1rem;
	}

	.status-text span {
		color: #6b7280;
		font-size: 0.875rem;
	}

	.action-buttons {
		display: flex;
		gap: 1rem;
		justify-content: center;
		margin-bottom: 3rem;
	}

	.action-buttons form {
		margin: 0;
	}

	.button {
		display: inline-block;
		padding: 0.75rem 2rem;
		border-radius: 0.5rem;
		font-weight: 600;
		text-decoration: none;
		transition: all 0.2s;
		border: none;
		cursor: pointer;
		font-size: 1rem;
	}

	.button-primary {
		background: #1185fe;
		color: white;
		box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
	}

	.button-primary:hover {
		background: #0d6ecd;
		transform: translateY(-1px);
		box-shadow:
			0 4px 6px -1px rgba(0, 0, 0, 0.1),
			0 2px 4px -1px rgba(0, 0, 0, 0.06);
	}

	.button-secondary {
		background: white;
		color: #4b5563;
		border: 1px solid #d1d5db;
	}

	.button-secondary:hover {
		background: #f9fafb;
		transform: translateY(-1px);
		box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.1);
	}

	.features {
		margin-top: 3rem;
		padding-top: 3rem;
		border-top: 1px solid #e5e7eb;
	}

	.features h2 {
		text-align: center;
		font-size: 1.875rem;
		font-weight: 700;
		color: #1f2937;
		margin: 0 0 2rem 0;
	}

	.feature-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 1.5rem;
	}

	.feature-card {
		text-align: center;
		padding: 1.5rem 1rem;
	}

	.feature-icon {
		font-size: 2.5rem;
		margin-bottom: 1rem;
	}

	.feature-card h3 {
		font-size: 1.125rem;
		font-weight: 600;
		color: #1f2937;
		margin: 0 0 0.5rem 0;
	}

	.feature-card p {
		color: #6b7280;
		font-size: 0.875rem;
		line-height: 1.5;
		margin: 0;
	}

	@media (max-width: 768px) {
		.home-content {
			padding: 2rem 1.5rem;
		}

		h1 {
			font-size: 1.875rem;
		}

		.logo {
			width: 4rem;
			height: 4rem;
		}

		.action-buttons {
			flex-direction: column;
		}

		.feature-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
