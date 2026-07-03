// GENERATED FILE — do not edit directly.
// Source of truth: diff.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
const findUnmatchedPhrases = (text1, text2, length) => {
  const words1 = text1.trim().split(/\s+/);
  if (words1.length < length) return [];
  const differences = [];
  for (let i = 0; i + length <= words1.length; i++) {
    const fragment = words1.slice(i, i + length).join(' ');
    if (!text2.includes(fragment)) {
      differences.push(fragment);
    }
  }
  return differences;
};
const compare = (text1, text2) => {
  const findPattern = (words1, text2) => {
    const maxLen = words1.length;
    for (let len = maxLen; len > 0; len--) {
      for (let start = 0; start <= maxLen - len; start++) {
        const pattern = words1.slice(start, start + len).join(' ');
        const index = text2.indexOf(pattern);
        if (index >= 0) {
          return {
            pattern,
            start,
            len,
            index,
          };
        }
      }
    }
    return null;
  };
  if (text1.length === 0 || text2.length === 0) {
    return {
      differences1: text1 ? [text1] : [],
      differences2: text2 ? [text2] : [],
      coincidences: [],
    };
  }
  const words1 = text1.split(' ');
  const match = findPattern(words1, text2);
  if (!match) {
    return {
      differences1: [text1],
      differences2: [text2],
      coincidences: [],
    };
  }
  const { pattern, start, len, index } = match;
  const before1 = words1.slice(0, start).join(' ');
  const after1 = words1.slice(start + len).join(' ');
  const before2 = text2.slice(0, index).trim();
  const after2 = text2.slice(index + pattern.length).trim();
  const diffBefore = compare(before1, before2);
  const diffAfter = compare(after1, after2);
  return {
    differences1: [...diffBefore.differences1, ...diffAfter.differences1],
    differences2: [...diffBefore.differences2, ...diffAfter.differences2],
    coincidences: [...diffBefore.coincidences, pattern, ...diffAfter.coincidences],
  };
};
const getTrailingStringDifference = (strA, strB) => {
  const extractSuffix = (base, extended) => {
    const baseChars = base.split('');
    const extendedChars = extended.split('');
    let index = 0;
    for (const char of baseChars) {
      if (extendedChars[index] === char) {
        extendedChars.splice(index, 1);
      } else {
        index += 1;
      }
    }
    if (index > 0) {
      extendedChars.splice(index);
    }
    return extendedChars.join('');
  };
  return strA.length < strB.length ? extractSuffix(strA, strB) : extractSuffix(strB, strA);
};
export { findUnmatchedPhrases, compare, getTrailingStringDifference };
