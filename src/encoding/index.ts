/**
 * @file encoding/index.ts
 * @fileoverview Data encoding and decoding utilities.
 * Supports transformations such as Base64, UTF-8, hexadecimal, and other formats.
 *
 * @module encoding
 */

import chardet from 'chardet';
import * as fs from 'fs';
import iconv from 'iconv-lite';

/**
 * Decodes a Base64 encoded string.
 * @param b64 - The Base64 string to decode.
 * @returns The decoded string.
 */
const base64Decode = (b64: string): string => {
  if (typeof b64 !== 'string') {
    throw new TypeError('Expected a Base64 string');
  }
  return Buffer.from(b64, 'base64').toString('utf-8');
};

/**
 * Encodes a string to Base64.
 * @param str - The input string to encode.
 * @returns The Base64 encoded string.
 */
const base64Encode = (str: string): string => {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string');
  }
  return Buffer.from(str, 'utf-8').toString('base64');
};

/**
 * Decodes a string containing HTML numeric entities into plain text.
 * Example: "&#65;&#66;&#67;" → "ABC"
 *
 * @param str - The encoded entity string to decode.
 * @returns The decoded plain text string.
 */
const decodeEntity = (str: string): string =>
  str.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code));

/**
 * Detects the character encoding of a file.
 *
 * @param filePath - Path to the file.
 * @returns Detected encoding.
 */
const detectFileEncoding = (filePath: string): string => chardet.detectFileSync(filePath);

/**
 * Encodes a string into its HTML entity representation.
 * Example: "ABC" → "&#65;&#66;&#67;"
 *
 * @param str - The input string to encode.
 * @returns The encoded HTML entity string.
 */
const encodeEntity = (str: string): string => {
  const result: string[] = [];
  for (let i = str.length - 1; i >= 0; i--) {
    result.unshift(`&#${str.charCodeAt(i)};`);
  }
  return result.join('');
};

/**
 * Reads a file and returns its content using the detected encoding.
 *
 * @param filePath - Path to the file.
 * @returns Decoded text content.
 */
const readFileWithDetectedEncoding = (filePath: string): string => {
  const encoding = detectFileEncoding(filePath);
  return iconv.decode(fs.readFileSync(filePath), encoding);
};

/**
 * Reads a file and returns its content using a specified encoding.
 *
 * @param filePath - Path to the file.
 * @param targetEncoding - Target encoding (e.g., 'utf-8', 'latin1').
 * @returns Decoded content.
 */
const readFileWithEncoding = (filePath: string, targetEncoding: string): string =>
  iconv.decode(fs.readFileSync(filePath), targetEncoding);

export {
  base64Decode,
  base64Encode,
  decodeEntity,
  detectFileEncoding,
  encodeEntity,
  readFileWithDetectedEncoding,
  readFileWithEncoding,
};
