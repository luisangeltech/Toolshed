# 🧰 Array Utilities

Utility functions for working with arrays in JavaScript. This module includes tools for:

- Splitting arrays into chunks (`chunk`)
- Finding the symmetric difference between two arrays (`symmetricDifference`)
- Removing falsy values (`removeAllFalsy`)
- Detecting if an object contains arrays (`hasArray`)
- Filtering unique values (`unique`)

> ℹ️ **Checking if a value is an array?** Use the native `Array.isArray(value)` — this module no longer ships its own `isArray`. The previous implementation reimplemented `Array.isArray` (less correctly: it threw on `null`/`undefined`) and added no value over the built-in.

## 🧩 Available Functions

### `chunk(array, size)`
Splits an array into sub-arrays (chunks) of the specified maximum size.

```js
chunk([1, 2, 3, 4, 5], 2);
// → [[1, 2], [3, 4], [5]]
```

---

### `symmetricDifference(arr1, arr2)`
Returns the symmetric difference between two arrays (values that are unique to either one).

```js
symmetricDifference(['a', 'b'], ['a', 'b', 'c']);
// → ['c']
```

---

### `hasArray(objEntry)`
Checks if an object has at least one direct property that is an array.

```js
hasArray({ a: 1, b: [2, 3] });
// → true
```

---

### `removeAllFalsy(arr)`
Removes all falsy values (false, 0, '', null, undefined, NaN) from an array.

```js
removeAllFalsy([0, 1, false, 2, '', 3]);
// → [1, 2, 3]
```

---

### `unique(array)`
Returns a new array containing only the unique values.

```js
unique([1, 2, 2, 3, 1]);
// → [1, 2, 3]
```

## 📁 Structure

```bash
array/
└── index.js
└── README.md
```

## 🧪 Dependencies

None — this module is pure native JavaScript.

---

## 📜 License

© MIT - Modular utilities for arrays.
