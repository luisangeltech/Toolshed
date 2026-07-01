# 🧰 Object Utilities

Utility functions for working with objects in JavaScript. This module includes tools for:

- Deep freezing objects (`deepFreeze`)
- Comparing two objects by key (`diffKeys`)
- Checking whether an object contains nested objects (`hasObj`)
- Converting flat key/value pairs into an object (`pairsToObject`)
- Validating if a value is a plain object (`isObj`)
- Converting objects to text or SQL lines (`objToSqlInserLine`, `objToTxt`)
- Quoting values (`toQuote`)

> ℹ️ **Looking for `hasntArray`/`hasntObj`/`isntArray`/`isntObj`?** They were removed from the public API — they were just `!hasArray(x)` / `!hasObj(x)` / `!Array.isArray(x)` / `!isObj(x)`. Negate the positive predicate directly instead of importing a fixed negated variant. Same reasoning for `isArray`: use the native `Array.isArray`.

## 🧩 Available Functions

### deepFreeze(obj)  
Recursively freezes an object and its nested structures to make them immutable.

```js
deepFreeze({ a: { b: 2 } });
// → the entire object is deeply frozen
```

---

### diffKeys(obj1, obj2)  
Compares two objects and returns the keys that are either missing from `obj1` or hold a different value than in `obj2`.

```js
diffKeys({ a: 1, b: 2 }, { a: 1, c: 3 });
// → ['c', 'b']
```

---

### hasObj(obj)  
Checks if an object contains at least one nested object among its direct property values.

```js
hasObj({ a: 1, b: { c: 2 } });
// → true
```

---

### pairsToObject(entry)  
Converts a flat array of alternating key/value pairs into an object. An object input is returned as-is. An array of arrays (grouped pairs) is converted recursively, one object per group.

```js
pairsToObject(['a', 1, 'b', 2]);
// → { a: 1, b: 2 }

pairsToObject({ a: 1, b: 2 });
// → { a: 1, b: 2 } (unchanged)
```

---

### isObj(val)  
Checks if a value is a plain object (not an array, not `null`, not a function, not a class instance).

```js
isObj({ a: 1 });
// → true

isObj([1, 2]);
// → false
```

---

### objToSqlInserLine(tableName, obj)  
Converts a plain object or array into an SQL `INSERT INTO` line for `tableName`. Curried, so it can be partially applied per table. Values are inlined as literal SQL text (not parameterized) — intended for quick prototyping or generating static insert scripts, not for building queries from untrusted input.

```js
objToSqlInserLine('Users', { name: 'Alice', age: 30 });
// → "INSERT INTO Users (name, age) VALUES ('Alice', 30);"

const insertIntoUsers = objToSqlInserLine('Users');
insertIntoUsers({ name: 'Bob', age: 25 });
// → "INSERT INTO Users (name, age) VALUES ('Bob', 25);"
```

---

### objToTxt(obj)  
Converts a plain (optionally nested) object into a text string like `key1:value1, key2:value2`. Strings are quoted, nested plain objects are recursively converted and quoted, `null`/`undefined` become `null`.

```js
objToTxt({ a: 1, b: 'hello' });
// → "a:1, b:\"hello\""

objToTxt({ a: 1, b: { c: 2 } });
// → "a:1, b:\"c:2\""
```

---

### toQuote(val)  
Wraps strings in quotes and recursively applies the same quoting to arrays/objects. `null`/`undefined` become the string `'Object:null'`.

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

> [Ramda](https://ramdajs.com/): used for `R.curry` in `objToSqlInserLine` (partial application per table) and for the internal `R.pipe` chains that build the SQL line. Everything else in this module is plain JavaScript.
> `../arrays/index.js` (`hasArray`): used internally by `objToSqlInserLine`.

## 📜 License

© MIT - Modular utilities for object handling.
