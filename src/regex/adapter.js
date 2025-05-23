/**
 * @file regex/adapter.js
 * @fileoverview Utility functions to adapt or convert strings to regular expressions,
 * or to structured formats for use with pattern-based operations.
 *
 * This module is useful for transforming inputs (such as raw strings or simple configs)
 * into formats that are safe and optimized for pattern matching using RegExp.
 * 
 * @module regex.adapter
 */

/**
 * Converts INI-style text to object-like format.
 * Replaces '=' with ':', handles brackets, slashes, and removes unwanted characters.
 *
 * @param {string} txt - The input text in INI format.
 * @returns {string} The converted text in object-like format.
 *
 * @example
 * // returns 'config.ini:Database\nhost: localhost\nport: 3306'
 * toObject('[config.ini/Database]\nhost=localhost\nport=3306');
 */
/**
 * Converts INI-style text to a more object-like format.
 * Transforms section headers and key-value pairs to a cleaner representation.
 *
 * @param {string} txt - The input text in INI format.
 * @returns {string} The converted text.
 *
 * @example
 * toObject('[config.ini/Database]\nhost=localhost\nport=3306')
 * // returns 'config.ini:Database\nhost: localhost\nport: 3306'
 */
const toObject = (txt) => {
    return txt
        .split('\n')
        .map(line => {
            // Handle section headers like [config.ini/Database]
            const sectionMatch = line.match(/^\[(.+)\]$/);
            if (sectionMatch) {
                return sectionMatch[1]; // keep the inner part, e.g., "config.ini/Database"
            }

            // Convert key=value to key: value
            const keyValueMatch = line.match(/^([^=]+)=(.+)$/);
            if (keyValueMatch) {
                return `${keyValueMatch[1].trim()}: ${keyValueMatch[2].trim()}`;
            }

            // Return line as-is (empty or non-matching)
            return line.trim();
        })
        .filter(Boolean) // Remove empty lines
        .join('\n');
}

/**
 * Escapes special characters in a string for use in regular expressions.
 * Replaces characters like `\`, `[`, `]`, `(`, `)`, `{`, `}`, `+`, `*`, `$`, `.` and others.
 *
 * @param {string} txt - The string to escape for regex.
 * @returns {string} The escaped string, ready for use in regular expressions.
 *
 * @example
 * // returns '\\[MySection\\]'
 * toRegExp('[MySection]');
 */
const toRegExp = (txt) => txt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export {
    toObject,
    toRegExp
};