// GENERATED FILE — do not edit directly.
// Source of truth: directories.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
import fs from 'fs';
import path from 'path';
import * as R from 'ramda';
import { filterFilesByExt } from './files.js';
const isDirectory = (directoryPath) => fs.statSync(directoryPath).isDirectory();
const existsAndIsDirectory = (directoryPath) => {
  return fs.existsSync(directoryPath) && fs.statSync(directoryPath).isDirectory();
};
const createFolder = async (dirPath) => {
  if (!existsAndIsDirectory(dirPath)) {
    await fs.promises.mkdir(dirPath, {
      recursive: true,
    });
  }
};
const listDirEntries = (dir) => fs.readdirSync(dir).map((x) => path.resolve(dir, x));
const resolveFilePath = R.curry((directory, fileName) => path.resolve(directory, fileName));
const resolveFilePaths = R.curry((directory, files) => {
  if (!Array.isArray(files)) {
    throw new TypeError('Expected an array of file names');
  }
  return R.map((file) => resolveFilePath(directory, file), files);
});
const getFiles = (directory) => {
  if (!fs.existsSync(directory)) {
    throw new Error(`Directory does not exist: ${directory}`);
  }
  const files = fs.readdirSync(directory);
  if (!Array.isArray(files)) {
    throw new Error(`Expected fs.readdirSync to return an array, got: ${typeof files}`);
  }
  const filePaths = resolveFilePaths(directory, files);
  return R.filter((filePath) => fs.statSync(filePath).isFile(), filePaths);
};
const getFilesExcluding = R.curry((directory, namesToOmit) => {
  const files = getFiles(directory);
  return R.reject((filePath) => namesToOmit.includes(path.basename(filePath)), files);
});
const getFilteredFiles = R.curry((extensions, directory) =>
  filterFilesByExt(extensions, getFiles(directory))
);
const getFilteredFilesExcluding = R.curry((directory, extensions, namesToOmit) => {
  const files = getFilteredFiles(extensions, directory);
  return R.reject((filePath) => namesToOmit.includes(path.basename(filePath)), files);
});
const listFiles = async (dirPath) => {
  const entries = await fs.promises.readdir(dirPath, {
    withFileTypes: true,
  });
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
