import { describe, it, expect } from 'vitest';
import { isOdd, isEven } from '../src/math/index.js';

describe('isOdd', () => {
  it('returns true for odd integers', () => {
    expect(isOdd(3)).toBe(true);
    expect(isOdd(-5)).toBe(true);
  });

  it('returns false for even integers', () => {
    expect(isOdd(4)).toBe(false);
  });

  it('returns false for non-integers', () => {
    expect(isOdd(3.5)).toBe(false);
    expect(isOdd(NaN)).toBe(false);
  });
});

describe('isEven', () => {
  it('returns true for even integers', () => {
    expect(isEven(4)).toBe(true);
    expect(isEven(0)).toBe(true);
  });

  it('returns false for odd integers', () => {
    expect(isEven(3)).toBe(false);
  });

  it('returns false for non-integers', () => {
    expect(isEven(2.5)).toBe(false);
  });
});
