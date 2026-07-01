# 🧰 Object Utilities

Utility functions for working with objects in JavaScript. This module includes tools for:

- Deep freezing objects (`deepFreeze`)
- Comparing two objects by key (`diff`)
- Checking for the presence or absence of arrays and nested objects (`hasntArray`, `hasObj`, `hasntObj`)
- Converting flat structures into objects (`inObjPairs`)
- Validating if a value is an object (`isObj`, `isntObj`)
- Converting objects to text or SQL lines (`objToSqlInserLine`, `objToTxt`)
- Quoting values (`toQuote`)

## 🧩 Available Functions

### deepFreeze(obj)  
Recursively freezes an object and its nested structures to make them immutable.

```js
deepFreeze({ a: { b: 2 } });
// → the entire object is deeply frozen
```

---

### diff(obj1, obj2)  
Compares two objects and returns the keys that are either missing from `obj1` or hold a different value than in `obj2`.

```js
diff({ a: 1, b: 2 }, { a: 1, c: 3 });
// → ['c', 'b']
```

---

### hasntArray(obj)  
Checks if an object does not contain any array properties.

```js
hasntArray({ a: 1, b: 2 });
// → true
```

---

### hasObj(obj)  
Checks if an object contains at least one nested object.

```js
hasObj({ a: 1, b: { c: 2 } });
// → true
```

---

### hasntObj(obj)  
Checks if an object does not contain nested objects.

```js
hasntObj({ a: 1, b: 2 });
// → true
```

---

### inObjPairs(entry)  
Converts a flat array into an object using key/value pairs. If already an object, returns it as-is.

```js
inObjPairs(['a', 1, 'b', 2]);
// → { a: 1, b: 2 }
```

---

### isObj(val)  
Checks if a value is a plain object (not an array or function).

```js
isObj({ a: 1 });
// → true

isObj([1, 2]);
// → false
```

---

### isntArray(val)  
Checks if a value is not an array.

```js
isntArray({ a: 1 });
// → true
```

---

### isntObj(val)  
Checks if a value is not a plain object.

```js
isntObj('hello');
// → true
```

---

### objToSqlInserLine(obj)  
Converts a plain object or array into an SQL `INSERT INTO` line.

```js
objToSqlInserLine({ name: 'Alice', age: 30 });
// → INSERT INTO TblName (name, age) VALUES ('Alice', 30);
```

---

### objToTxt(obj)  
Converts a plain object into a text string like: key:value.

```js
objToTxt({ a: 1, b: 'hello' });
// → "a:1, b:\"hello\""
```

---

### toQuote(val)  
Wraps strings in quotes and processes nested structures for display.

```js
toQuote('hello');
// → "hello"

toQuote({ a: 'world' });
// → { a: "\"world\"" }
```

## 📁 Structure

```bash
objects/
└── index.js
└── README.md
```

## 🧪 Dependencies

> [Ramda](https://ramdajs.com/): Functional utilities for composition, filtering, and mapping.
> `../arrays/index.js` (`isArray`, `hasArray`) and `../types/index.js` (`isOdd`, imported as `fnNums`): internal modules used by `inObjPairs` and the other array-aware helpers.

## 📜 License

© MIT - Modular utilities for object handling.
