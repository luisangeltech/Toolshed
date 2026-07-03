# 🧰 FS Utilities

Filesystem utilities, merged from the former `files/` and `folders/` modules — they were really one domain, and had genuine duplication (two different "list filtered files in a directory" functions). Split internally into `files.js` (single-file operations) and `directories.js` (directory operations), with one public barrel (`index.js`).

> ℹ️ **Renamed from the old `files/`/`folders/` modules:**
>
> - `getPathsInDir` → `listDirEntries` (name now makes clear it returns _everything_, unfiltered — not just files).
> - `toEspFilenameInDir`/`toEspFileCheckAndCreate` → generalized to `withSuffix`/`withSuffixCheckAndCreate`, which take the suffix as a parameter instead of hardcoding `_esp.txt`. To reproduce the old behavior: `withSuffix('_esp.txt', dir, file)`.
> - `files.getFilteredFilesInDir` was removed — it was a looser duplicate of `getFilteredFiles` (it filtered by extension over _unfiltered_ directory entries, so it could match directory names too). `getFilteredFiles` is now the single canonical version, and it's file-only by construction (built on top of `getFiles`).

## 🧩 Available Functions

### `files.js`

- `checkAndCreateFile(file)` — Creates an empty file if it doesn't exist.
- `deleteIfEmpty(file)` — Deletes the file if it's empty.
- `existsAndIsFile(file)` — Checks existence + is-a-file.
- `filterFilesByExt(extensions, files)` — Filters a list of paths by extension.
- `isFile(file)` — Checks if a path is a file.
- `readFile(filePath)` — Reads a file's contents (Promise).
- `writeFile(filePath, data)` — Writes to a file (Promise).
- `withSuffix(suffix, dir, file)` — Builds a sibling path in `dir` with the extension replaced by `suffix`.
- `withSuffixCheckAndCreate(suffix, dir, file)` — `checkAndCreateFile` applied to `withSuffix`'s result.

### `directories.js`

- `isDirectory(path)` / `existsAndIsDirectory(path)` — Directory checks.
- `createFolder(dirPath)` — Creates a directory (recursive) if missing.
- `listDirEntries(dir)` — All entries (files + directories), unfiltered.
- `getFiles(directory)` — Files only.
- `getFilesExcluding(directory, namesToOmit)` — Files only, excluding given base names.
- `getFilteredFiles(extensions, directory)` — Files only, filtered by extension.
- `getFilteredFilesExcluding(directory, extensions, namesToOmit)` — Both filters combined.
- `listFiles(dirPath)` — File _names_ (not full paths), async.
- `resolveFilePath(directory, fileName)` / `resolveFilePaths(directory, files)` — Path resolution helpers.

## Example

```js
import { getFilteredFiles, withSuffix } from 'toolshed/fs';

getFilteredFiles(['.csv', '.txt'], './data');
// → ['/abs/path/data/a.csv', '/abs/path/data/b.txt']

withSuffix('_backup.json', './out', 'config.json');
// → './out/config_backup.json'
```

## 📁 Structure

```bash
fs/
├── files.js
├── directories.js
├── index.js
└── README.md
```

## 🧪 Dependencies

> [Ramda](https://ramdajs.com/): `R.curry` for partial application on multi-argument functions — legitimate use.

## 📜 License

© MIT - Filesystem utilities.
