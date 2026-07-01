/**
 * @file function/index.js
 * @fileoverview Higher-order utilities and function wrappers.
 * Contains functions that operate on or return other functions, enabling composition,
 * currying, memoization, and other functional programming patterns.
 * Ideal for enhancing modularity and reusability in JavaScript applications.
 * 
 * @module function
 */
import * as R from 'ramda';
import parser from '@babel/parser';

/**
 * Creates a debounced function that delays invoking the original function until after wait milliseconds.
 * @param {Function} fn - The original function to debounce.
 * @param {number} wait - The delay in milliseconds.
 * @returns {Function} A new debounced function.
 */
const debounce = (fn, wait) => {
  if (typeof fn !== 'function' || typeof wait !== 'number') {
    throw new TypeError('Invalid arguments for debounce');
  }
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), wait);
  };
}

/**
 * Applies two alternative functions and returns the first truthy result.
 *
 * @param {Function} fn1 - First function to try.
 * @param {Function} fn2 - Fallback function.
 * @param {*} val - The value to process.
 * @returns {*} - First non-falsy result.
 */
const eitherFn = R.curry((fn1, fn2, val) => fn1(val) || fn2(val));

/**
 * Applies two functions to the same input and joins their result with a third function.
 * Great for combining parallel operations.
 *
 * @param {Function} fnJoin - Function to merge the results.
 * @param {Function} fn1 - First function to apply.
 * @param {Function} fn2 - Second function to apply.
 * @returns {Function}
 */
const fork = (fnJoin, fn1, fn2) => val => fnJoin(fn1(val), fn2(val));

/**
 * Gets the function name.
 * @param {Function} func The function whose name to retrieve.
 * @returns {string} The name of the function, or an empty string if it is an anonymous function.
 */
const getFnName = func => {
  if (!isFunction(func)) throw new TypeError('"func" must be a function.');

  // ECMAScript 2015
  if (func.name) {
    return func.name;
  }

  // Old-fashioned way
  const fnStr = func.toString().substr('function '.length);
  const result = fnStr.substr(0, fnStr.indexOf('('));
  return result;
}

/**
 * Gets the function parameter names as an Array.
 * Usage example:
 *    getArgNames(function (a, b = 2, ...rest) {})); //=> ['a', 'b', '...rest']
 *    getArgNames(({ x, y }) => x + y); //=> ['{x, y}']
 *    getArgNames(([a, b]) => a + b); //=> ['[a, b]']
 *    getArgNames((a, { b, c = 3 }) => a + b + c) => ['a', '{b, c}']
 * @param {Function} func The function whose parameters to extract.
 * @returns {Array} An ordered array of string with the parameters names, or an empty array if the function has no parameters.
 */
function getArgNames(fn) {
  const code = fn.toString();
  const ast = parser.parse(`(${code})`, {
    sourceType: 'unambiguous',
    plugins: ['jsx']
  });

  const params =
    ast.program.body[0].expression.params || // funciones normales y flecha
    ast.program.body[0].declarations?.[0]?.init?.params; // para declaraciones const x = (a,b)=>{}

  const extract = (param) => {
    switch (param.type) {
      case 'Identifier':
        return param.name;
      case 'AssignmentPattern':
        return extract(param.left);
      case 'RestElement':
        return '...' + extract(param.argument);
      case 'ObjectPattern':
        return '{' + param.properties.map(p =>
          p.key?.name || p.argument?.name || '?'
        ).join(', ') + '}';
      case 'ArrayPattern':
        return '[' + param.elements.map(e => extract(e || { type: 'Identifier', name: '?' })).join(', ') + ']';
      default:
        return '?';
    }
  };

  return params.map(extract);
}

/**
 * Checks if 'expr' is a function.
 * @param {any} expr 
 * @returns {boolean} 
 */
const isFunction = expr => {
  return typeof expr === 'function';
}

/**
 * Executes a sequence of functions using the same input.
 * Primarily used for side effects.
 *
 * @param {...Function} funcs - The functions to run.
 * @returns {Function}
 */
const pipeEach = function () {
    const funcs = Array.prototype.slice.call(arguments);
    return function (val) {
        funcs.forEach(function (fn) {
            fn(val)
        });
    }
}

/**
 * Validates that a value matches the runtime type produced by a given constructor
 * (e.g. Number, String, Boolean), returning the value if it matches.
 *
 * @param {Function} type - A type constructor (e.g. Number, String, Boolean).
 * @returns {Function} A function that takes a value, validates it, and returns it.
 * @throws {TypeError} If `type` is not a constructor function or `val` doesn't match it.
 */
const checkType = (type) => (val) => {
  if (typeof type !== 'function') {
    throw new TypeError('Invalid type definition. Expected a constructor function (e.g. Number, String).');
  }
  const matches = typeof val === type.name.toLowerCase() || val instanceof type;
  if (!matches) {
    throw new TypeError(`Expected value of type ${type.name}, got ${typeof val}.`);
  }
  return val;
};

/**
 * Tuple type constructor for immutable fixed-size records with runtime type checks.
 *
 * @param {...Function} typeInfo - List of type constructors (e.g. Number, String) for each position.
 * @returns {Function} - A constructor for that Tuple type.
 */
const tuple = function (...typeInfo) {
    const T = function (...values) {
        if (values.some(val => val === null || val === undefined)) {
            throw new ReferenceError('Tuples may not contain null or undefined values.');
        }

        if (values.length !== typeInfo.length) {
            throw new TypeError('Tuple arity does not match type definition.');
        }

        values.forEach((val, index) => {
            this[`_${index + 1}`] = checkType(typeInfo[index])(val);
        });

        Object.freeze(this);
    };

    /**
     * Returns the values stored in the tuple.
     *
     * @returns {Array<*>}
     */
    T.prototype.values = function () {
        return Object.values(this);
    };

    return T;
};

export {
  checkType,
  debounce,
  eitherFn,
  fork,
  getFnName,
  getArgNames,
  isFunction,
  pipeEach,
  tuple
};