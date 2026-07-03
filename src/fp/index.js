// GENERATED FILE — do not edit directly.
// Source of truth: index.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
import * as R from 'ramda';
import { getFnName, getArgNames } from '../internal/reflect.js';
const debounce = (fn, wait) => {
  if (typeof fn !== 'function' || typeof wait !== 'number') {
    throw new TypeError('Invalid arguments for debounce');
  }
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), wait);
  };
};
const eitherFn = R.curry((fn1, fn2, val) => fn1(val) || fn2(val));
const fork = (fnJoin, fn1, fn2) => (val) => fnJoin(fn1(val), fn2(val));
const pipeEach = (...funcs) => {
  return (val) => {
    funcs.forEach((fn) => fn(val));
  };
};
export { debounce, eitherFn, fork, pipeEach, getFnName, getArgNames };
