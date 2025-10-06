<script lang="ts">
	import type { UserSession } from '$lib/types/auth';

	export let user: UserSession;
	export let variant: 'compact' | 'full' = 'full';
</script>

{#if variant === 'compact'}
	<!-- Compact variant for headers/navigation -->
	<div class="user-profile-compact">
		{#if user.avatar}
			<img 
				src={user.avatar} 
				alt="{user.handle}'s avatar" 
				class="avatar-small"
			/>
		{:else}
			<div class="avatar-small-placeholder">
				<svg viewBox="0 0 24 24" fill="currentColor">
					<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
				</svg>
			</div>
		{/if}
		<div class="user-info-compact">
			<span class="display-name">{user.displayName || user.handle}</span>
			<span class="handle">@{user.handle}</span>
		</div>
	</div>
{:else}
	<!-- Full variant for profile pages -->
	<div class="user-profile-full">
		{#if user.avatar}
			<img 
				src={user.avatar} 
				alt="{user.handle}'s avatar" 
				class="avatar-large"
			/>
		{:else}
			<div class="avatar-large-placeholder">
				<svg viewBox="0 0 24 24" fill="currentColor">
					<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
				</svg>
			</div>
		{/if}
		<div class="user-info-full">
			<h2 class="display-name-large">{user.displayName || user.handle}</h2>
			<p class="handle-large">@{user.handle}</p>
			<p class="did">{user.did}</p>
		</div>
	</div>
{/if}

<style>
	/* Compact variant styles */
	.user-profile-compact {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.avatar-small {
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		object-fit: cover;
		border: 2px solid #1185fe;
	}

	.avatar-small-placeholder {
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		color: white;
	}

	.avatar-small-placeholder svg {
		width: 1.5rem;
		height: 1.5rem;
	}

	.user-info-compact {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		min-width: 0;
	}

	.user-info-compact .display-name {
		font-weight: 600;
		color: #1f2937;
		font-size: 0.875rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.user-info-compact .handle {
		font-size: 0.75rem;
		color: #6b7280;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Full variant styles */
	.user-profile-full {
		display: flex;
		gap: 1.5rem;
		align-items: flex-start;
	}

	.avatar-large {
		width: 5rem;
		height: 5rem;
		border-radius: 50%;
		object-fit: cover;
		border: 3px solid #1185fe;
		flex-shrink: 0;
	}

	.avatar-large-placeholder {
		width: 5rem;
		height: 5rem;
		border-radius: 50%;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		color: white;
		flex-shrink: 0;
	}

	.avatar-large-placeholder svg {
		width: 3rem;
		height: 3rem;
	}

	.user-info-full {
		flex: 1;
		min-width: 0;
	}

	.display-name-large {
		font-size: 1.5rem;
		font-weight: 700;
		color: #1f2937;
		margin: 0 0 0.5rem 0;
	}

	.handle-large {
		font-size: 1rem;
		color: #6b7280;
		margin: 0 0 0.5rem 0;
	}

	.did {
		font-size: 0.75rem;
		color: #9ca3af;
		font-family: monospace;
		margin: 0;
		word-break: break-all;
	}

	@media (max-width: 640px) {
		.user-profile-full {
			flex-direction: column;
			align-items: center;
			text-align: center;
		}

		.display-name-large {
			font-size: 1.25rem;
		}
	}
</style>

