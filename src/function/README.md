# ⚙️ Function Utilities

Utility functions for working with JavaScript functions. This module includes tools for:

- Composition and forking (`fork`)
- Currying and conditional evaluation (`eitherFn`)
- Creating decorator functions (`debounce`)
- Functional comparison (`diff`)
- Function inspection (`getFunctionName, getParameterNames`)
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

### diff(obj1, obj2)  
Compares two objects and returns the keys with differences. Ideal for tracking changes between states or props.

```js
diff({ a: 1, b: 2 }, { a: 1, c: 3 });
// → ['b', 'c']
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
// → 10 (length 10 + indexOf 'a' is 0)
```

---

### getFunctionName(func)  
Returns the name of a function, or an empty string if anonymous.

```js
getFunctionName(function hello() {});
// → 'hello'
```

---

### getParameterNames(func)  
Extracts parameter names from a function.

```js
getParameterNames(function (a, b, c) {});
// → ['a', 'b', 'c']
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
> [regex](https://www.npmjs.com/package/regex): Utility regex package for parsing functions

## 📜 License  
© MIT - Modular utilities for reusable functions.
