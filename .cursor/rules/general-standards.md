# General Coding Standards

## Overview
This is a SvelteKit project using TypeScript and Vitest for testing. We follow Test-Driven Development (TDD) principles.

## Core Principles

### 1. Test-Driven Development (TDD)
- **Red-Green-Refactor Cycle**: Always write failing tests first, then implement the minimum code to pass, then refactor.
- **Write tests before implementation**: Every feature starts with a test.
- **One test at a time**: Focus on one behavior per test cycle.
- **Test behavior, not implementation**: Tests should verify what the code does, not how it does it.

### 2. Code Quality
- **Single Responsibility**: Each function, component, or module should do one thing well.
- **DRY (Don't Repeat Yourself)**: Extract common logic into reusable utilities or components.
- **KISS (Keep It Simple, Stupid)**: Prefer simple, readable solutions over clever ones.
- **YAGNI (You Aren't Gonna Need It)**: Don't add functionality until it's needed.

### 3. Naming Conventions
- **Be descriptive**: Names should clearly indicate purpose and behavior.
- **Avoid abbreviations**: Use `getUserById` not `getUsrById`.
- **Boolean prefixes**: Use `is`, `has`, `should`, `can` for boolean variables/functions.
  - Examples: `isLoading`, `hasPermission`, `shouldRender`, `canEdit`
- **Event handlers**: Prefix with `handle` or use `on` prefix.
  - Examples: `handleClick`, `handleSubmit`, `onClick`, `onFormSubmit`

### 4. Comments and Documentation
- **Write self-documenting code**: Code should be readable without comments.
- **Use comments for WHY, not WHAT**: Explain reasoning and context, not obvious operations.
- **JSDoc for public APIs**: Document all exported functions, components, and types.
- **Update comments**: Comments that lie are worse than no comments.

### 5. Error Handling
- **Fail fast**: Validate inputs early and throw errors for invalid states.
- **Specific error types**: Create custom error classes when appropriate.
- **User-friendly messages**: Error messages should be actionable and clear.
- **Log appropriately**: Use appropriate log levels (error, warn, info, debug).

## File Organization
- Keep files small and focused (< 300 lines typically).
- Group related files in feature-based directories.
- Co-locate tests with the code they test.
- Use index files to simplify imports.

## Git Workflow
- **Commit messages**: Use conventional commits format (feat:, fix:, test:, refactor:, docs:, etc.).
- **Atomic commits**: Each commit should represent one logical change.
- **Test before commit**: All tests must pass before committing.

## Performance Considerations
- **Premature optimization is evil**: Optimize only when needed and measured.
- **Profile before optimizing**: Use profiling tools to identify actual bottlenecks.
- **Bundle size awareness**: Be mindful of dependencies and their impact on bundle size.

