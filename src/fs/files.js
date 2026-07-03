/**
 * @file fs/files.js
 * @fileoverview File-level utilities: reading, writing, validating, and processing
 * individual files on disk.
 *
 * @module fs/files
 */
import * as fs from 'fs';
import * as path from 'path';
import * as R from 'ramda';

/**
 * Creates an empty file if it does not exist.
 * @param {string} file - File path.
 * @returns {{file: string, status: 'Created' | 'Exist'}}
 */
const checkAndCreateFile = file => {
  if (fs.existsSync(file)) {
    return { file, status: 'Exist' }
  } else {
    fs.writeFileSync(file, '', 'latin1')
    return { file, status: 'Created' }
  }
}

/**
 * Deletes file if it is empty.
 * @param {string} file - Path to the file.
 * @returns {boolean} - True if deleted, false if not.
 */
const deleteIfEmpty = file => {
  if (!fs.readFileSync(file).toString()) {
    console.log('Delete:', path.basename(file))
    fs.unlinkSync(file)
    return true
  }
  return false
}

/**
 * Checks if a file exists and is a file.
 * @param {string} file - Path to check.
 * @returns {boolean}
 */
const existsAndIsFile = R.curry((file) => {
  return fs.existsSync(file) && isFile(file);
});

/**
 * Filters a list of file paths by extension.
 * @param {string[]} extensions - Array of extensions (e.g., ['.txt']).
 * @param {string[]} files - Array of file paths.
 * @returns {string[]}
 */
const filterFilesByExt = R.curry((extensions, files) =>
  files.filter(x => extensions.includes(path.extname(x)))
)

/**
 * Checks if a path points to a file.
 * @param {string} file - Path to check.
 * @returns {boolean}
 */
const isFile = file => fs.statSync(file).isFile()

/**
 * Reads the contents of a text file asynchronously.
 * @param {string} filePath - The path to the file.
 * @returns {Promise<string>} A promise that resolves with the file contents.
 */
const readFile = async (filePath) => fs.promises.readFile(filePath, 'utf-8');

/**
 * Writes text to a file asynchronously, creating or overwriting it.
 * @param {string} filePath - The path to the file.
 * @param {string} data - The text to write.
 * @returns {Promise<void>} A promise that resolves when writing is complete.
 */
const writeFile = async(filePath, data) => {
  return new Promise((resolve, reject) => {
    fs.writeFile(filePath, data, 'utf-8', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

/**
 * Builds a sibling file path in `dir`, replacing the original extension with `suffix`.
 * Generalizes the common "derive a related output file next to the original" pattern
 * (e.g. `withSuffix('_esp.txt', dir, 'report.csv')` → `dir/report_esp.txt`).
 *
 * @param {string} suffix - Replacement for the original extension (e.g. '_esp.txt').
 * @param {string} dir - Base directory.
 * @param {string} file - Original file path.
 * @returns {string}
 */
const withSuffix = R.curry((suffix, dir, file) =>
  path.join(dir, path.basename(file).replace(/\.[^.]+$/, suffix))
)

/**
 * Checks if the suffixed sibling file (see `withSuffix`) exists in `dir`, or creates it.
 * @param {string} suffix - Replacement for the original extension.
 * @param {string} dir - Directory.
 * @param {string} file - Original file.
 * @returns {{file: string, status: 'Created' | 'Exist'}}
 */
const withSuffixCheckAndCreate = R.curry((suffix, dir, file) =>
  checkAndCreateFile(withSuffix(suffix, dir, file))
)

export {
  checkAndCreateFile,
  deleteIfEmpty,
  existsAndIsFile,
  filterFilesByExt,
  isFile,
  readFile,
  withSuffix,
  withSuffixCheckAndCreate,
  writeFile
};
