/**
 * @file math/index.ts
 * @fileoverview Small numeric predicates and helpers.
 *
 * @module math
 */

/**
 * Check if a number is odd.
 * @param val - The value to check.
 * @returns True if the value is an odd number, false otherwise.
 */
const isOdd = (val: unknown): boolean => (Number.isInteger(val) ? (val as number) % 2 !== 0 : false);

/**
 * Check if a number is even.
 * @param val - The value to check.
 * @returns True if the value is an even number, false otherwise.
 */
const isEven = (val: unknown): boolean => (Number.isInteger(val) ? (val as number) % 2 === 0 : false);

export { isOdd, isEven };
