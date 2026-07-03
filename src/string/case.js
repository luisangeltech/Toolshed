// GENERATED FILE — do not edit directly.
// Source of truth: case.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
const wordSplit = /[ _-]+|(?<=[a-z])(?=[A-Z])|(?<=[A-Za-z])(?=\d)|(?<=\d)(?=[A-Za-z])/;
const camelCase = (str) => {
  return str
    .split(wordSplit)
    .filter(Boolean)
    .map((word, index) =>
      index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join('');
};
const capitalize = (str) => {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string');
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
};
const kebabCase = (str) => {
  return str
    .split(wordSplit)
    .filter(Boolean)
    .map((word) => word.toLowerCase())
    .join('-');
};
export { camelCase, capitalize, kebabCase };
