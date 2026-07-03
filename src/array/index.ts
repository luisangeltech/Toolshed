/**
 * @file array/index.ts
 * @fileoverview Utility functions for working with arrays.
 * Includes tools for comparing, filtering, finding differences, and analyzing array contents.
 *
 * @module array
 */

/**
 * Splits an array into chunks of a given size.
 * @param array - The array to split.
 * @param size - The maximum size of each chunk.
 * @returns An array of chunks (sub-arrays).
 */
const chunk = <T>(array: T[], size: number): T[][] => {
  if (size <= 0) {
    throw new Error('Size must be a positive number.');
  }
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * Returns the symmetric difference between two arrays: values present in
 * only one of the two inputs. Values are compared and returned as string
 * keys (they go through a plain-object accumulator internally), so
 * `symmetricDifference([1, 2], [2, 3])` returns `['1', '3']`, not `[1, 3]`.
 * Example: symmetricDifference(['a', 'b'], ['a', 'b', 'c']) => ['c']
 *
 * @param arr1
 * @param arr2
 * @returns
 */
const symmetricDifference = (arr1: unknown[], arr2: unknown[]): string[] => {
  const seen: Record<string, boolean> = {};
  const result: string[] = [];

  for (const item of arr1) {
    seen[String(item)] = true;
  }

  for (const item of arr2) {
    const key = String(item);
    if (seen[key]) {
      delete seen[key];
    } else {
      seen[key] = true;
    }
  }

  for (const key in seen) {
    result.push(key);
  }

  return result;
};

/**
 * Checks whether an object contains at least one array among its direct
 * (own, enumerable) property values.
 *
 * @param objEntry - The object to inspect.
 * @returns
 */
const hasArray = (objEntry: Record<string, unknown>): boolean =>
  Object.values(objEntry).some(Array.isArray);

/**
 * Remove all falsy values from an array.
 * @param arr - The input array to filter.
 * @returns New array with falsy values removed.
 */
const removeAllFalsy = <T>(arr: T[]): T[] => arr.filter(Boolean);

/**
 * Returns a new array containing only the unique values from the input array.
 * @param array - The array to filter for unique values.
 * @returns A new array with duplicates removed.
 */
const unique = <T>(array: T[]): T[] => Array.from(new Set(array));

export { chunk, symmetricDifference, hasArray, removeAllFalsy, unique };
