/**
 * @file string/diff.ts
 * @fileoverview Text comparison utilities for detecting word-level similarities and differences.
 * Ideal for linguistic analysis, version tracking, or text validation in JavaScript applications.
 *
 * @module string/diff
 */

/**
 * Finds word groups of a specific length in `text1` that are not found in `text2`.
 *
 * @param text1 - The base text to extract patterns from.
 * @param text2 - The reference text to search for matches.
 * @param length - The number of consecutive words to compare per group.
 * @returns An array of word fragments from `text1` not found in `text2`.
 */
const findUnmatchedPhrases = (text1: string, text2: string, length: number): string[] => {
  const words1 = text1.trim().split(/\s+/);
  if (words1.length < length) return [];

  const differences: string[] = [];

  for (let i = 0; i + length <= words1.length; i++) {
    const fragment = words1.slice(i, i + length).join(' ');
    if (!text2.includes(fragment)) {
      differences.push(fragment);
    }
  }

  return differences;
};

/** Result shape returned by {@link compare}. */
interface CompareResult {
  /** Words or phrases unique to `text1`. */
  differences1: string[];
  /** Words or phrases unique to `text2`. */
  differences2: string[];
  /** Matching fragments found in both strings. */
  coincidences: string[];
}

interface PatternMatch {
  pattern: string;
  start: number;
  len: number;
  index: number;
}

/**
 * Recursively compares two strings at the word level, returning matches and unique segments.
 *
 * @param text1 - The first string to compare.
 * @param text2 - The second string to compare.
 * @returns
 */
const compare = (text1: string, text2: string): CompareResult => {
  const findPattern = (words1: string[], text2: string): PatternMatch | null => {
    const maxLen = words1.length;

    // Genera patrones desde más largos a más cortos
    for (let len = maxLen; len > 0; len--) {
      for (let start = 0; start <= maxLen - len; start++) {
        const pattern = words1.slice(start, start + len).join(' ');
        const index = text2.indexOf(pattern);

        if (index >= 0) {
          return { pattern, start, len, index };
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

/**
 * Returns the trailing difference between two strings.
 * Assumes one is a subsequence of the other and extracts the non-matching suffix.
 *
 * @param strA - One of the strings to compare.
 * @param strB - The other string to compare.
 * @returns The non-matching trailing portion of the longer string.
 */
const getTrailingStringDifference = (strA: string, strB: string): string => {
  /**
   * Extracts the non-matching suffix from the extended string,
   * based on character sequence comparison with the base string.
   *
   * @param base - The shorter or matching base string.
   * @param extended - The longer string to extract from.
   * @returns The suffix of `extended` not present in `base`.
   */
  const extractSuffix = (base: string, extended: string): string => {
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
