/**
 * @file fp/index.ts
 * @fileoverview Higher-order utilities and function wrappers for composition,
 * currying, memoization, and other functional programming patterns.
 *
 * @module fp
 */
import * as R from 'ramda';
import { getFnName, getArgNames } from '../internal/reflect.js';

/**
 * Creates a debounced function that delays invoking the original function until after wait milliseconds.
 * @param fn - The original function to debounce.
 * @param wait - The delay in milliseconds.
 * @returns A new debounced function.
 */
const debounce = <A extends unknown[]>(
  fn: (...args: A) => void,
  wait: number
): ((...args: A) => void) => {
  if (typeof fn !== 'function' || typeof wait !== 'number') {
    throw new TypeError('Invalid arguments for debounce');
  }
  let timeoutId: ReturnType<typeof setTimeout>;
  return function (this: unknown, ...args: A) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), wait);
  };
};

/**
 * Applies two alternative functions and returns the first truthy result.
 *
 * @param fn1 - First function to try.
 * @param fn2 - Fallback function.
 * @param val - The value to process.
 * @returns First non-falsy result.
 */
const eitherFn = R.curry(
  (fn1: (val: unknown) => unknown, fn2: (val: unknown) => unknown, val: unknown) =>
    fn1(val) || fn2(val)
);

/**
 * Applies two functions to the same input and joins their result with a third function.
 * Great for combining parallel operations.
 *
 * @param fnJoin - Function to merge the results.
 * @param fn1 - First function to apply.
 * @param fn2 - Second function to apply.
 * @returns
 */
const fork =
  (
    fnJoin: (a: unknown, b: unknown) => unknown,
    fn1: (val: unknown) => unknown,
    fn2: (val: unknown) => unknown
  ) =>
  (val: unknown): unknown =>
    fnJoin(fn1(val), fn2(val));

/**
 * Executes a sequence of functions using the same input.
 * Primarily used for side effects.
 *
 * @param funcs - The functions to run.
 * @returns
 */
const pipeEach = (...funcs: Array<(val: unknown) => void>) => {
  return (val: unknown): void => {
    funcs.forEach((fn) => fn(val));
  };
};

export { debounce, eitherFn, fork, pipeEach, getFnName, getArgNames };
