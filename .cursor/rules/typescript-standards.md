# TypeScript Standards

## Type Safety

### 1. Strict Mode
- **Always use strict mode**: This project has TypeScript strict mode enabled.
- **No implicit any**: Always explicitly type your variables and parameters.
- **Avoid `any`**: Use `unknown` if the type is truly unknown, then narrow it down.
- **Use type guards**: Implement proper type narrowing for runtime safety.

### 2. Type Definitions
- **Prefer interfaces for objects**: Use `interface` for object shapes.
  ```typescript
  // Good
  interface User {
    id: string;
    name: string;
    email: string;
  }
  
  // Use type for unions, intersections, and primitives
  type Status = 'pending' | 'success' | 'error';
  ```

- **Use `readonly` when appropriate**: Mark immutable properties as readonly.
  ```typescript
  interface Config {
    readonly apiUrl: string;
    readonly timeout: number;
  }
  ```

- **Prefer type inference**: Let TypeScript infer types when obvious.
  ```typescript
  // Good - type is inferred
  const count = 5;
  
  // Unnecessary
  const count: number = 5;
  ```

### 3. Naming Conventions
- **PascalCase for types and interfaces**: `UserProfile`, `ApiResponse`
- **camelCase for variables and functions**: `getUserById`, `isAuthenticated`
- **UPPER_SNAKE_CASE for constants**: `API_BASE_URL`, `MAX_RETRIES`
- **Prefix interfaces with "I" only if needed**: Generally avoid the "I" prefix unless there's a naming conflict.

### 4. Generics
- **Use descriptive names**: Instead of `T`, use `TUser`, `TResponse`, etc. when it adds clarity.
- **Constrain generics appropriately**: Use `extends` to constrain generic types.
  ```typescript
  function findById<T extends { id: string }>(items: T[], id: string): T | undefined {
    return items.find(item => item.id === id);
  }
  ```

### 5. Functions
- **Type parameters and return values**: Always explicitly type function parameters and return values.
  ```typescript
  // Good
  function calculateTotal(items: Item[]): number {
    return items.reduce((sum, item) => sum + item.price, 0);
  }
  
  // Bad - return type not explicit
  function calculateTotal(items: Item[]) {
    return items.reduce((sum, item) => sum + item.price, 0);
  }
  ```

- **Use arrow functions for callbacks**: Prefer arrow functions for inline callbacks.
- **Async/await over promises chains**: Use async/await for better readability.

### 6. Enums vs Union Types
- **Prefer union types over enums**: Union types are more flexible and tree-shakeable.
  ```typescript
  // Good
  type UserRole = 'admin' | 'user' | 'guest';
  
  // Avoid (unless you need reverse mapping)
  enum UserRole {
    Admin = 'admin',
    User = 'user',
    Guest = 'guest'
  }
  ```

### 7. Null and Undefined
- **Be explicit about nullability**: Use `| null` or `| undefined` when a value might not exist.
- **Use optional chaining**: Use `?.` for safe property access.
- **Use nullish coalescing**: Use `??` instead of `||` for default values.
  ```typescript
  const username = user?.name ?? 'Anonymous';
  ```

### 8. Type Assertions
- **Avoid type assertions**: Use them only when you know better than TypeScript.
- **Prefer type guards**: Create runtime checks instead of asserting types.
  ```typescript
  // Good - type guard
  function isUser(obj: unknown): obj is User {
    return typeof obj === 'object' && obj !== null && 'id' in obj;
  }
  
  // Avoid
  const user = data as User;
  ```

### 9. Imports
- **Use named imports**: Prefer named imports over default imports for better refactoring.
- **Group imports**: Group by external libraries, then internal modules.
  ```typescript
  // External libraries
  import { writable } from 'svelte/store';
  import type { PageLoad } from './$types';
  
  // Internal modules
  import { api } from '$lib/api';
  import type { User } from '$lib/types';
  ```

### 10. Type Files
- **Co-locate types**: Keep type definitions close to where they're used.
- **Shared types in `$lib/types`**: Place widely-used types in the shared types directory.
- **Use `.d.ts` for ambient declarations**: Use declaration files for extending global types or third-party libraries.

