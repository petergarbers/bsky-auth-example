# Bluesky Login

A SvelteKit application for authenticating with Bluesky using OAuth 2.0. Built with TypeScript and comprehensive testing setup following Test-Driven Development (TDD) practices.

## 🔐 OAuth Integration

This app implements Bluesky OAuth authentication using the AT Protocol. For the complete implementation plan, see:

**[📋 OAuth Integration Plan](./OAUTH_INTEGRATION_PLAN.md)**

The plan includes:

- Phase-by-phase implementation guide
- Environment setup instructions
- Server-side route specifications
- Security checklist
- Testing requirements

## 🚀 Tech Stack

- **[SvelteKit](https://kit.svelte.dev/)** - Full-stack framework for building web applications
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Vitest](https://vitest.dev/)** - Fast unit testing framework
- **[Testing Library](https://testing-library.com/)** - Component testing utilities
- **[Vite](https://vitejs.dev/)** - Next generation build tool

## 📋 Prerequisites

- Node.js 24.4.1 (managed via [asdf](https://asdf-vm.com/))
- npm (comes with Node.js)

## 🛠️ Setup

### 1. Install Dependencies

```sh
npm install
```

### 2. Environment Configuration

Copy the example environment file and configure your OAuth settings:

```sh
cp .env.example .env
```

Edit `.env` and configure the following variables:

| Variable | Description | Default (Development) |
|----------|-------------|----------------------|
| `PUBLIC_APP_URL` | Public URL of your application (must be HTTPS in production) | `http://localhost:5173` |
| `OAUTH_CLIENT_ID` | OAuth client ID (URL to your client metadata) | `http://localhost:5173/client-metadata.json` |
| `OAUTH_REDIRECT_URI` | OAuth callback redirect URI | `http://localhost:5173/oauth/callback` |
| `SESSION_SECRET` | Secure random string for session management | ⚠️ **Change in production** |
| `ENCRYPTION_KEY` | Encryption key for OAuth state storage | ⚠️ **Change in production** |

**⚠️ Security Note**: The `SESSION_SECRET` and `ENCRYPTION_KEY` values in `.env.example` are placeholders. You **must** generate secure random strings for production use.

To generate secure secrets, you can use:

```sh
# Generate a secure random string
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Start Development Server

```sh
# Start development server
npm run dev

# Or start and open in browser
npm run dev -- --open
```

## 🧪 Testing

This project follows **Test-Driven Development (TDD)** principles. Tests are written using Vitest and Testing Library.

### Running Tests

```sh
# Run all tests once
make test

# Run tests in watch mode (recommended for TDD)
make test-watch

# Run tests with UI interface
make test-ui

# Run tests with coverage report
make test-coverage
```

### TDD Workflow

1. **RED**: Write a failing test that describes the desired behavior
2. **GREEN**: Write the minimum code necessary to make the test pass
3. **REFACTOR**: Clean up the code while keeping tests passing

See [`.cursor/rules/testing-standards.md`](./.cursor/rules/testing-standards.md) for detailed testing guidelines.

## 📁 Project Structure

```text
bluesky-login/
├── .cursor/rules/          # Coding standards and conventions
├── src/
│   ├── lib/               # Shared code and components
│   │   ├── components/    # Reusable Svelte components
│   │   ├── stores/        # Svelte stores for state management
│   │   ├── utils/         # Utility functions
│   │   ├── types/         # TypeScript type definitions
│   │   └── api/           # API client functions
│   ├── routes/            # SvelteKit routes (file-based routing)
│   ├── test/              # Test setup and utilities
│   └── app.html           # HTML template
├── static/                # Static assets
├── Makefile               # Build and test commands
└── package.json           # Dependencies and scripts
```

See [`.cursor/rules/project-structure.md`](./.cursor/rules/project-structure.md) for detailed structure guidelines.

## 📖 Coding Standards

This project follows strict coding standards and conventions documented in the `.cursor/rules/` directory:

- **[General Standards](./.cursor/rules/general-standards.md)** - Core principles, TDD, naming conventions
- **[TypeScript Standards](./.cursor/rules/typescript-standards.md)** - Type safety, interfaces, generics
- **[Svelte Standards](./.cursor/rules/svelte-standards.md)** - Component structure, reactivity, routing
- **[Testing Standards](./.cursor/rules/testing-standards.md)** - TDD practices, test patterns, mocking
- **[Project Structure](./.cursor/rules/project-structure.md)** - File organization, import conventions

## 🔧 Available Commands

### Development

```sh
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run check        # Run type checking
```

### Testing

```sh
make test            # Run all tests
make test-watch      # Run tests in watch mode
make test-ui         # Run tests with UI
make test-coverage   # Run tests with coverage
```

### Type Checking

```sh
npm run check        # Type check once
npm run check:watch  # Type check in watch mode
```

## 🎯 Development Workflow

1. **Start with a test**: Write a failing test that describes what you want to build
2. **Make it pass**: Implement the minimum code to make the test pass
3. **Refactor**: Clean up your code while keeping tests green
4. **Commit**: Make atomic commits with clear messages
5. **Repeat**: Move on to the next feature

### Example TDD Cycle

```typescript
// 1. RED: Write a failing test
it('should validate email format', () => {
  expect(validateEmail('invalid')).toBe(false);
  expect(validateEmail('valid@example.com')).toBe(true);
});

// 2. GREEN: Implement minimum code
export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// 3. REFACTOR: Clean up if needed
// (In this case, the implementation is already clean)
```

## 🤝 Contributing

1. Follow the TDD workflow
2. Adhere to coding standards in `.cursor/rules/`
3. Ensure all tests pass before committing
4. Write meaningful commit messages
5. Keep pull requests focused and atomic

## 📚 Resources

- [SvelteKit Documentation](https://kit.svelte.dev/docs)
- [Vitest Documentation](https://vitest.dev/)
- [Testing Library - Svelte](https://testing-library.com/docs/svelte-testing-library/intro/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 📝 License

This project is private and proprietary.
