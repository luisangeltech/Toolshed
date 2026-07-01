# ⚙️ Function Utilities

Utility functions for working with JavaScript functions. This module includes tools for:

- Composition and forking (`fork`)
- Currying and conditional evaluation (`eitherFn`)
- Creating decorator functions (`debounce`)
- Function inspection (`getFnName`, `getArgNames`)
- Validation (`isFunction`)
- Chained side effects (`pipeEach`)
- Immutable constructors (`tuple`)

## 🧩 Available Functions

### debounce(fn, wait)  
Creates a function that delays the execution of `fn` until after `wait` milliseconds have elapsed since the last invocation.

```js
const log = debounce(() => console.log('Hello'), 300);
window.addEventListener('resize', log);
```

---

### eitherFn(fn1, fn2, val)  
Applies two functions to the same value and returns the first truthy result.

```js
eitherFn(x => null, x => `fallback`)(42);
// → 'fallback'
```

---

### fork(fnJoin, fn1, fn2)  
Runs two functions with the same input and merges their results using `fnJoin`.

```js
const sumLength = fork((a, b) => a + b, s => s.length, s => s.indexOf('a'));
sumLength('JavaScript');
// → 11 (length 10 + indexOf('a') is 1)
```

---

### getFnName(func)  
Returns the name of a function, or an empty string if anonymous.

```js
getFnName(function hello() {});
// → 'hello'
```

---

### getArgNames(func)  
Extracts parameter names from a function using its AST (via `@babel/parser`). Handles defaults, rest params, and destructured object/array parameters.

```js
getArgNames(function (a, b = 2, ...rest) {});
// → ['a', 'b', '...rest']
```

---

### isFunction(expr)  
Checks if the provided value is a function.

```js
isFunction(() => {});
// → true

isFunction('no');
// → false
```

---

### pipeEach(...funcs)  
Runs multiple functions with the same input, useful for chaining side effects.

```js
pipeEach(
  console.log,
  val => alert(`Value: ${val}`)
)(123);
```

---

### tuple(...types)  
Creates an immutable tuple type with runtime type checking.

```js
const User = tuple(String, Number);
const user = new User('Alice', 30);
user.values();
// → ['Alice', 30]
```

## 📁 Structure

```bash
function/
└── index.js
└── README.md
```

## 🧪 Dependencies

> [Ramda](https://ramdajs.com/): Functional utilities for composition, filtering, and mapping.
> [@babel/parser](https://babeljs.io/docs/babel-parser): Parses function source into an AST, used by `getArgNames` to extract parameter names.

## 📜 License  
© MIT - Modular utilities for reusable functions.
