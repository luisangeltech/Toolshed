/**
 * @file string/case.js
 * @fileoverview String case/format conversion utilities.
 *
 * @module string/case
 */

/**
 * Splits a string into "words" at spaces, underscores, hyphens, camelCase
 * boundaries, and letter/digit boundaries.
 *
 * @example
 * 'hello_world'        → ['hello', 'world']
 * 'XMLHttpRequest'     → ['XML', 'Http', 'Request']
 * 'get-User-By-ID'     → ['get', 'User', 'By', 'ID']
 * 'user123Name'        → ['user', '123', 'Name']
 * '123Name_value'      → ['123', 'Name', 'value']
 */
const wordSplit = /[ _-]+|(?<=[a-z])(?=[A-Z])|(?<=[A-Za-z])(?=\d)|(?<=\d)(?=[A-Za-z])/;

/**
 * Converts a string to camelCase.
 * @param {string} str - The string to convert.
 * @returns {string} The camelCased string.
 */
const camelCase = (str) => {
  return str
    .split(wordSplit)
    .filter(Boolean)
    .map((word, index) =>
      index === 0
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join('');
}

/**
 * Capitalizes the first character of a string.
 * @param {string} str - The string to capitalize.
 * @returns {string} A new string with the first letter capitalized.
 */
const capitalize = (str) => {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string');
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Converts a string to kebab-case (lowercase words separated by hyphens).
 * @param {string} str - The string to convert.
 * @returns {string} The kebab-cased string.
 */
const kebabCase = (str) => {
  return str
    .split(wordSplit)
    .filter(Boolean)
    .map(word => word.toLowerCase())
    .join('-');
}

export {
  camelCase,
  capitalize,
  kebabCase
};
