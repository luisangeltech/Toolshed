/**
 * @fileoverview Main entry point for the Toolshed library.
 * Re-exports all utility modules: arrays, encoding, files, folders, function,
 * objects, strings, and types.
 *
 * Note: the former `regex` module (INI/SQL/RDP parsing utilities) has been
 * extracted into its own package, `@craken420/ini-toolkit`
 * (see packages/ini-toolkit), since it is a domain-specific parser rather
 * than a general-purpose utility and doesn't belong in this library's scope.
 *
 * Use this file to access the entire library from a single import.
 */

import * as arrays from './src/arrays/index.js';
import * as encoding from './src/encoding/index.js';
import * as files from './src/files/index.js';
import * as folders from './src/folders/index.js';
import * as func from './src/function/index.js';
import * as objects from './src/objects/index.js';
import * as strings from './src/strings/index.js';
import * as types from './src/types/index.js';

export const Toolshed = {
  arrays,
  encoding,
  files,
  folders,
  function: func,
  objects,
  strings,
  types
};