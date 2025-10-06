# Testing Standards (TDD with Vitest)

## Test-Driven Development Workflow

### The Red-Green-Refactor Cycle
1. **RED**: Write a failing test that describes the desired behavior.
2. **GREEN**: Write the minimum code necessary to make the test pass.
3. **REFACTOR**: Clean up the code while keeping tests passing.

### TDD Principles
- **Write tests first**: Always write the test before the implementation.
- **Small steps**: Take tiny, incremental steps. Each test should verify one small behavior.
- **One test at a time**: Focus on one failing test before moving to the next.
- **Tests drive design**: Let tests guide your API and architecture decisions.
- **Test behavior, not implementation**: Tests should verify what happens, not how it happens.

## Test Organization

### File Structure
- **Co-locate tests**: Place test files next to the code they test.
- **Naming convention**: Use `.test.ts` or `.spec.ts` suffix.
  ```
  src/
    lib/
      utils/
        validation.ts
        validation.test.ts
      components/
        LoginForm.svelte
        LoginForm.test.ts
  ```

### Test Anatomy
```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('Feature or Component Name', () => {
  // Setup that runs before each test
  beforeEach(() => {
    // Arrange common setup
  });

  // Cleanup after each test
  afterEach(() => {
    // Clean up
  });

  it('should do something specific', () => {
    // Arrange: Set up test data and conditions
    const input = 'test data';

    // Act: Execute the behavior being tested
    const result = functionUnderTest(input);

    // Assert: Verify the expected outcome
    expect(result).toBe('expected value');
  });
});
```

## Testing Patterns

### 1. Unit Tests
- **Test pure functions**: Functions without side effects are easiest to test.
- **Test edge cases**: Empty arrays, null values, boundary conditions.
- **Test error conditions**: Verify error handling and validation.

```typescript
// validation.test.ts
import { describe, it, expect } from 'vitest';
import { validateEmail } from './validation';

describe('validateEmail', () => {
  it('should return true for valid email', () => {
    expect(validateEmail('user@example.com')).toBe(true);
  });

  it('should return false for invalid email', () => {
    expect(validateEmail('invalid-email')).toBe(false);
  });

  it('should return false for empty string', () => {
    expect(validateEmail('')).toBe(false);
  });

  it('should return false for email without domain', () => {
    expect(validateEmail('user@')).toBe(false);
  });
});
```

### 2. Component Tests
- **Test user interactions**: What users see and do.
- **Test props and events**: Input and output behavior.
- **Avoid testing implementation details**: Don't test internal state or methods.

```typescript
// LoginForm.test.ts
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import LoginForm from './LoginForm.svelte';

describe('LoginForm', () => {
  it('should render email and password inputs', () => {
    render(LoginForm);
    
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it('should call onSubmit when form is submitted with valid data', async () => {
    const handleSubmit = vi.fn();
    render(LoginForm, { onSubmit: handleSubmit });

    await fireEvent.input(screen.getByLabelText(/email/i), {
      target: { value: 'user@example.com' }
    });
    await fireEvent.input(screen.getByLabelText(/password/i), {
      target: { value: 'password123' }
    });
    await fireEvent.submit(screen.getByRole('button', { name: /login/i }));

    expect(handleSubmit).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'password123'
    });
  });

  it('should display error message when email is invalid', async () => {
    render(LoginForm);

    await fireEvent.input(screen.getByLabelText(/email/i), {
      target: { value: 'invalid-email' }
    });
    await fireEvent.submit(screen.getByRole('button', { name: /login/i }));

    expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
  });
});
```

### 3. Integration Tests
- **Test feature workflows**: End-to-end user journeys through multiple components.
- **Test API interactions**: Mock API calls appropriately.
- **Test state management**: Verify stores and context work correctly.

```typescript
// auth-flow.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import { user } from '$lib/stores/auth';
import AuthPage from './+page.svelte';

describe('Authentication Flow', () => {
  beforeEach(() => {
    user.set(null);
    vi.resetAllMocks();
  });

  it('should complete login flow and redirect to dashboard', async () => {
    const mockFetch = vi.fn(() => 
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ user: { id: '1', name: 'John' } })
      })
    );
    global.fetch = mockFetch;

    render(AuthPage);

    // Fill in login form
    await fireEvent.input(screen.getByLabelText(/email/i), {
      target: { value: 'user@example.com' }
    });
    await fireEvent.input(screen.getByLabelText(/password/i), {
      target: { value: 'password123' }
    });

    // Submit form
    await fireEvent.click(screen.getByRole('button', { name: /login/i }));

    // Verify API was called
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/login', expect.any(Object));
    });

    // Verify user is set in store
    let currentUser;
    user.subscribe(value => { currentUser = value; })();
    expect(currentUser).toEqual({ id: '1', name: 'John' });
  });
});
```

