# 🧰 Validation Utilities

Runtime type-checking predicates and guards, used both internally by other Toolshed modules and available for direct use.

## 🧩 Available Functions

### `isObj(val)`

Checks if a value is a plain object (not an array, not `null`, not a function, not a class instance).

```js
isObj({ a: 1 });
// → true

isObj([1, 2]);
// → false
```

---

### `isFunction(val)`

Checks if a value is a function.

```js
isFunction(() => {});
// → true
```

---

### `checkType(type)`

Returns a validator for a given constructor (`Number`, `String`, `Boolean`, etc.). Throws `TypeError` if the value doesn't match; returns the value otherwise.

```js
checkType(Number)(42);
// → 42

checkType(String)(42);
// → throws TypeError
```

---

### `tuple(...typeInfo)`

Creates an immutable, fixed-size, runtime-checked tuple constructor.

```js
const Point = tuple(Number, Number);
const p = new Point(1, 2);
p.values();
// → [1, 2]
```

## 📁 Structure

```bash
validation/
└── index.js
└── README.md
```

## 🧪 Dependencies

None — pure native JavaScript.

## 📜 License

© MIT - Runtime validation predicates.
