import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import {
  checkAndCreateFile,
  deleteIfEmpty,
  existsAndIsFile,
  filterFilesByExt,
  isFile,
  readFile,
  writeFile,
  withSuffix,
  withSuffixCheckAndCreate,
  createFolder,
  existsAndIsDirectory,
  isDirectory,
  listDirEntries,
  getFiles,
  getFilesExcluding,
  getFilteredFiles,
  getFilteredFilesExcluding,
  listFiles,
  resolveFilePath,
  resolveFilePaths,
} from '../src/fs/index.js';

const FIXTURES_DIR = fileURLToPath(new URL('./__tests__', import.meta.url));
const SCRATCH_DIR = fileURLToPath(new URL('./__fs_scratch__', import.meta.url));

beforeAll(() => {
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });
});

afterAll(() => {
  fs.rmSync(SCRATCH_DIR, { recursive: true, force: true });
});

describe('files.js', () => {
  it('checkAndCreateFile creates a file if missing, reports Exist otherwise', () => {
    const target = path.join(SCRATCH_DIR, 'created.txt');
    const first = checkAndCreateFile(target);
    expect(first.status).toBe('Created');
    expect(fs.existsSync(target)).toBe(true);

    const second = checkAndCreateFile(target);
    expect(second.status).toBe('Exist');
  });

  it('deleteIfEmpty removes empty files, leaves non-empty ones', () => {
    const empty = path.join(SCRATCH_DIR, 'empty.txt');
    const notEmpty = path.join(SCRATCH_DIR, 'not-empty.txt');
    fs.writeFileSync(empty, '');
    fs.writeFileSync(notEmpty, 'content');

    expect(deleteIfEmpty(empty)).toBe(true);
    expect(fs.existsSync(empty)).toBe(false);

    expect(deleteIfEmpty(notEmpty)).toBe(false);
    expect(fs.existsSync(notEmpty)).toBe(true);
  });

  it('existsAndIsFile / isFile', () => {
    const target = path.join(SCRATCH_DIR, 'is-file.txt');
    fs.writeFileSync(target, 'x');
    expect(existsAndIsFile(target)).toBe(true);
    expect(isFile(target)).toBe(true);
    expect(existsAndIsFile(path.join(SCRATCH_DIR, 'nope.txt'))).toBe(false);
  });

  it('filterFilesByExt filters a list of paths by extension', () => {
    const files = ['a.txt', 'b.jpg', 'c.txt'];
    expect(filterFilesByExt(['.txt'], files)).toEqual(['a.txt', 'c.txt']);
  });

  it('readFile / writeFile round-trip', async () => {
    const target = path.join(SCRATCH_DIR, 'roundtrip.txt');
    await writeFile(target, 'hello world');
    const content = await readFile(target);
    expect(content).toBe('hello world');
  });

  it('withSuffix builds a sibling path with the extension replaced', () => {
    expect(withSuffix('_esp.txt', '/out', 'report.csv')).toBe(path.join('/out', 'report_esp.txt'));
  });

  it('withSuffixCheckAndCreate creates the suffixed sibling file', () => {
    const result = withSuffixCheckAndCreate('_copy.txt', SCRATCH_DIR, 'original.csv');
    expect(result.status).toBe('Created');
    expect(fs.existsSync(path.join(SCRATCH_DIR, 'original_copy.txt'))).toBe(true);
  });
});

describe('directories.js', () => {
  it('isDirectory / existsAndIsDirectory', () => {
    expect(isDirectory(SCRATCH_DIR)).toBe(true);
    expect(existsAndIsDirectory(SCRATCH_DIR)).toBe(true);
    expect(existsAndIsDirectory(path.join(SCRATCH_DIR, 'nope'))).toBe(false);
  });

  it('createFolder creates a directory recursively if missing', async () => {
    const nested = path.join(SCRATCH_DIR, 'a', 'b', 'c');
    await createFolder(nested);
    expect(fs.existsSync(nested)).toBe(true);
  });

  it('resolveFilePath / resolveFilePaths', () => {
    expect(resolveFilePath(SCRATCH_DIR, 'x.txt')).toBe(path.resolve(SCRATCH_DIR, 'x.txt'));
    expect(resolveFilePaths(SCRATCH_DIR, ['x.txt', 'y.txt'])).toEqual([
      path.resolve(SCRATCH_DIR, 'x.txt'),
      path.resolve(SCRATCH_DIR, 'y.txt'),
    ]);
    expect(() => resolveFilePaths(SCRATCH_DIR, 'not-an-array')).toThrow(TypeError);
  });

  it('listDirEntries returns every entry, files and directories alike', () => {
    const entries = listDirEntries(FIXTURES_DIR);
    expect(entries.some((e) => e.endsWith('file1.txt'))).toBe(true);
    expect(entries.some((e) => e.endsWith('README.md'))).toBe(true);
  });

  it('getFiles returns only files, not directories', () => {
    const files = getFiles(FIXTURES_DIR);
    expect(files.some((f) => f.endsWith('file1.txt'))).toBe(true);
    expect(files.every((f) => fs.statSync(f).isFile())).toBe(true);
  });

  it('getFiles throws for a nonexistent directory', () => {
    expect(() => getFiles(path.join(FIXTURES_DIR, 'nope'))).toThrow(/does not exist/);
  });

  it('getFilesExcluding omits the given base names', () => {
    const result = getFilesExcluding(FIXTURES_DIR, ['file1.txt', 'ignore.me']);
    expect(result.some((f) => f.endsWith('file1.txt'))).toBe(false);
    expect(result.some((f) => f.endsWith('ignore.me'))).toBe(false);
    expect(result.some((f) => f.endsWith('file2.txt'))).toBe(true);
  });

  it('getFilteredFiles returns only files with the given extensions', () => {
    const result = getFilteredFiles(['.txt', '.md'], FIXTURES_DIR);
    expect(result.every((f) => ['.txt', '.md'].includes(path.extname(f)))).toBe(true);
    expect(result.some((f) => f.endsWith('README.md'))).toBe(true);
    expect(result.some((f) => f.endsWith('ignore.me'))).toBe(false);
  });

  it('getFilteredFilesExcluding combines both filters', () => {
    const result = getFilteredFilesExcluding(
      FIXTURES_DIR,
      ['.txt', '.md'],
      ['file2.txt', 'README.md']
    );
    expect(result.some((f) => f.endsWith('file2.txt'))).toBe(false);
    expect(result.some((f) => f.endsWith('README.md'))).toBe(false);
    expect(result.some((f) => f.endsWith('file1.txt'))).toBe(true);
  });

  it('listFiles returns file names (not full paths)', async () => {
    const names = await listFiles(FIXTURES_DIR);
    expect(names).toContain('file1.txt');
    expect(names.every((n) => typeof n === 'string' && !n.includes(path.sep))).toBe(true);
  });
});
