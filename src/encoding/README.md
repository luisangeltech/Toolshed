# 📦 Encoding Utilities

Utility functions for working with data encoding and decoding in JavaScript. This module includes tools for:

- Decoding a Base64-encoded string (`base64Decode`)
- Encoding a string into Base64 (`base64Encode`)
- Decoding numeric HTML entities (`decodeEntity`)
- Detecting file encoding (`detectFileEncoding`)
- Encoding a string to numeric HTML entities (`encodeEntity`)
- Reading a file with auto-detected encoding (`readFileWithDetectedEncoding`)
- Reading a file with a specified encoding (`readFileWithEncoding`)

---

## 🧩 Available Functions

### `base64Decode(b64)`

Decodes a Base64-encoded string.

```js
base64Decode('T0s=');
// → OK
```

---

### `base64Encode(str)`

Encodes a string into Base64.

```js
base64Encode('OK');
// → T0s=
```

---

### `decodeEntity(str)`

Converts numeric HTML entities to plain text.

```js
decodeEntity('"Hello &#38; welcome to the world of &#60;code&#62;!"');
// → "Hello & welcome to the world of <code>!"
```

---

### `detectFileEncoding(filePath)`

Detects the encoding of a file.

```js
detectFileEncoding('file.txt');
// → latin1
```

---

### `encodeEntity(str)`

Converts a string into numeric HTML entities.

```js
encodeEntity('ABC');
// → "&#65;&#66;&#67;"
```

---

### `readFileWithDetectedEncoding(filePath)`

Reads the content of a file using automatically detected encoding.

```js
readFileWithDetectedEncoding('file.txt');
// → Content read from file.txt using detected encoding 'latin1'
```

---

### `readFileWithEncoding(filePath, targetEncoding)`

Reads the content of a file using the specified encoding.

```js
readFileWithEncoding('file.txt', 'latin1');
// → Content read from file.txt using encoding 'latin1'
```

---

## 📁 Structure

```bash
encoding/
└── index.js
└── README.md
```

---

## 🧪 Dependencies

> [chardet](https://github.com/chardet/chardet): Character encoding detection library for JavaScript.

---

## 📜 License

© MIT - Modular utilities for encoding.
