// GENERATED FILE — do not edit directly.
// Source of truth: index.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
import * as R from 'ramda';
import { hasArray } from '../array/index.js';
import { isObj } from '../validation/index.js';
const deepFreeze = (obj) => {
  if (isObj(obj) && !Object.isFrozen(obj)) {
    Object.keys(obj).forEach((name) => deepFreeze(obj[name]));
    Object.freeze(obj);
  }
  return obj;
};
function diffKeys(obj1, obj2) {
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
const hasObj = (objEntry) => Object.values(objEntry).some(isObj);
const hasntArray = (val) => !hasArray(val);
const hasntObj = (val) => !hasObj(val);
const pairsToObject = (entry) => {
  if (isObj(entry)) return entry;
  if (Array.isArray(entry)) {
    if (entry.length === 0) return {};
    if (entry.some(Array.isArray)) {
      return entry.map(pairsToObject);
    }
    const result = {};
    for (let i = 0; i < entry.length; i += 2) {
      const rawKey = entry[i];
      const key = typeof rawKey === 'string' ? rawKey.replace(/"/g, '') : rawKey;
      result[key] = i + 1 < entry.length ? entry[i + 1] : '""';
    }
    return result;
  }
  return entry;
};
const objToSqlInserLine = R.curry((tableName, obj) =>
  (function (tableName, obj) {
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
      R.map((x) => {
        let newval;
        if (typeof x == 'object')
          if (x == null) newval = 'null';
          else newval = "'" + R.replace(/\n/g, ', ', objToTxt(x)) + "'";
        else if (typeof x == 'string') newval = "'" + x + "'";
        else newval = x;
        return newval;
      }),
      R.valuesIn,
      R.join(', '),
      R.replace(/$/g, ');')
    );
    const toLine = (obj) => getHead(obj) + getBody(obj);
    const get = (obj) => {
      if (typeof obj == 'object' && obj !== null && !R.isEmpty(obj) && !R.isNil(obj))
        if (Array.isArray(obj) && (hasArray(obj) || hasObj(obj))) return R.uniq(R.map(get, obj));
        else if (isObj(obj)) return toLine(obj);
        else if (Array.isArray(obj) && (hasntArray(obj) || hasntObj(obj)))
          return toLine(pairsToObject(obj));
        else return null;
      else return null;
    };
    return get(obj);
  })(tableName, obj)
);
const objToTxt = (obj) => {
  if (Object.keys(obj).length === 0) return '""';
  const stringifyValue = (val) => {
    if (val === null || val === undefined) return 'null';
    if (isObj(val)) return `"${objToTxt(val)}"`;
    if (typeof val === 'string') return `"${val}"`;
    return String(val);
  };
  return Object.entries(obj)
    .map(([key, value]) => `${key}:${stringifyValue(value)}`)
    .join(', ');
};
const toQuote = (pVal) => {
  if (pVal == null) return 'Object:null';
  if (typeof pVal === 'object') {
    return Array.isArray(pVal)
      ? pVal.map(toQuote)
      : Object.fromEntries(Object.entries(pVal).map(([key, value]) => [key, toQuote(value)]));
  }
  if (typeof pVal === 'string') {
    return pVal.includes('"') ? pVal : `"${pVal}"`;
  }
  return pVal;
};
export { deepFreeze, diffKeys, hasObj, pairsToObject, objToSqlInserLine, objToTxt, toQuote };
