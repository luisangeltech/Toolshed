// GENERATED FILE — do not edit directly.
// Source of truth: index.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
const chunk = (array, size) => {
  if (size <= 0) {
    throw new Error('Size must be a positive number.');
  }
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};
const symmetricDifference = (arr1, arr2) => {
  const seen = {};
  const result = [];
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
const hasArray = (objEntry) => Object.values(objEntry).some(Array.isArray);
const removeAllFalsy = (arr) => arr.filter(Boolean);
const unique = (array) => Array.from(new Set(array));
export { chunk, symmetricDifference, hasArray, removeAllFalsy, unique };
