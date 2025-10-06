<script lang="ts">
  function handleLogin(): void {
    // OAuth flow will be implemented here
    console.log("Login button clicked - OAuth flow to be implemented");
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
      Connect your Bluesky account to continue. You'll be redirected to Bluesky
      to authorize this application.
    </p>

    <button class="login-button" onclick={handleLogin} type="button">
      Sign In with Bluesky
    </button>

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
  }

  .login-button:hover {
    background: #0d6ecd;
    box-shadow:
      0 4px 6px -1px rgba(0, 0, 0, 0.1),
      0 2px 4px -1px rgba(0, 0, 0, 0.06);
    transform: translateY(-1px);
  }

  .login-button:active {
    transform: translateY(0);
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  }

  .login-button:focus {
    outline: 2px solid #1185fe;
    outline-offset: 2px;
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
