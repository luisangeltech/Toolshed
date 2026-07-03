/**
 * @file fs/index.js
 * @fileoverview Barrel export for the filesystem domain: individual files (files.js)
 * and directories (directories.js). Merges the former `files/` + `folders/` modules,
 * which had real duplicated logic (two different "list filtered files" functions).
 *
 * @module fs
 */

export * from './files.js';
export * from './directories.js';
