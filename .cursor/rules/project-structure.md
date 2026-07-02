# Project Structure

## Overview
This document outlines the file and directory organization for this SvelteKit project.

## Directory Structure

```
bluesky-login/
├── .cursor/                    # Cursor editor configuration
│   └── rules/                  # Coding standards and conventions
├── src/
│   ├── lib/                    # Shared code and components
│   │   ├── components/         # Reusable Svelte components
│   │   ├── stores/            # Svelte stores for state management
│   │   ├── utils/             # Utility functions and helpers
│   │   ├── types/             # Shared TypeScript type definitions
│   │   ├── api/               # API client functions
│   │   ├── assets/            # Images, fonts, etc.
│   │   └── index.ts           # Public exports from $lib
│   ├── routes/                 # SvelteKit routes (file-based routing)
│   │   ├── +page.svelte       # Homepage
│   │   ├── +page.ts           # Homepage load function
│   │   ├── +layout.svelte     # Root layout
│   │   ├── api/               # API endpoints (+server.ts files)
│   │   └── [feature]/         # Feature-specific routes
│   ├── test/                   # Test setup and utilities
│   │   ├── setup.ts           # Vitest setup file
│   │   └── factories.ts       # Test data factories
│   ├── app.html               # HTML template
│   └── app.d.ts               # TypeScript declarations
├── static/                     # Static assets (served as-is)
│   ├── robots.txt
│   └── favicon.ico
├── .tool-versions              # mise version management
├── Makefile                    # Build and test commands
├── package.json                # Dependencies and scripts
├── svelte.config.js            # SvelteKit configuration
├── tsconfig.json               # TypeScript configuration
└── vite.config.ts              # Vite and Vitest configuration
```

## `src/lib` Organization

The `$lib` directory contains all shared code. Organize by type:

### Components (`$lib/components/`)
- **Atomic Design Pattern**: Organize components by complexity.
  ```
  components/
    atoms/          # Basic building blocks (Button, Input, Icon)
    molecules/      # Simple combinations (SearchBar, FormField)
    organisms/      # Complex components (LoginForm, UserProfile)
    layouts/        # Layout components (PageLayout, Sidebar)
  ```
- **Alternative**: Organize by feature if atomic design doesn't fit.
  ```
  components/
    auth/           # Auth-related components
    user/           # User-related components
    common/         # Shared/common components
  ```

### Stores (`$lib/stores/`)
- One store per file.
- Name files after the store: `auth.ts`, `theme.ts`, `user.ts`
- Export stores and related helpers.

```typescript
// $lib/stores/auth.ts
import { writable, derived } from 'svelte/store';

export const user = writable<User | null>(null);
export const isAuthenticated = derived(user, $user => $user !== null);

export function login(credentials: Credentials) {
  // Login logic
}

export function logout() {
  user.set(null);
}
```

### Utils (`$lib/utils/`)
- Pure utility functions.
- Group related functions in files: `validation.ts`, `formatting.ts`, `dates.ts`
- Each utility should have accompanying tests.

### Types (`$lib/types/`)
- Shared TypeScript interfaces and types.
- Group by domain: `auth.ts`, `user.ts`, `api.ts`

```typescript
// $lib/types/user.ts
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface UserProfile extends User {
  bio: string;
  joinedAt: Date;
}
```

### API (`$lib/api/`)
- API client functions.
- Group by resource: `auth.ts`, `users.ts`, `posts.ts`

```typescript
// $lib/api/auth.ts
export async function login(email: string, password: string) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  return response.json();
}
```

## Routes Organization

### File-Based Routing
SvelteKit uses file-based routing. Each folder in `src/routes` becomes a route.

```
routes/
  +page.svelte                  # /
  +layout.svelte                # Root layout
  about/
    +page.svelte                # /about
  auth/
    login/
      +page.svelte              # /auth/login
    register/
      +page.svelte              # /auth/register
  user/
    [id]/
      +page.svelte              # /user/[id]
      +page.ts                  # Load function
  api/
    auth/
      login/
        +server.ts              # POST /api/auth/login
```

### Route Files
- `+page.svelte`: The page component.
- `+page.ts`: Page load function (runs on client and server).
- `+page.server.ts`: Server-only load function.
- `+layout.svelte`: Layout wrapping child routes.
- `+layout.ts`: Layout load function.
- `+layout.server.ts`: Server-only layout load function.
- `+server.ts`: API endpoint.
- `+error.svelte`: Error page for this route and children.

### Route Conventions
- **Group related routes**: Keep auth routes together, user routes together, etc.
- **Use layouts for shared UI**: Extract common navigation, headers, footers to layouts.
- **Co-locate route-specific components**: Components only used in one route can live in that route's folder.
  ```
  auth/
    login/
      +page.svelte
      LoginForm.svelte          # Only used in login page
      LoginForm.test.ts
  ```

## Test Files
- **Co-locate tests**: Place `.test.ts` files next to the code they test.
- **Shared test utilities**: Put in `src/test/`
- **Test factories**: Create mock data generators in `src/test/factories.ts`

## Static Assets
- **Static files**: Go in `static/` directory (served at root).
- **Imported assets**: Go in `src/lib/assets/` (processed by Vite).

## Configuration Files

### Root Level
- `svelte.config.js`: SvelteKit configuration.
- `vite.config.ts`: Vite and Vitest configuration.
- `tsconfig.json`: TypeScript configuration.
- `package.json`: Dependencies and scripts.
- `Makefile`: Development and testing commands.
- `.tool-versions`: Node.js version for mise.

## Import Aliases

### `$lib`
Always use the `$lib` alias for imports from `src/lib`:
```typescript
// Good
import { Button } from '$lib/components/atoms/Button.svelte';
import { validateEmail } from '$lib/utils/validation';

// Bad
import { Button } from '../../lib/components/atoms/Button.svelte';
```

### `$app`
SvelteKit provides built-in aliases:
- `$app/environment`: Environment variables and flags.
- `$app/navigation`: Navigation utilities (`goto`, etc.).
- `$app/stores`: SvelteKit stores (`page`, `navigating`, etc.).
- `$app/paths`: Base path utilities.

## Naming Conventions

### Files
- **Components**: `PascalCase.svelte` (e.g., `LoginForm.svelte`)
- **Routes**: `+page.svelte`, `+layout.svelte`, `+server.ts`
- **Utilities**: `kebab-case.ts` (e.g., `validation.ts`, `date-formatting.ts`)
- **Tests**: Match the file being tested with `.test.ts` suffix

### Directories
- **kebab-case**: All directory names should be lowercase with hyphens.
- **Singular names**: Use singular form (e.g., `component/` not `components/` unless it makes more sense).

## Best Practices

1. **Keep files small**: If a file is over 300 lines, consider splitting it.
2. **One component per file**: Don't define multiple components in one file.
3. **Group by feature, not by type**: When appropriate, organize by feature rather than technical concerns.
4. **Use index files**: Create `index.ts` files to simplify imports.
   ```typescript
   // $lib/components/atoms/index.ts
   export { default as Button } from './Button.svelte';
   export { default as Input } from './Input.svelte';
   
   // Usage
   import { Button, Input } from '$lib/components/atoms';
   ```
5. **Separate concerns**: Keep business logic separate from UI components.
6. **Co-locate related files**: Keep tests, styles, and components that belong together close.

