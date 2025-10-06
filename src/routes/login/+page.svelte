<script lang="ts">
  let handle = "";
  let isLoading = false;
  let errorMessage = "";

  async function handleLogin(event: Event): Promise<void> {
    event.preventDefault();

    // Reset error state
    errorMessage = "";

    // Validate handle
    const trimmedHandle = handle.trim();
    if (!trimmedHandle) {
      errorMessage = "Please enter your Bluesky handle";
      return;
    }

    // Add .bsky.social suffix if not included
    let fullHandle = trimmedHandle;
    if (!fullHandle.includes(".")) {
      fullHandle = `${fullHandle}.bsky.social`;
    }

    isLoading = true;

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ handle: fullHandle }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to initiate login");
      }

      // If successful, the server will redirect via the response
      // We need to follow the redirect
      window.location.href = response.url;
    } catch (err) {
      console.error("Login error:", err);
      errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to initiate login. Please try again.";
      isLoading = false;
    }
  }

  function handleInputChange(): void {
    // Clear error when user starts typing
    if (errorMessage) {
      errorMessage = "";
    }
  }
</script>

<svelte:head>
  <title>Sign In - Bluesky Login</title>
</svelte:head>

<div class="login-container">
  <div class="login-card">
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

    <h1>Sign In with Bluesky</h1>

    <p class="description">
      Enter your Bluesky handle to sign in. You'll be redirected to Bluesky to
      authorize this application.
    </p>

    <form on:submit={handleLogin}>
      <div class="input-group">
        <label for="handle">Bluesky Handle</label>
        <input
          id="handle"
          type="text"
          bind:value={handle}
          on:input={handleInputChange}
          placeholder="alice.bsky.social"
          disabled={isLoading}
          autocomplete="username"
          autocorrect="off"
          autocapitalize="off"
          spellcheck="false"
        />
        <span class="input-hint"
          >Enter your handle (with or without .bsky.social)</span
        >
      </div>

      {#if errorMessage}
        <div class="error-message" role="alert">
          <svg class="error-icon" viewBox="0 0 20 20" fill="currentColor">
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clip-rule="evenodd"
            />
          </svg>
          {errorMessage}
        </div>
      {/if}

      <button class="login-button" type="submit" disabled={isLoading}>
        {#if isLoading}
          <span class="loading-spinner"></span>
          <span>Connecting...</span>
        {:else}
          Sign In with Bluesky
        {/if}
      </button>
    </form>

    <p class="help-text">
      Don't have a Bluesky account?
      <a href="https://bsky.app" target="_blank" rel="noopener noreferrer">
        Create one here
      </a>
    </p>
  </div>
</div>

<style>
  .login-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  .login-card {
    background: white;
    border-radius: 1rem;
    padding: 3rem 2rem;
    max-width: 28rem;
    width: 100%;
    box-shadow:
      0 20px 25px -5px rgba(0, 0, 0, 0.1),
      0 10px 10px -5px rgba(0, 0, 0, 0.04);
    text-align: center;
  }

  .logo-container {
    display: flex;
    justify-content: center;
    margin-bottom: 2rem;
  }

  .logo {
    width: 4rem;
    height: 4rem;
    color: #1185fe;
  }

  h1 {
    font-size: 1.875rem;
    font-weight: 700;
    color: #1f2937;
    margin: 0 0 1rem 0;
  }

  .description {
    color: #6b7280;
    font-size: 1rem;
    line-height: 1.5;
    margin: 0 0 2rem 0;
  }

  form {
    width: 100%;
  }

  .input-group {
    margin-bottom: 1.5rem;
    text-align: left;
  }

  label {
    display: block;
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: #374151;
  }

  input[type="text"] {
    width: 100%;
    padding: 0.75rem 1rem;
    font-size: 1rem;
    border: 1px solid #d1d5db;
    border-radius: 0.5rem;
    transition: all 0.2s;
    box-sizing: border-box;
  }

  input[type="text"]:focus {
    outline: none;
    border-color: #1185fe;
    box-shadow: 0 0 0 3px rgba(17, 133, 254, 0.1);
  }

  input[type="text"]:disabled {
    background-color: #f3f4f6;
    cursor: not-allowed;
  }

  .input-hint {
    display: block;
    margin-top: 0.5rem;
    font-size: 0.75rem;
    color: #6b7280;
  }

  .error-message {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    margin-bottom: 1rem;
    background-color: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 0.5rem;
    color: #dc2626;
    font-size: 0.875rem;
    text-align: left;
  }

  .error-icon {
    width: 1.25rem;
    height: 1.25rem;
    flex-shrink: 0;
  }

  .login-button {
    width: 100%;
    background: #1185fe;
    color: white;
    font-size: 1rem;
    font-weight: 600;
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }

  .login-button:hover:not(:disabled) {
    background: #0d6ecd;
    box-shadow:
      0 4px 6px -1px rgba(0, 0, 0, 0.1),
      0 2px 4px -1px rgba(0, 0, 0, 0.06);
    transform: translateY(-1px);
  }

  .login-button:active:not(:disabled) {
    transform: translateY(0);
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  }

  .login-button:focus {
    outline: 2px solid #1185fe;
    outline-offset: 2px;
  }

  .login-button:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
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

  .help-text {
    margin-top: 1.5rem;
    color: #6b7280;
    font-size: 0.875rem;
  }

  .help-text a {
    color: #1185fe;
    text-decoration: none;
    font-weight: 500;
  }

  .help-text a:hover {
    text-decoration: underline;
  }

  @media (max-width: 640px) {
    .login-card {
      padding: 2rem 1.5rem;
    }

    h1 {
      font-size: 1.5rem;
    }

    .logo {
      width: 3rem;
      height: 3rem;
    }
  }
</style>
