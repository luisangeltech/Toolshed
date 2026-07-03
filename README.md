# Toolshed

[![CI](https://github.com/luisangeltech/Toolshed/actions/workflows/ci.yml/badge.svg)](https://github.com/luisangeltech/Toolshed/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/%40luisangeltech%2Ftoolshed.svg)](https://www.npmjs.com/package/@luisangeltech/toolshed)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)

A pragmatic, functional-first utility library for JavaScript: array/object/string helpers, validation, math, filesystem, and encoding utilities.

> **Not published to npm yet.** This repository is in the final stretch of a restructuring pass (see [ROADMAP.md](./ROADMAP.md)) before its first publish.

## What Toolshed is (and isn't)

Toolshed is a personal, curated toolkit of functions that have earned their place by being genuinely useful in real projects — not a Lodash/Ramda replacement, and not an attempt at completeness. If a native JS one-liner does the job, Toolshed uses the native one-liner; [Ramda](https://ramdajs.com/) is used only where it earns its keep — real curry/pipe/partial-application, not as a style choice. If a function needs a comment to explain what its type signature means, that's treated as a sign the function (or the type) needs to be simpler, not that the comment needs to be longer.

## Philosophy

- **Native JS first.** Reach for `Array.prototype`/`Object` methods before reaching for a library.
- **Ramda only where it earns it.** Currying and composition where they add real value, not decoration.
- **No speculative abstraction.** Functions are added because something needed them, not because they might be needed.
- **Pragmatic TypeScript.** Strict null-checking, no generic gymnastics — see [§4 of the roadmap](./ROADMAP.md#4-typescript--enfoque-pragmático).
- **Small, focused modules.** Each domain (`array`, `object`, `string`, ...) does one thing and is independently importable.
- **Boring is good.** Predictable behavior over clever behavior.

## Installation

```bash
npm install @luisangeltech/toolshed
```

Import the whole library from the barrel, or a single domain via its subpath for better tree-shaking:

```js
// whole library
import { Toolshed } from '@luisangeltech/toolshed';
Toolshed.array.chunk([1, 2, 3, 4], 2);

// a single domain (recommended — bundlers only pull in what you use)
import { chunk, unique } from '@luisangeltech/toolshed/array';
chunk([1, 2, 3, 4], 2); // → [[1, 2], [3, 4]]
```

This package is ESM-only (`"type": "module"`) — use `import`, not `require`.

## Quick start

```js
import { chunk, unique } from '@luisangeltech/toolshed/array';
import { objToTxt, diffKeys } from '@luisangeltech/toolshed/object';
import { fork } from '@luisangeltech/toolshed/fp';
import { isObj } from '@luisangeltech/toolshed/validation';

chunk([1, 2, 3, 4, 5], 2);
// → [[1, 2], [3, 4], [5]]

objToTxt({ a: 1, b: 'hi' });
// → 'a:1, b:"hi"'

const average = fork(
  (sum, count) => sum / count,
  (arr) => arr.reduce((a, b) => a + b, 0),
  (arr) => arr.length
);
average([2, 4, 6]); // → 4

isObj({ a: 1 }); // → true
isObj([1, 2]); // → false
```

## API by domain

Each domain has its own README with full examples: [array](./src/array/README.md) · [object](./src/object/README.md) · [string](./src/string/README.md) · [fp](./src/fp/README.md) · [validation](./src/validation/README.md) · [math](./src/math/README.md) · [fs](./src/fs/README.md) · [encoding](./src/encoding/README.md).

### `array`

| Function              | Signature                  | Example                                                  |
| --------------------- | -------------------------- | -------------------------------------------------------- |
| `chunk`               | `(array, size) => Array[]` | `chunk([1,2,3,4],2)` → `[[1,2],[3,4]]`                   |
| `symmetricDifference` | `(arr1, arr2) => string[]` | `symmetricDifference(['a','b'],['a','b','c'])` → `['c']` |
| `hasArray`            | `(objEntry) => boolean`    | `hasArray({a:1,b:[2,3]})` → `true`                       |
| `removeAllFalsy`      | `(arr) => Array`           | `removeAllFalsy([0,1,false,2])` → `[1,2]`                |
| `unique`              | `(array) => Array`         | `unique([1,2,2,3])` → `[1,2,3]`                          |

### `object`

| Function            | Signature                        | Example                                                                      |
| ------------------- | -------------------------------- | ---------------------------------------------------------------------------- |
| `deepFreeze`        | `(obj) => obj`                   | Recursively freezes `obj` and returns it.                                    |
| `diffKeys`          | `(obj1, obj2) => string[]`       | `diffKeys({a:1,b:2},{a:1,c:3})` → `['c','b']`                                |
| `hasObj`            | `(obj) => boolean`               | `hasObj({a:1,b:{c:2}})` → `true`                                             |
| `pairsToObject`     | `(entry) => Object`              | `pairsToObject(['a',1,'b',2])` → `{a:1,b:2}`                                 |
| `objToSqlInserLine` | `(tableName) => (obj) => string` | `objToSqlInserLine('Users',{id:1})` → `"INSERT INTO Users (id) VALUES (1);"` |
| `objToTxt`          | `(obj) => string`                | `objToTxt({a:1,b:'x'})` → `'a:1, b:"x"'`                                     |
| `toQuote`           | `(val) => unknown`               | `toQuote('hi')` → `'"hi"'`                                                   |

### `string`

| Function                      | Signature                                                      | Example                                       |
| ----------------------------- | -------------------------------------------------------------- | --------------------------------------------- |
| `camelCase`                   | `(str) => string`                                              | `camelCase('hola mundo')` → `'holaMundo'`     |
| `capitalize`                  | `(str) => string`                                              | `capitalize('hola')` → `'Hola'`               |
| `kebabCase`                   | `(str) => string`                                              | `kebabCase('Hola Mundo')` → `'hola-mundo'`    |
| `compare`                     | `(text1, text2) => {differences1, differences2, coincidences}` | word-level phrase comparison                  |
| `findUnmatchedPhrases`        | `(text1, text2, length) => string[]`                           | N-word phrases in `text1` absent from `text2` |
| `getTrailingStringDifference` | `(strA, strB) => string`                                       | trailing suffix unique to the longer string   |

### `fp`

| Function      | Signature                                | Example                                                |
| ------------- | ---------------------------------------- | ------------------------------------------------------ |
| `debounce`    | `(fn, wait) => Function`                 | debounced wrapper around `fn`                          |
| `eitherFn`    | `(fn1, fn2, val) => unknown` (curried)   | first truthy result of `fn1(val)` / `fn2(val)`         |
| `fork`        | `(fnJoin, fn1, fn2) => (val) => unknown` | applies `fn1`/`fn2` to `val`, merges via `fnJoin`      |
| `pipeEach`    | `(...funcs) => (val) => void`            | runs every function against `val`, for side effects    |
| `getFnName`   | `(func) => string`                       | function's own name                                    |
| `getArgNames` | `(func) => string[]`                     | parameter names, including destructuring/rest/defaults |

### `validation`

| Function     | Signature                                 | Example                                                 |
| ------------ | ----------------------------------------- | ------------------------------------------------------- |
| `isObj`      | `(val) => val is Record<string, unknown>` | `isObj({a:1})` → `true`                                 |
| `isFunction` | `(val) => val is Function`                | `isFunction(() => {})` → `true`                         |
| `checkType`  | `(type) => (val) => val`                  | `checkType(Number)(42)` → `42`, else throws `TypeError` |
| `tuple`      | `(...typeInfo) => TupleConstructor`       | runtime-checked, fixed-size, immutable tuples           |

### `math`

| Function | Signature          | Example              |
| -------- | ------------------ | -------------------- |
| `isOdd`  | `(val) => boolean` | `isOdd(3)` → `true`  |
| `isEven` | `(val) => boolean` | `isEven(4)` → `true` |

### `fs`

| Function                                                                            | Signature                                                      | Example                                             |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------- |
| `checkAndCreateFile` / `deleteIfEmpty` / `isFile` / `existsAndIsFile`               | file-level checks/ops                                          | see [fs README](./src/fs/README.md)                 |
| `readFile` / `writeFile`                                                            | `(path[, data]) => Promise`                                    | async read/write                                    |
| `withSuffix` / `withSuffixCheckAndCreate`                                           | `(suffix, dir, file) => path`                                  | build/create a sibling file with a different suffix |
| `getFiles` / `getFilteredFiles` / `getFilesExcluding` / `getFilteredFilesExcluding` | directory listing, filtered by extension and/or exclusion list | files only, never directories                       |
| `listDirEntries`                                                                    | `(dir) => string[]`                                            | every entry (files **and** directories), unfiltered |
| `listFiles`                                                                         | `(dir) => Promise<string[]>`                                   | file _names_ (not full paths)                       |
| `isDirectory` / `existsAndIsDirectory` / `createFolder`                             | directory checks/creation                                      | recursive creation                                  |
| `resolveFilePath` / `resolveFilePaths`                                              | path resolution helpers                                        | single/batch                                        |

### `encoding`

| Function                                                | Signature                                   | Example                   |
| ------------------------------------------------------- | ------------------------------------------- | ------------------------- |
| `base64Encode` / `base64Decode`                         | `(str) => string`                           | round-trip Base64         |
| `encodeEntity` / `decodeEntity`                         | `(str) => string`                           | numeric HTML entities     |
| `detectFileEncoding`                                    | `(filePath) => string`                      | e.g. `'latin1'`           |
| `readFileWithDetectedEncoding` / `readFileWithEncoding` | `(filePath[, encoding]) => Promise<string>` | encoding-aware file reads |

## Project structure

```
Toolshed/
├── src/
│   ├── array/        # TypeScript
│   ├── object/       # TypeScript
│   ├── string/       # case.js + diff.js
│   ├── fp/           # TypeScript
│   ├── validation/
│   ├── math/
│   ├── fs/           # files.js + directories.js
│   ├── encoding/
│   └── internal/     # not part of the public API (e.g. reflect.js)
├── packages/
│   └── ini-toolkit/  # standalone package, @craken420/ini-toolkit — see below
├── tests/             # Vitest, mirrors src/
├── index.js           # root barrel: import { Toolshed } from '@luisangeltech/toolshed'
├── tsconfig.json
├── vitest.config.js
├── eslint.config.js
└── ROADMAP.md          # full audit + phased execution plan
```

Each domain folder has its own `README.md` with the complete function list and examples.

### A note on `packages/ini-toolkit`

The former `regex` module (INI/SQL/RDP-style text parsing) was extracted into its own package, [`@craken420/ini-toolkit`](https://github.com/Craken420/ini-toolkit), because it's a domain-specific parser, not a general-purpose utility — it doesn't belong in this library's scope. It lives in `packages/` during development but is a fully independent repository and npm package.

## Development

```bash
npm install
npm test              # vitest
npm run test:coverage # vitest run --coverage
npm run lint           # eslint .
npm run format:check   # prettier --check .
npm run typecheck      # tsc --noEmit
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org/); commit messages are linted locally via a `commitlint` + `husky` hook. Releases are managed with [Changesets](https://github.com/changesets/changesets) — run `npx changeset` alongside any user-facing change.

## Roadmap

Toolshed is being brought up to a professional, publishable standard in phases — folder restructuring by domain, a pragmatic TypeScript migration (core modules first), full lint/test/CI tooling, and this README. The full audit, rationale, and phase-by-phase execution log live in [ROADMAP.md](./ROADMAP.md). Short version of what's left: TypeScript for the remaining domains (`string`, `validation`, `math`, `fs`, `encoding`), then the first `npm publish`.

## Contributing

This is currently a single-maintainer project. Issues and PRs are welcome — please branch off `develop`, keep the modular structure (one domain per folder, barrel `index.js`, module-level `README.md`), and follow Conventional Commits.

## License

[MIT](./LICENSE) © Luis Angel Peña Zuñiga