## Best Practices

### 1. Naming Tests
- **Use "should" or "when/then" format**: Clearly describe expected behavior.
- **Be specific**: Test names should clearly indicate what's being tested.
  ```typescript
  // Good
  it('should display error message when email is invalid', () => {});
  it('should disable submit button when form is submitting', () => {});
  
  // Bad
  it('validates email', () => {});
  it('button test', () => {});
  ```

### 2. AAA Pattern (Arrange-Act-Assert)
- **Arrange**: Set up test data and conditions.
- **Act**: Execute the behavior being tested.
- **Assert**: Verify the expected outcome.
- Keep these sections visually distinct (with blank lines).

### 3. Mocking
- **Mock external dependencies**: APIs, databases, third-party services.
- **Don't mock what you're testing**: Only mock dependencies, not the code under test.
- **Reset mocks between tests**: Use `vi.resetAllMocks()` in `beforeEach`.

```typescript
import { vi } from 'vitest';

// Mock a module
vi.mock('$lib/api', () => ({
  fetchUser: vi.fn(() => Promise.resolve({ id: '1', name: 'John' }))
}));

// Mock a function
const mockCallback = vi.fn();

// Verify mock was called
expect(mockCallback).toHaveBeenCalledWith('expected-arg');
expect(mockCallback).toHaveBeenCalledTimes(1);
```

### 4. Async Testing
- **Use async/await**: More readable than promise chains.
- **Use `waitFor`**: For testing async UI updates.
- **Don't use arbitrary timeouts**: Use Testing Library's waiting utilities.

```typescript
import { waitFor } from '@testing-library/svelte';

it('should display loaded data', async () => {
  render(Component);

  await waitFor(() => {
    expect(screen.getByText(/data loaded/i)).toBeInTheDocument();
  });
});
```

### 5. Test Coverage
- **Aim for high coverage**: Strive for >80% coverage, but prioritize meaningful tests.
- **Focus on critical paths**: Ensure core functionality is well-tested.
- **Don't obsess over 100%**: Some code (like type definitions) doesn't need tests.
- **Run coverage reports**: Use `make test-coverage` to see coverage.

### 6. Test Data
- **Use meaningful test data**: Make tests easy to understand.
- **Create test helpers**: Extract common test data into factory functions.
  ```typescript
  // test/factories.ts
  export function createMockUser(overrides = {}) {
    return {
      id: '1',
      name: 'Test User',
      email: 'test@example.com',
      ...overrides
    };
  }
  ```

### 7. Don't Test Framework Code
- **Don't test Svelte itself**: Trust that Svelte works correctly.
- **Don't test TypeScript**: Trust that TypeScript type checking works.
- **Test your business logic**: Focus on your application's unique behavior.

## Running Tests

### Commands
```bash
# Run all tests once
make test

# Run tests in watch mode (TDD mode)
make test-watch

# Run tests with UI interface
make test-ui

# Run tests with coverage report
make test-coverage

# Run specific test file
npm run test -- src/lib/utils/validation.test.ts
```

### CI/CD
- **Tests must pass before merging**: Set up pre-commit hooks.
- **Run tests in CI**: Ensure tests run on every push.
- **Block merges on test failures**: Don't allow broken code into main.

## Common Testing Patterns

### Testing Forms
```typescript
it('should validate form fields on blur', async () => {
  render(Form);
  
  const emailInput = screen.getByLabelText(/email/i);
  await fireEvent.blur(emailInput);
  
  expect(screen.getByText(/email is required/i)).toBeInTheDocument();
});
```

### Testing Loading States
```typescript
it('should show loading spinner while fetching data', async () => {
  render(Component);
  
  expect(screen.getByRole('status')).toBeInTheDocument();
  
  await waitFor(() => {
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
```

### Testing Error States
```typescript
it('should display error message when API fails', async () => {
  vi.mocked(fetch).mockRejectedValueOnce(new Error('API Error'));
  
  render(Component);
  
  await waitFor(() => {
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
  });
});
```

## Remember
- **Tests are documentation**: They show how code should be used.
- **Fast tests, fast feedback**: Keep tests fast to maintain quick feedback loops.
- **Refactor tests too**: Keep test code clean and maintainable.
- **When in doubt, test it**: More tests = more confidence.

