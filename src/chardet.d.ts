// chardet ships no type declarations and @types/chardet does not exist on
// npm. Only one function (`detectFileSync`) is used, in encoding/index.ts —
// see src/ramda.d.ts for the same rationale applied to Ramda.
declare module 'chardet';
