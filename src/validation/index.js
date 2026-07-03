// GENERATED FILE — do not edit directly.
// Source of truth: index.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
const isObj = (val) =>
  val !== null &&
  typeof val === 'object' &&
  !Array.isArray(val) &&
  Object.getPrototypeOf(val) === Object.prototype;
const isFunction = (expr) => typeof expr === 'function';
const checkType = (type) => (val) => {
  if (typeof type !== 'function') {
    throw new TypeError(
      'Invalid type definition. Expected a constructor function (e.g. Number, String).'
    );
  }
  const matches = typeof val === type.name.toLowerCase() || val instanceof type;
  if (!matches) {
    throw new TypeError(`Expected value of type ${type.name}, got ${typeof val}.`);
  }
  return val;
};
const tuple = function (...typeInfo) {
  const T = function (...values) {
    if (values.some((val) => val === null || val === undefined)) {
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
  T.prototype.values = function () {
    return Object.values(this);
  };
  return T;
};
export { isObj, isFunction, checkType, tuple };
