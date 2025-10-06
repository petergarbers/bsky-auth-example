# Cursor Rules

This directory contains coding standards and conventions for this SvelteKit project.

## Files

1. **[general-standards.md](./general-standards.md)** - Core principles, TDD workflow, naming conventions, and general best practices.

2. **[typescript-standards.md](./typescript-standards.md)** - TypeScript-specific guidelines including type safety, naming, generics, and more.

3. **[svelte-standards.md](./svelte-standards.md)** - Svelte and SvelteKit conventions for components, reactivity, routing, and project structure.

4. **[testing-standards.md](./testing-standards.md)** - Comprehensive TDD practices, testing patterns, and Vitest usage.

5. **[project-structure.md](./project-structure.md)** - File organization, directory structure, and import conventions.

## Quick Reference

### Running Tests
```bash
make test              # Run all tests once
make test-watch        # Run tests in watch mode (TDD)
make test-ui           # Run tests with UI
make test-coverage     # Run tests with coverage report
```

### TDD Workflow
1. **RED**: Write a failing test
2. **GREEN**: Write minimum code to pass
3. **REFACTOR**: Clean up while keeping tests green

### Key Principles
- Write tests before implementation
- Keep tests simple and focused
- Test behavior, not implementation
- Use descriptive test names
- Follow the AAA pattern (Arrange, Act, Assert)

## Contributing
When adding new standards or modifying existing ones, ensure they:
- Are clear and actionable
- Include examples
- Align with project goals
- Are enforced through tooling when possible

