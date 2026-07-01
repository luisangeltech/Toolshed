/**
 * @file folders/index.js
 * @fileoverview Directory and folder utilities.
 * Includes functions to create, delete, traverse, and validate folder structures.
 *
 * @module folders
 */
import fs from 'fs';
import path from 'path';
import * as R from 'ramda';

/**
 * Checks if the given path is a directory.
 * @param {string} directoryPath - The path to check.
 * @returns {boolean} True if the path is a directory, false otherwise.
 */
const isDirectory = (directoryPath) => fs.statSync(directoryPath).isDirectory();

/**
 * Checks if the path exists and is a directory.
 * @param {string} directoryPath - The path to check.
 * @returns {boolean} True if the path exists and is a directory, false otherwise.
 */
const existsAndIsDirectory = path => {
  return fs.existsSync(path) && fs.statSync(path).isDirectory();
};

/**
 * Creates a directory if it does not exist.
 * @param {string} dirPath - The path to the directory.
 * @returns {Promise<void>} A promise that resolves when the directory exists.
 */
const createFolder = async (dirPath) => {
  if (!existsAndIsDirectory(dirPath)) {
    await fs.promises.mkdir(dirPath, { recursive: true });
  }
};

/**
 * Resolves full paths for multiple files within a directory.
 * @param {string} directory - The base directory.
 * @param {string[]} files - Array of file names.
 * @returns {string[]} Array of resolved file paths.
 */
const resolveFilePaths = R.curry((directory, files) => {
  if (!Array.isArray(files)) {
    throw new TypeError('Expected an array of file names');
  }
  return R.map((file) => resolveFilePath(directory, file), files);
});

/**
 * Retrieves all files (not directories) within a directory.
 * @param {string} directory - The directory to scan.
 * @returns {string[]} Array of file paths.
 */
const getFiles = (directory) => {
  if (!fs.existsSync(directory)) {
    throw new Error(`Directory does not exist: ${directory}`);
  }

  const files = fs.readdirSync(directory); // Sin el || []

  if (!Array.isArray(files)) {
    throw new Error(`Expected fs.readdirSync to return an array, got: ${typeof files}`);
  }

  const filePaths = resolveFilePaths(directory, files);
  return R.filter((filePath) => fs.statSync(filePath).isFile(), filePaths);
};


/**
 * Retrieves all files within a directory, excluding files whose base name
 * (e.g. 'secreto.txt') matches an entry in namesToOmit.
 * @param {string} directory - The directory to scan.
 * @param {string[]} namesToOmit - Array of file names (not full paths) to exclude.
 * @returns {string[]} Array of resolved file paths whose base name is not in namesToOmit.
 */
const getFilesExcluding = R.curry((directory, namesToOmit) => {
  const files = getFiles(directory);
  return R.reject((filePath) => namesToOmit.includes(path.basename(filePath)), files);
});

/**
 * Retrieves files with specified extensions within a directory.
 * @param {string[]} extensions - Array of file extensions to filter by.
 * @param {string} directory - The directory to scan.
 * @returns {string[]} Array of file paths matching the extensions.
 */
const getFilteredFiles = R.curry((extensions, directory) => {
  const files = getFiles(directory);
  return R.filter((file) => extensions.includes(path.extname(file)), files);
});

/**
 * Retrieves files with specified extensions within a directory, excluding files
 * whose base name matches an entry in namesToOmit.
 * @param {string} directory - The directory to scan.
 * @param {string[]} extensions - Array of file extensions to filter by.
 * @param {string[]} namesToOmit - Array of file names (not full paths) to exclude.
 * @returns {string[]} Array of resolved file paths matching the extensions and not in the namesToOmit list.
 */
const getFilteredFilesExcluding = R.curry((directory, extensions, namesToOmit) => {
  const files = getFilteredFiles(extensions, directory);
  return R.reject((filePath) => namesToOmit.includes(path.basename(filePath)), files);
});

/**
 * Lists the files (not directories) within a directory.
 * @param {string} dirPath - The path to the directory.
 * @returns {Promise<string[]>} A promise that resolves with an array of file names.
 */
const listFiles = async(dirPath) => {
  const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  return entries
    .filter(dirent => dirent.isFile())
    .map(dirent => dirent.name);
}

/**
 * Resolves the full path for a given directory and file name.
 * @param {string} directory - The base directory.
 * @param {string} fileName - The name of the file.
 * @returns {string} The resolved file path.
 */
const resolveFilePath = R.curry((directory, fileName) => path.resolve(directory, fileName));

export {
  createFolder,
  existsAndIsDirectory,
  getFiles,
  getFilesExcluding,
  getFilteredFiles,
  getFilteredFilesExcluding,
  isDirectory,
  listFiles,
  resolveFilePath,
  resolveFilePaths
};