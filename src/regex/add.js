/**
 * @file regex/add.js
 * @fileoverview Utility functions for adding or modifying text patterns.
 * 
 * @module regex.add
 */

import * as patterns from './patterns'
import * as R from 'ramda'

/**
 * Adds a newline character at the beginning of the text.
 * @param {string} txt - The text to modify.
 * @returns {string} The modified text with a newline at the beginning.
 */
const cmpEnterInHead = R.replace(patterns.iniFile.iniFileWithKeyInHeader, '\n[')

export {
  cmpEnterInHead
};
