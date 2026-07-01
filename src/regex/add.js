/**
 * @file regex/add.js
 * @fileoverview Utility functions for adding or modifying text patterns.
 * 
 * @module regex.add
 */

import * as patterns from './patterns'
import * as R from 'ramda'

/**
 * Inserts a blank line before every INI section header that is
 * immediately followed by at least one `key=value` line.
 * Useful as a separator so that adjacent sections can be matched individually.
 *
 * @param {string} txt - The INI text to modify.
 * @returns {string} The text with a blank line inserted before each populated section header.
 *
 * @example
 * cmpEnterInHead('[Section1]\nkey=val\n[Section2]\nkey=val')
 * // returns '\n[Section1]\nkey=val\n\n[Section2]\nkey=val'
 */
const cmpEnterInHead = R.replace(patterns.iniFile.iniFileWithKeyInHeader, '\n[')

export {
  cmpEnterInHead
};
