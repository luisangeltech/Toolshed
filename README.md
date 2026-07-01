# 🧱 Toolshed

**A functional utility library for JavaScript, based on pure functions and functional composition with [Ramda](https://ramdajs.com/).**

> 📦 Modular, extensible, and focused on immutability. Each module targets a specific category such as strings, objects, files, arrays, etc.

---

## 🚀 Installation

1. Clone the repository:

```bash
git clone https://github.com/luisangeltech/Toolshed.git
```

2. Install dependencies:

```bash
npm i
```

3. Switch to the development branch:

```bash
git checkout develop
```

4. Make sure to install Ramda:

```bash
npm install ramda
```

---

## ⚙️ Usage

This package is published as an ES module (`"type": "module"` in `package.json`), so use `import`, not `require`.

```js
import { Toolshed } from './index.js';

// Example usage of a module
const camel = Toolshed.strings.camelCase('hola mundo');
console.log(camel); // → 'holaMundo'
```

All modules are organized under a general namespace `Toolshed`, accessible by category.

---

## 📦 Available Modules

Each module includes its own `README.md` inside its respective folder with more details.

| Module   | Brief Description                                            |
|----------|--------------------------------------------------------------|
| arrays   | Functional utilities for handling arrays.                    |
| encoding | Functions for encoding and decoding data.                    |
| files    | Reading, writing, and managing files.                        |
| folders  | Folder exploration and manipulation.                         |
| function | Currying, composition, and functional transformations.       |
| objects  | Object inspection, comparison, and conversion to text/SQL.   |
| strings  | Format conversion, analysis, and text comparison.            |
| types    | Type-checking predicates (currently: numeric parity).        |

---

## 📁 Project Structure

```
Toolshed/
├── src/
│   ├── arrays/
│   ├── encoding/
│   ├── files/
│   ├── folders/
│   ├── function/
│   ├── objects/
│   ├── strings/
│   └── types/
├── packages/
│   └── ini-toolkit/   # Standalone INI/SQL/RDP parsing package (@craken420/ini-toolkit)
├── index.js           # Main exporter of all modules
└── README.md          # This file
```

> The former `regex` module (INI/SQL/RDP parsing) has been extracted into its own package at `packages/ini-toolkit`, since it's a domain-specific parser unrelated to this library's general-purpose utilities. See `packages/ini-toolkit/README.md`.

Each folder contains:

- `index.js`: Module functions.
- `README.md`: Module-specific documentation.

---

## 🧪 Dependencies

- **[Ramda](https://ramdajs.com/)**: A functional programming library for JavaScript.
- **[@babel/parser](https://babeljs.io/docs/babel-parser)**: Parses function source into an AST (used by `function.getArgNames`).
- **[chardet](https://github.com/chardet/chardet)**: Character encoding detection (used by `encoding.detectFileEncoding`).
- **[iconv-lite](https://github.com/ashtuchkin/iconv-lite)**: Encoding/decoding of file content in non-UTF-8 charsets (used by `encoding.readFileWithEncoding`).

---

## 🧠 Philosophy

✅ Pure functions  
✅ Immutability  
✅ Extreme modularity  
✅ Functional composition  
✅ Low coupling and high cohesion

---

## 📄 License

MIT

---

## ✍️ Author

**Craken420** — Feel free to contribute, suggest, or adapt.

---

## ✅ Contributions

If you'd like to collaborate:

- Use the `develop` branch
- Follow the modular structure
- Document your functions
- Submit a PR with a brief description

Thanks for using Toolshed! 🖤
