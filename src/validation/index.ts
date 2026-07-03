/**
 * @file validation/index.ts
 * @fileoverview Runtime type-checking and validation predicates.
 * Small, dependency-free predicates and guards used across the rest of the library.
 *
 * @module validation
 */

/**
 * Determines whether the provided value is a plain object — not an array,
 * not `null`, and not an instance of a custom class.
 *
 * @param val - The value to check.
 * @returns
 */
const isObj = (val: unknown): val is Record<string, unknown> =>
  val !== null &&
  typeof val === 'object' &&
  !Array.isArray(val) &&
  Object.getPrototypeOf(val) === Object.prototype;

/**
 * Checks if a value is a function.
 * @param expr
 * @returns
 */
const isFunction = (expr: unknown): expr is (...args: unknown[]) => unknown =>
  typeof expr === 'function';

/**
 * Validates that a value matches the runtime type produced by a given constructor
 * (e.g. Number, String, Boolean), returning the value if it matches.
 *
 * @param type - A type constructor (e.g. Number, String, Boolean).
 * @returns A function that takes a value, validates it, and returns it.
 * @throws {TypeError} If `type` is not a constructor function or `val` doesn't match it.
 */
const checkType =
  (type: { name: string; new (...args: unknown[]): unknown } | Function) =>
  (val: unknown): unknown => {
    if (typeof type !== 'function') {
      throw new TypeError(
        'Invalid type definition. Expected a constructor function (e.g. Number, String).'
      );
    }
    const matches = typeof val === type.name.toLowerCase() || val instanceof (type as Function);
    if (!matches) {
      throw new TypeError(`Expected value of type ${type.name}, got ${typeof val}.`);
    }
    return val;
  };

/**
 * Tuple type constructor for immutable fixed-size records with runtime type checks.
 *
 * @param typeInfo - List of type constructors (e.g. Number, String) for each position.
 * @returns A constructor for that Tuple type.
 */
const tuple = function (...typeInfo: Function[]) {
  const T = function (this: Record<string, unknown>, ...values: unknown[]) {
    if (values.some((val) => val === null || val === undefined)) {
      throw new ReferenceError('Tuples may not contain null or undefined values.');
    }

    if (values.length !== typeInfo.length) {
      throw new TypeError('Tuple arity does not match type definition.');
    }

    values.forEach((val, index) => {
      this[`_${index + 1}`] = checkType(typeInfo[index] as Function)(val);
    });

    Object.freeze(this);
  };

  /**
   * Returns the values stored in the tuple.
   *
   * @returns
   */
  T.prototype.values = function (this: Record<string, unknown>): unknown[] {
    return Object.values(this);
  };

  return T;
};

export { isObj, isFunction, checkType, tuple };
