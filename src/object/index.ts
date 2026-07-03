/**
 * @file object/index.ts
 * @fileoverview Utility functions for working with JavaScript objects.
 * Provides tools for inspecting, transforming, and deeply comparing plain or nested objects.
 *
 * @module object
 */
import * as R from 'ramda';
import { hasArray } from '../array/index.js';
import { isObj } from '../validation/index.js';

type PlainObject = Record<string, unknown>;

/**
 * Recursively freezes an object and all of its nested structures.
 * This is useful for immutability enforcement.
 *
 * @param obj - The object to deep freeze.
 * @returns The deeply frozen object.
 */
const deepFreeze = <T>(obj: T): T => {
  if (isObj(obj) && !Object.isFrozen(obj)) {
    Object.keys(obj).forEach((name) => deepFreeze((obj as PlainObject)[name]));
    Object.freeze(obj);
  }
  return obj;
};

/**
 * Compares two objects by key, returning the keys that are either missing
 * from `obj1` or hold a different value in `obj2`.
 *
 * @param obj1
 * @param obj2
 * @returns
 */
function diffKeys(obj1: PlainObject, obj2: PlainObject): string[] {
  const result = Object.keys(obj2);

  for (const key of Object.keys(obj1)) {
    if (!Object.prototype.hasOwnProperty.call(obj2, key)) {
      result.push(key);
    } else if (obj1[key] === obj2[key]) {
      const index = result.indexOf(key);
      if (index !== -1) result.splice(index, 1);
    }
  }

  return result;
}

/**
 * Checks whether an object contains at least one nested plain object among
 * its direct property values.
 *
 * @param objEntry - The object to inspect.
 * @returns
 */
const hasObj = (objEntry: PlainObject): boolean => Object.values(objEntry).some(isObj);

// Internal negations — not part of the public API. Consumers can just write
// `!hasArray(x)` / `!hasObj(x)`; keeping extra exported "isnt/hasnt" functions
// for that adds API surface without adding value. Used below by objToSqlInserLine.
const hasntArray = (val: PlainObject): boolean => !hasArray(val);
const hasntObj = (val: PlainObject): boolean => !hasObj(val);

/**
 * Converts a flat array of alternating key/value pairs into an object, e.g.
 * `['a', 1, 'b', 2]` => `{ a: 1, b: 2 }`. An object input is returned as-is.
 * An array of arrays (grouped pairs) is converted recursively, one object per group.
 *
 * @param entry - Array of pairs, array of arrays of pairs, or an object.
 * @returns
 */
const pairsToObject = (entry: unknown): PlainObject | PlainObject[] | unknown => {
  if (isObj(entry)) return entry;

  if (Array.isArray(entry)) {
    if (entry.length === 0) return {};

    if (entry.some(Array.isArray)) {
      return entry.map(pairsToObject) as PlainObject[];
    }

    const result: PlainObject = {};
    for (let i = 0; i < entry.length; i += 2) {
      const rawKey = entry[i];
      const key = typeof rawKey === 'string' ? rawKey.replace(/"/g, '') : (rawKey as string);
      result[key] = i + 1 < entry.length ? entry[i + 1] : '""';
    }
    return result;
  }

  return entry;
};

/**
 * Converts a flat object or array into a SQL `INSERT INTO` line for a given table.
 * Useful for quick prototyping or generating static insert scripts — it produces
 * literal SQL text (values are inlined, not parameterized), so it is NOT meant to
 * be used to build queries from untrusted input.
 *
 * Curried: `objToSqlInserLine('Users')` returns a reusable function for that table.
 *
 * @param tableName - The name of the table the INSERT targets.
 * @param obj - The data to convert.
 * @returns SQL insert line or null if unsupported structure.
 *
 * @example
 * objToSqlInserLine('Users', { id: 1, name: 'John' });
 * // → "INSERT INTO Users (id, name) VALUES (1, 'John');"
 */
const objToSqlInserLine = R.curry((tableName: string, obj: unknown) =>
  (function (tableName: string, obj: unknown) {
    if (typeof tableName !== 'string' || tableName.trim() === '') {
      throw new TypeError('Expected a non-empty table name string.');
    }

    const getHead = R.pipe(
      R.keys,
      R.uniq,
      R.join(', '),
      R.replace(/^/g, `INSERT INTO ${tableName} (`),
      R.replace(/$/g, ') VALUES (')
    );

    const getBody = R.pipe(
      R.map((x: unknown) => {
        let newval;

        if (typeof x == 'object')
          if (x == null) newval = 'null';
          else newval = "'" + R.replace(/\n/g, ', ', objToTxt(x as PlainObject)) + "'";
        else if (typeof x == 'string') newval = "'" + x + "'";
        else newval = x;

        return newval;
      }),
      R.valuesIn,
      R.join(', '),
      R.replace(/$/g, ');')
    );

    const toLine = (obj: PlainObject): string => getHead(obj) + getBody(obj);

    const get = (obj: unknown): string | string[] | null => {
      if (typeof obj == 'object' && obj !== null && !R.isEmpty(obj) && !R.isNil(obj))
        if (
          Array.isArray(obj) &&
          (hasArray(obj as unknown as PlainObject) || hasObj(obj as unknown as PlainObject))
        )
          return R.uniq(R.map(get, obj));
        else if (isObj(obj)) return toLine(obj as PlainObject);
        else if (
          Array.isArray(obj) &&
          (hasntArray(obj as unknown as PlainObject) || hasntObj(obj as unknown as PlainObject))
        )
          return toLine(pairsToObject(obj) as PlainObject);
        else return null;
      else return null;
    };

    return get(obj);
  })(tableName, obj)
);

/**
 * Converts a flat (optionally nested) object into a single-line string in the
 * format: `key1:value1, key2:value2`. Strings are quoted, nested plain objects
 * are recursively converted and quoted, `null`/`undefined` become `null`.
 *
 * @param obj - The object to convert.
 * @returns
 */
const objToTxt = (obj: PlainObject): string => {
  if (Object.keys(obj).length === 0) return '""';

  const stringifyValue = (val: unknown): string => {
    if (val === null || val === undefined) return 'null';
    if (isObj(val)) return `"${objToTxt(val)}"`;
    if (typeof val === 'string') return `"${val}"`;
    return String(val);
  };

  return Object.entries(obj)
    .map(([key, value]) => `${key}:${stringifyValue(value)}`)
    .join(', ');
};

/**
 * Quotes string values and recursively processes arrays/objects, applying the
 * same quoting to every value. `null`/`undefined` become the string `'Object:null'`.
 * Useful for preparing data for display or serialization.
 *
 * @param pVal - The value to quote.
 * @returns Quoted strings or processed objects/arrays.
 */
const toQuote = (pVal: unknown): unknown => {
  if (pVal == null) return 'Object:null';

  if (typeof pVal === 'object') {
    return Array.isArray(pVal)
      ? pVal.map(toQuote)
      : Object.fromEntries(
          Object.entries(pVal as PlainObject).map(([key, value]) => [key, toQuote(value)])
        );
  }

  if (typeof pVal === 'string') {
    return pVal.includes('"') ? pVal : `"${pVal}"`;
  }

  return pVal;
};

export { deepFreeze, diffKeys, hasObj, pairsToObject, objToSqlInserLine, objToTxt, toQuote };
