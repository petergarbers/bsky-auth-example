import { describe, it, expect } from 'vitest';
import { add } from './example';

describe('add', () => {
	it('should add two positive numbers', () => {
		// Arrange
		const a = 2;
		const b = 3;

		// Act
		const result = add(a, b);

		// Assert
		expect(result).toBe(5);
	});

	it('should handle negative numbers', () => {
		expect(add(-1, -2)).toBe(-3);
	});

	it('should handle zero', () => {
		expect(add(0, 5)).toBe(5);
		expect(add(5, 0)).toBe(5);
	});
});

