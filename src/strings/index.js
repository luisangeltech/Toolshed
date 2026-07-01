/**
 * @file strings/index.js
 * @fileoverview Text comparison utilities for detecting word-level similarities and differences.
 * Ideal for linguistic analysis, version tracking, or text validation in JavaScript applications.
 *
 * @module strings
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
* Finds word groups of a specific length in `text1` that are not found in `text2`.
*
* @param {string} text1 - The base text to extract patterns from.
* @param {string} text2 - The reference text to search for matches.
* @param {number} length - The number of consecutive words to compare per group.
* @returns {string[]} An array of word fragments from `text1` not found in `text2`.
*/
const findUnmatchedPhrases = (text1, text2, length) => {
  const words1 = text1.trim().split(/\s+/);
  if (words1.length < length) return [];

  const differences = [];

  for (let i = 0; i + length <= words1.length; i++) {
    const fragment = words1.slice(i, i + length).join(' ');
    if (!text2.includes(fragment)) {
      differences.push(fragment);
    }
  }

  return differences;
};

/**
 * Recursively compares two strings at the word level, returning matches and unique segments.
 *
 * @param {string} text1 - The first string to compare.
 * @param {string} text2 - The second string to compare.
 * @returns {{
*   differences1: string[],
*   differences2: string[],
*   coincidences: string[]
* }} An object containing:
* - `differences1`: Words or phrases unique to `text1`.
* - `differences2`: Words or phrases unique to `text2`.
* - `coincidences`: Matching fragments found in both strings.
*/
const compare = (text1, text2) => {

  const findPattern = (words1, text2) => {
    const maxLen = words1.length;

    // Genera patrones desde más largos a más cortos
    for (let len = maxLen; len > 0; len--) {
      for (let start = 0; start <= maxLen - len; start++) {
        const pattern = words1.slice(start, start + len).join(' ');
        const index = text2.indexOf(pattern);

        if (index >= 0) {
          return { pattern, start, len, index };
        }
      }
    }

    return null;
  };

  if (text1.length === 0 || text2.length === 0) {
    return {
      differences1: text1 ? [text1] : [],
      differences2: text2 ? [text2] : [],
      coincidences: []
    };
  }

  const words1 = text1.split(' ');
  const match = findPattern(words1, text2);

  if (!match) {
    return {
      differences1: [text1],
      differences2: [text2],
      coincidences: []
    };
  }

  const { pattern, start, len, index } = match;

  const before1 = words1.slice(0, start).join(' ');
  const after1 = words1.slice(start + len).join(' ');

  const before2 = text2.slice(0, index).trim();
  const after2 = text2.slice(index + pattern.length).trim();

  const diffBefore = compare(before1, before2);
  const diffAfter = compare(after1, after2);

  return {
    differences1: [...diffBefore.differences1, ...diffAfter.differences1],
    differences2: [...diffBefore.differences2, ...diffAfter.differences2],
    coincidences: [...diffBefore.coincidences, pattern, ...diffAfter.coincidences]
  };
};

/**
 * Returns the trailing difference between two strings.
 * Assumes one is a subsequence of the other and extracts the non-matching suffix.
 *
 * @param {string} strA - One of the strings to compare.
 * @param {string} strB - The other string to compare.
 * @returns {string} The non-matching trailing portion of the longer string.
 */
const getTrailingStringDifference = (strA, strB) => {
  /**
   * Extracts the non-matching suffix from the extended string,
   * based on character sequence comparison with the base string.
   *
   * @param {string} base - The shorter or matching base string.
   * @param {string} extended - The longer string to extract from.
   * @returns {string} The suffix of `extended` not present in `base`.
   */
  const extractSuffix = (base, extended) => {
    const baseChars = base.split('');
    const extendedChars = extended.split('');
    let index = 0;

    for (const char of baseChars) {
      if (extendedChars[index] === char) {
        extendedChars.splice(index, 1);
      } else {
        index += 1;
      }
    }

    if (index > 0) {
      extendedChars.splice(index);
    }

    return extendedChars.join('');
  };

  return strA.length < strB.length
    ? extractSuffix(strA, strB)
    : extractSuffix(strB, strA);
};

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
  findUnmatchedPhrases,
  compare,
  getTrailingStringDifference,
  kebabCase
};
