// GENERATED FILE — do not edit directly.
// Source of truth: index.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
import chardet from 'chardet';
import * as fs from 'fs';
import iconv from 'iconv-lite';
const base64Decode = (b64) => {
  if (typeof b64 !== 'string') {
    throw new TypeError('Expected a Base64 string');
  }
  return Buffer.from(b64, 'base64').toString('utf-8');
};
const base64Encode = (str) => {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string');
  }
  return Buffer.from(str, 'utf-8').toString('base64');
};
const decodeEntity = (str) => str.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code));
const detectFileEncoding = (filePath) => chardet.detectFileSync(filePath);
const encodeEntity = (str) => {
  const result = [];
  for (let i = str.length - 1; i >= 0; i--) {
    result.unshift(`&#${str.charCodeAt(i)};`);
  }
  return result.join('');
};
const readFileWithDetectedEncoding = (filePath) => {
  const encoding = detectFileEncoding(filePath);
  return iconv.decode(fs.readFileSync(filePath), encoding);
};
const readFileWithEncoding = (filePath, targetEncoding) =>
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
