/**
 * @file math/index.js
 * @fileoverview Small numeric predicates and helpers.
 *
 * @module math
 */

/**
 * Check if a number is odd.
 * @param {number} val - The value to check.
 * @returns {boolean} - True if the value is an odd number, false otherwise.
 */
const isOdd = (val) => (Number.isInteger(val) ? val % 2 !== 0 : false);

/**
 * Check if a number is even.
 * @param {number} val - The value to check.
 * @returns {boolean} - True if the value is an even number, false otherwise.
 */
const isEven = (val) => (Number.isInteger(val) ? val % 2 === 0 : false);

export {
    isOdd,
    isEven
};
