# 📂 File Utilities

Utility functions to handle the file system in JavaScript. This module provides:

- Create empty files if they don't exist (`checkAndCreateFile`)
- Delete empty files (`deleteIfEmpty`)
- Check if a file exists and is a valid file (`existsAndIsFile`)
- Filter files by extension (`filterFilesByExt`)
- Read files from a directory by extension (`getFilteredFilesInDir`)
- Read the content of a file (`readFile`)
- Write text to a file (`writeFile`)
- Generate and validate files with `_esp.txt` suffix (`toEspFileCheckAndCreate`)
- Get absolute paths inside a directory (`getPathsInDir`)

## 🧩 Available Functions

### checkAndCreateFile(file)
Creates an empty file if it doesn't exist.

```js
checkAndCreateFile('file.txt');
// → { file: 'file.txt', status: 'Created' }
```

---

### deleteIfEmpty(file)
Deletes a file if it is empty.

```js
deleteIfEmpty('empty.txt');
// → true (if deleted)
```

---

### existsAndIsFile(file)
Checks if a file exists and is a valid file.

```js
existsAndIsFile('note.txt');
// → true or false
```

---

### filterFilesByExt(extensions, files)
Filters a list of paths, returning only files matching the given extensions.

```js
filterFilesByExt(['.txt'], ['a.txt', 'b.js']);
// → ['a.txt']
```

---

### getFilteredFilesInDir(extensions, dir)
Gets files with specific extensions from a directory.

```js
getFilteredFilesInDir(['.json'], './config');
// → ['config/data.json']
```

---

### getPathsInDir(dir)
Returns absolute paths of all files/directories inside a directory.

```js
getPathsInDir('./docs');
// → ['/absolute/path/docs/a.txt', '/absolute/path/docs/b.json']
```

---

### isFile(file)
Checks if a path points to a file (not a directory).

```js
isFile('file.txt');
// → true or false
```

---

### readFile(filePath)
Reads the content of a text file asynchronously.

```js
await readFile('text.md');
// → 'File content'
```

---

### writeFile(filePath, data)
Writes text to a file (creates or overwrites).

```js
await writeFile('new.txt', 'Hello world');
```

---

### toEspFileCheckAndCreate(dir, file)
Creates a file with `_esp.txt` format inside a directory if it doesn't exist.

```js
toEspFileCheckAndCreate('./translations', 'original.md');
// → { file: 'translations/original_esp.txt', status: 'Created' }
```

---

### toEspFilenameInDir(dir, file)
Returns the path to the file with `_esp.txt` suffix.

```js
toEspFilenameInDir('./es', 'data.json');
// → 'es/data_esp.txt'
```

## 📁 Structure

```bash
files/
├── index.js
└── README.md
```

## 🧪 Dependencies

> Node.js fs module

> [Ramda](https://ramdajs.com/): Functional utilities for composition, filtering, and mapping.

## 📜 License
© MIT – Utilities for efficient file handling.
