/**
 * @fileoverview Main entry point for the Toolshed library.
 * Re-exports all utility domains: array, object, string, fp, validation, math, fs, encoding.
 *
 * Note: the former `regex` module (INI/SQL/RDP parsing utilities) has been
 * extracted into its own package, `@craken420/ini-toolkit`
 * (see packages/ini-toolkit), since it is a domain-specific parser rather
 * than a general-purpose utility and doesn't belong in this library's scope.
 *
 * Use this file to access the entire library from a single import, or import
 * a single domain directly via its subpath (e.g. `toolshed/array`) for better
 * tree-shaking.
 */

import * as array from './src/array/index.js';
import * as object from './src/object/index.js';
import * as string from './src/string/index.js';
import * as fp from './src/fp/index.js';
import * as validation from './src/validation/index.js';
import * as math from './src/math/index.js';
import * as fs from './src/fs/index.js';
import * as encoding from './src/encoding/index.js';

export const Toolshed = {
  array,
  object,
  string,
  fp,
  validation,
  math,
  fs,
  encoding,
};
