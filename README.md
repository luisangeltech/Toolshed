# 🧱 Toolshed

**A functional utility library for JavaScript, based on pure functions and functional composition with [Ramda](https://ramdajs.com/).**

> 📦 Modular, extensible, and focused on immutability. Each module targets a specific category such as strings, objects, regex, files, arrays, etc.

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

```js
const { DrkBx } = require('./drkBx.js');

// Example usage of a module
const camel = DrkBx.strings.camelCase('hola mundo');
console.log(camel); // → 'holaMundo'
```

All modules are organized under a general namespace `DrkBx`, accessible by category.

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
| objects  | Advanced object handling, validation, and conversion.        |
| regex    | Cleaning, extracting, and dynamic regex construction.        |
| strings  | Format conversion, analysis, and text comparison.            |
| types    | Type detection and conversion.                               |

---

## 📁 Project Structure

```
Toolshed/
├── arrays/
├── encoding/
├── files/
├── folders/
├── function/
├── objects/
├── regex/
├── strings/
├── types/
├── drkBx.js       # Main exporter of all modules
└── README.md      # This file
```

Each folder contains:

- `index.js`: Module functions.
- `README.md`: Module-specific documentation.

---

## 🧪 Dependencies

- **Ramda**: A functional programming library for JavaScript.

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
