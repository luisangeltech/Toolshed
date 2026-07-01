/**
 * @file types/index.js
 * @fileoverview Small type-checking helpers for primitive values.
 * Currently provides numeric parity checks; more type predicates can be added here.
 *
 * @module types
 */

/**
 * Check if a number is odd.
 * @param {number} val - The value to check.
 * @returns {boolean} - True if the value is an odd number, false otherwise.
 */
const isOdd = (val) => (Number.isInteger(val) ? val % 2 !== 0 : false);

export {
    isOdd
};