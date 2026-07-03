# 🧰 FP Utilities

Higher-order utilities and function wrappers for composition and functional programming patterns.

> ℹ️ **Looking for `checkType`/`tuple`?** They moved to [`validation/`](../validation/README.md) — they're runtime type-checking, not composition. **`isFunction`** also moved there.

## 🧩 Available Functions

### `debounce(fn, wait)`

Returns a debounced version of `fn` that only runs after `wait` ms of inactivity.

### `eitherFn(fn1, fn2, val)`

Curried. Applies `fn1` to `val`; if falsy, applies `fn2`. Returns the first truthy result.

```js
eitherFn(
  (x) => x > 10 && x,
  (x) => x * 2,
  3
);
// → 6
```

### `fork(fnJoin, fn1, fn2)`

Applies `fn1` and `fn2` to the same input and merges the results with `fnJoin`.

```js
const average = fork(
  (sum, count) => sum / count,
  (arr) => arr.reduce((a, b) => a + b, 0),
  (arr) => arr.length
);
average([2, 4, 6]);
// → 4
```

### `pipeEach(...funcs)`

Returns a function that runs every given function with the same input, for side effects.

### `getFnName(func)`

Returns a function's name.

### `getArgNames(func)`

Returns a function's parameter names (supports destructuring/rest/defaults).

## 📁 Structure

```bash
fp/
└── index.js
└── README.md
```

## 🧪 Dependencies

> [Ramda](https://ramdajs.com/): `R.curry` for `eitherFn` — genuine partial application, the case Ramda is meant for.
> `getFnName`/`getArgNames` are implemented in `../internal/reflect.js` (uses `@babel/parser`) and re-exported here, so bundlers can tree-shake that dependency for consumers who never touch introspection.

## 📜 License

© MIT - Functional composition utilities.
