/**
 * @file fp/index.js
 * @fileoverview Higher-order utilities and function wrappers for composition,
 * currying, memoization, and other functional programming patterns.
 *
 * @module fp
 */
import * as R from 'ramda';
import { getFnName, getArgNames } from '../internal/reflect.js';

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

export {
  debounce,
  eitherFn,
  fork,
  pipeEach,
  getFnName,
  getArgNames
};
