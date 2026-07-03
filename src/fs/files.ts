/**
 * @file fs/files.ts
 * @fileoverview File-level utilities: reading, writing, validating, and processing
 * individual files on disk.
 *
 * @module fs/files
 */
import * as fs from 'fs';
import * as path from 'path';
import * as R from 'ramda';

/** Result shape returned by {@link checkAndCreateFile} / {@link withSuffixCheckAndCreate}. */
interface FileCheckResult {
  file: string;
  status: 'Created' | 'Exist';
}

/**
 * Creates an empty file if it does not exist.
 * @param file - File path.
 * @returns
 */
const checkAndCreateFile = (file: string): FileCheckResult => {
  if (fs.existsSync(file)) {
    return { file, status: 'Exist' };
  } else {
    fs.writeFileSync(file, '', 'latin1');
    return { file, status: 'Created' };
  }
};

/**
 * Deletes file if it is empty.
 * @param file - Path to the file.
 * @returns True if deleted, false if not.
 */
const deleteIfEmpty = (file: string): boolean => {
  if (!fs.readFileSync(file).toString()) {
    console.log('Delete:', path.basename(file));
    fs.unlinkSync(file);
    return true;
  }
  return false;
};

/**
 * Checks if a file exists and is a file.
 * @param file - Path to check.
 * @returns
 */
const existsAndIsFile = R.curry((file: string): boolean => {
  return fs.existsSync(file) && isFile(file);
});

/**
 * Filters a list of file paths by extension.
 * @param extensions - Array of extensions (e.g., ['.txt']).
 * @param files - Array of file paths.
 * @returns
 */
const filterFilesByExt = R.curry((extensions: string[], files: string[]): string[] =>
  files.filter((x) => extensions.includes(path.extname(x)))
);

/**
 * Checks if a path points to a file.
 * @param file - Path to check.
 * @returns
 */
const isFile = (file: string): boolean => fs.statSync(file).isFile();

/**
 * Reads the contents of a text file asynchronously.
 * @param filePath - The path to the file.
 * @returns A promise that resolves with the file contents.
 */
const readFile = async (filePath: string): Promise<string> =>
  fs.promises.readFile(filePath, 'utf-8');

/**
 * Writes text to a file asynchronously, creating or overwriting it.
 * @param filePath - The path to the file.
 * @param data - The text to write.
 * @returns A promise that resolves when writing is complete.
 */
const writeFile = async (filePath: string, data: string): Promise<void> => {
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
 * @param suffix - Replacement for the original extension (e.g. '_esp.txt').
 * @param dir - Base directory.
 * @param file - Original file path.
 * @returns
 */
const withSuffix = R.curry((suffix: string, dir: string, file: string): string =>
  path.join(dir, path.basename(file).replace(/\.[^.]+$/, suffix))
);

/**
 * Checks if the suffixed sibling file (see `withSuffix`) exists in `dir`, or creates it.
 * @param suffix - Replacement for the original extension.
 * @param dir - Directory.
 * @param file - Original file.
 * @returns
 */
const withSuffixCheckAndCreate = R.curry(
  (suffix: string, dir: string, file: string): FileCheckResult =>
    checkAndCreateFile(withSuffix(suffix, dir, file))
);

export {
  checkAndCreateFile,
  deleteIfEmpty,
  existsAndIsFile,
  filterFilesByExt,
  isFile,
  readFile,
  withSuffix,
  withSuffixCheckAndCreate,
  writeFile,
};
