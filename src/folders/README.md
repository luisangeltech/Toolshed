# 📁 Folder Utilities
Utility functions for managing directories. This module allows you to create, validate, traverse, and filter folders and their files.

- Create a folder if it doesn't exist (`createFolder`)
- Check if a path exists and is a directory (`existsAndIsDirectory`)
- Get all files in a directory (`getFiles`)
- Get files excluding specific names (`getFilesExcluding`)
- Filter files by extension (`getFilteredFiles`)
- Filter files by extension excluding names (`getFilteredFilesExcluding`)
- Check if a path is a directory (`isDirectory`)
- List files (without subdirectories) (`listFiles`)
- Resolve the absolute path of a file (`resolveFilePath`)
- Resolve the absolute paths of multiple files (`resolveFilePaths`)

## 🧩 Funciones Disponibles

### createFolder(dirPath)
Creates a directory if it doesn't exist.

```js
await createFolder('./data/logs');
```

---

### existsAndIsDirectory(directoryPath)
Checks if a path exists and is a directory.

```js
existsAndIsDirectory('./config');
// → true o false
```

---

### getFiles(directory)
Gets all files (not directories) within a folder. Returns absolute paths (each file name is resolved with `path.resolve`).

```js
getFiles('./documentos');
// → ['/absolute/path/documentos/info.txt', '/absolute/path/documentos/img.png']
```

---

### getFilesExcluding(directory, namesToOmit)
Gets all files in a folder, excluding files whose base name matches an entry in `namesToOmit`.

```js
getFilesExcluding('./documentos', ['secreto.txt']);
// → ['/absolute/path/documentos/info.txt']
```

---

### getFilteredFiles(extensions, directory)
Gets files with specific extensions from a folder.

```js
getFilteredFiles(['.txt', '.md'], './notes');
// → ['notes/tasks.txt', 'notes/manual.md']
```

---

### getFilteredFilesExcluding(directory, extensions, namesToOmit)
Gets files with specific extensions, excluding files whose base name matches an entry in `namesToOmit`.

```js
getFilteredFilesExcluding('./notes', ['.txt'], ['private.txt']);
// → ['notes/tasks.txt']
```

---

### isDirectory(directoryPath)
Checks if a given path is a directory.

```js
isDirectory('./media');
// → true o false
```

---

### listFiles(dirPath)
Lists only the files in a directory (no subdirectories).

```js
await listFiles('./media');
// → ['video.mp4', 'photo.jpg']
```

---

### resolveFilePath(directory, fileName)
Resolves the absolute path of a file in a folder.

```js
resolveFilePath('./docs', 'manual.pdf');
// → '/ruta/absolute/docs/manual.pdf'
```

---

### resolveFilePaths(directory, files)
Resolves absolute paths for multiple files in a folder.

```js
resolveFilePaths('./docs', ['a.txt', 'b.txt']);
// → ['/absolute/path/docs/a.txt', '/absolute/path/docs/b.txt']
```

## 📁 Structure

```bash
folders/
├── index.js
└── README.md
```

## 🧪 Dependencies

> Node.js fs module (promises & sync)

> [Ramda](https://ramdajs.com/): Functional utilities for composition, filtering, and mapping.

📜 License
© MIT – Directory utilities for automation and folder structure management. 