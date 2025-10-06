.PHONY: test test-watch test-ui test-coverage dev build check

# Run all tests once
test:
	npm run test

# Run tests in watch mode (useful during development)
test-watch:
	npm run test:watch

# Run tests with UI interface
test-ui:
	npm run test:ui

# Run tests with coverage report
test-coverage:
	npm run test:coverage

# Start development server
dev:
	npm run dev

# Build for production
build:
	npm run build

# Type check
check:
	npm run check

