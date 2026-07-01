/**
 * @file arrays/index.js
 * @fileoverview Utility functions for working with arrays.
 * Includes tools for comparing, filtering, finding differences, and analyzing array contents.
 *
 * @module arrays
 */

/**
 * Splits an array into chunks of a given size.
 * @param {Array} array - The array to split.
 * @param {number} size - The maximum size of each chunk.
 * @returns {Array[]} An array of chunks (sub-arrays).
 */
const chunk = (array, size) => {
  if (size <= 0) {
    throw new Error('Size must be a positive number.');
  }
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Returns the symmetric difference between two arrays: values present in
 * only one of the two inputs.
 * Example: symmetricDifference(['a', 'b'], ['a', 'b', 'c']) => ['c']
 *
 * @param {Array} arr1
 * @param {Array} arr2
 * @returns {Array}
 */
const symmetricDifference = (arr1, arr2) => {
    const seen = {};
    const result = [];

    for (const item of arr1) {
      seen[item] = true;
    }

    for (const item of arr2) {
      if (seen[item]) {
        delete seen[item];
      } else {
        seen[item] = true;
      }
    }

    for (const key in seen) {
      result.push(key);
    }

    return result;
}

/**
 * Checks whether an object contains at least one array among its direct
 * (own, enumerable) property values.
 *
 * @param {Object} objEntry - The object to inspect.
 * @returns {boolean}
 */
const hasArray = objEntry => Object.values(objEntry).some(Array.isArray);

/**
 * Remove all falsy values from an array.
 * @param {Array} arr - The input array to filter.
 * @returns {Array} - New array with falsy values removed.
 */
const removeAllFalsy = (arr) => arr.filter(Boolean);

/**
 * Returns a new array containing only the unique values from the input array.
 * @param {Array} array - The array to filter for unique values.
 * @returns {Array} A new array with duplicates removed.
 */
const unique = (array) => Array.from(new Set(array));

export {
  chunk,
  symmetricDifference,
  hasArray,
  removeAllFalsy,
  unique,
};
