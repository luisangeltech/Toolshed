# 🧰 Regex Utilities

Advanced utilities for working with regular expressions, especially geared toward analyzing and cleaning text from INI files, SQL scripts, file paths, and RDP configurations. This module is divided into functions that help identify, extract, and manipulate specific patterns in text strings.


## 📦 Main Exports
### `adapter.js`
Utilities to convert text into safe and useful formats for working with regular expressions or object-like structures.

- `toObject(txt: string): string`
    Converts INI-formatted text into a more readable, object-like format.

- `toRegExp(txt: string): string`
    Escapes special characters in a string to safely build regular expressions.

### `cls.js`
Text cleaning and normalization module, organized by input type:

#### `iniFile`
- `removeComments(txt: string): string`
    Removes all comments (inline and block) from the given text.

- `removeComparisonsOutsideHeader(nameFileInHead: string, txt: string): string`
    Removes comparisons that are located outside the header section identified by `nameFileInHead`.

- `removeContentOutsideHeader(nameFileInHead: string, txt: string): string`
    Deletes all content that is not within the header section defined by `nameFileInHead`.

- `removeHeaderlessComparisons(txt: string): string`
    Suppresses comparisons not associated with any header.

#### path
- `removePathUntilExtension(txt: string): string`
    Strips the path from a file, keeping only the name and extension.

- `removeRootFromPath(txt: string): string`
    Removes the root portion of a path, leaving only the relative path.

#### rdp
- `cleanText(txt: string): string`
    General cleaning of text, removing unwanted characters or patterns.

- `removeAfterAbbreviationInObj(txt: string): string`
    Removes content that appears after a specific abbreviation within a text object.

#### sql
- `removeAnsiControlChars(txt: string): string`
    Removes ANSI control characters to avoid formatting issues.

- `removeLineComments(txt: string): string`
    Deletes full-line comments from the text.

- `removeMultilineCommentsRecursively(txt: string): string`
    Recursively removes multiline comments, even if nested or repeated.

- `removeWithNoClauses(txt: string): string`
    Removes "WITH" clauses that are empty or invalid.

#### txt
- `normalizeSpacesInLines(input: string): string`
    Normalizes spaces in each line, leaving only one space between words.

- `removeAmpersands(input: string): string`
    Deletes all ampersand (&) characters from the text.

- `removeEmptyLines(input: string): string`
    Removes empty lines or lines containing only whitespace.

- `removeTabs(input: string): string`
    Removes tab characters from the text.

- `trimEachLine(input: string): string`
    Trims whitespace from the start and end of each line.

### `make.js`
Functions that dynamically generate regular expressions.

- `iniFileSectionByBaseFile(nameFile: string): RegExp`
    Generates a RegExp to identify sections in an INI file based on the base filename.

- `header(nameFile: string): RegExp`
    Builds a RegExp to detect the header of a given file.

- `cmpOutSide(nameFile: string): RegExp`
    Creates a RegExp to detect comparisons outside a file header.

- `outSide(nameFile: string): RegExp`
    Generates a RegExp to capture content outside the main section of a file.

- `isNullWithClause(colName: string): RegExp`
    Returns a RegExp to detect "IS NULL" clauses on a specific column.


### `patterns.js`
Contains precompiled reusable regular expression patterns:

- Patterns for INI section headers, comments, and key-value pairs.
- Patterns for SQL (`--` comments, `/* ... */` blocks, `WITH (NOLOCK)` clauses).
- Path patterns (`file.pathWithoutExtension`, `file.pathRoot`, `file.fileExtension`).
- RDP patterns (`rdp.postAbbreviationSuffix`, etc).
- Patterns for headerless keys in INI files.

### `add.js`
Contains helper functions to add or insert structured content.

- `cmpEnterInHead(txt: string): string`
    Inserts a blank line before every INI section header that is immediately followed by a `key=value` line, so adjacent sections can be matched individually.


## 📁 Structure

```bash
regex/
├── adapter.js   # Converts inputs (like strings or INI formats) into RegExp or object structures.
├── cls.js       # Utility functions for cleaning and transforming text in INI, SQL, paths, and RDP.
├── make.js      # Dynamic RegExp builder, especially for INI and SQL.
├── patterns.js  # Precompiled RegExp patterns reused across the module.
├── add.js       # Helper operations for inserting or preparing content for structured comparison.

```

## 🔍 Use Cases
- Clean RDP or INI configurations before analysis.
- Normalize SQL scripts for structured comparison.
- Dynamically generate RegExps based on file/base/section.
- Safely convert arbitrary input into RegExp.

## 📚 Dependencies

> [Ramda](https://ramdajs.com/): Functional utilities for composition, filtering, and mapping.

## 🛠️ Maintenance

- Highly modular: each file has a specific responsibility.
- Makes it easy to extend the pattern system.
- Uses safely escaped regular expressions.

## ✍️ Author
This module was built to facilitate comparison operations, parsing, and structured analysis on INI, SQL, or file path inputs. Highly useful in environments requiring pre-cleaning for diffs, audits, or automation.
