/**
 * @file regex/index.js
 * @fileoverview Main entry point for regex utilities.
 * Re-exports all regex-related modules for easier access.
 * 
 * @module regex
 */

import * as patterns from './patterns.js';
import * as make from './make.js';
import * as match from './match.js';
import * as cls from './cls.js';
import * as add from './add.js';

// Define regex patterns used by other modules
const stripComments = patterns.js.comments;
const argumentNames = patterns.js.argNamesFromFn;

export {
  patterns,
  make,
  match,
  cls,
  add,
  stripComments,
  argumentNames
};

export default {
  ...patterns
};