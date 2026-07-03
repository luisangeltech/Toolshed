/**
 * @file fs/directories.ts
 * @fileoverview Directory-level utilities: creating, listing, traversing, and
 * validating folder structures.
 *
 * @module fs/directories
 */
import fs from 'fs';
import path from 'path';
import * as R from 'ramda';
import { filterFilesByExt } from './files.js';

/**
 * Checks if the given path is a directory.
 * @param directoryPath - The path to check.
 * @returns True if the path is a directory, false otherwise.
 */
const isDirectory = (directoryPath: string): boolean => fs.statSync(directoryPath).isDirectory();

/**
 * Checks if the path exists and is a directory.
 * @param directoryPath - The path to check.
 * @returns True if the path exists and is a directory, false otherwise.
 */
const existsAndIsDirectory = (directoryPath: string): boolean => {
  return fs.existsSync(directoryPath) && fs.statSync(directoryPath).isDirectory();
};

/**
 * Creates a directory if it does not exist.
 * @param dirPath - The path to the directory.
 * @returns A promise that resolves when the directory exists.
 */
const createFolder = async (dirPath: string): Promise<void> => {
  if (!existsAndIsDirectory(dirPath)) {
    await fs.promises.mkdir(dirPath, { recursive: true });
  }
};

/**
 * Reads a directory and returns the absolute paths of every entry inside —
 * files and sub-directories alike, unfiltered. For files only, use `getFiles`.
 * @param dir - Directory path.
 * @returns
 */
const listDirEntries = (dir: string): string[] =>
  fs.readdirSync(dir).map((x) => path.resolve(dir, x));

/**
 * Resolves the full path for a given directory and file name.
 * @param directory - The base directory.
 * @param fileName - The name of the file.
 * @returns The resolved file path.
 */
const resolveFilePath = R.curry((directory: string, fileName: string): string =>
  path.resolve(directory, fileName)
);

/**
 * Resolves full paths for multiple files within a directory.
 * @param directory - The base directory.
 * @param files - Array of file names.
 * @returns Array of resolved file paths.
 */
const resolveFilePaths = R.curry((directory: string, files: string[]): string[] => {
  if (!Array.isArray(files)) {
    throw new TypeError('Expected an array of file names');
  }
  return R.map((file: string) => resolveFilePath(directory, file), files);
});

/**
 * Retrieves all files (not directories) within a directory.
 * @param directory - The directory to scan.
 * @returns Array of file paths.
 */
const getFiles = (directory: string): string[] => {
  if (!fs.existsSync(directory)) {
    throw new Error(`Directory does not exist: ${directory}`);
  }

  const files = fs.readdirSync(directory);

  if (!Array.isArray(files)) {
    throw new Error(`Expected fs.readdirSync to return an array, got: ${typeof files}`);
  }

  const filePaths = resolveFilePaths(directory, files);
  return R.filter((filePath: string) => fs.statSync(filePath).isFile(), filePaths);
};

/**
 * Retrieves all files within a directory, excluding files whose base name
 * (e.g. 'secreto.txt') matches an entry in namesToOmit.
 * @param directory - The directory to scan.
 * @param namesToOmit - Array of file names (not full paths) to exclude.
 * @returns Array of resolved file paths whose base name is not in namesToOmit.
 */
const getFilesExcluding = R.curry((directory: string, namesToOmit: string[]): string[] => {
  const files = getFiles(directory);
  return R.reject((filePath: string) => namesToOmit.includes(path.basename(filePath)), files);
});

/**
 * Retrieves files with specified extensions within a directory.
 * @param extensions - Array of file extensions to filter by.
 * @param directory - The directory to scan.
 * @returns Array of file paths matching the extensions.
 */
const getFilteredFiles = R.curry((extensions: string[], directory: string): string[] =>
  filterFilesByExt(extensions, getFiles(directory))
);

/**
 * Retrieves files with specified extensions within a directory, excluding files
 * whose base name matches an entry in namesToOmit.
 * @param directory - The directory to scan.
 * @param extensions - Array of file extensions to filter by.
 * @param namesToOmit - Array of file names (not full paths) to exclude.
 * @returns Array of resolved file paths matching the extensions and not in the namesToOmit list.
 */
const getFilteredFilesExcluding = R.curry(
  (directory: string, extensions: string[], namesToOmit: string[]): string[] => {
    const files = getFilteredFiles(extensions, directory);
    return R.reject((filePath: string) => namesToOmit.includes(path.basename(filePath)), files);
  }
);

/**
 * Lists the file names (not directories, not full paths) within a directory.
 * @param dirPath - The path to the directory.
 * @returns A promise that resolves with an array of file names.
 */
const listFiles = async (dirPath: string): Promise<string[]> => {
  const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  return entries.filter((dirent) => dirent.isFile()).map((dirent) => dirent.name);
};

export {
  createFolder,
  existsAndIsDirectory,
  getFiles,
  getFilesExcluding,
  getFilteredFiles,
  getFilteredFilesExcluding,
  isDirectory,
  listDirEntries,
  listFiles,
  resolveFilePath,
  resolveFilePaths,
};
