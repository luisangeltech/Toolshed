/**
 * @file internal/reflect.js
 * @fileoverview Function-introspection helpers. Internal support module for `fp/` —
 * not part of the public API surface, isolated here so bundlers can tree-shake the
 * `@babel/parser` dependency for consumers who never touch introspection.
 *
 * @module internal/reflect
 */
import parser from '@babel/parser';
import { isFunction } from '../validation/index.js';

/**
 * Gets the function name.
 * @param {Function} func The function whose name to retrieve.
 * @returns {string} The name of the function, or an empty string if it is an anonymous function.
 */
const getFnName = (func) => {
  if (!isFunction(func)) throw new TypeError('"func" must be a function.');

  // ECMAScript 2015
  if (func.name) {
    return func.name;
  }

  // Old-fashioned way
  const fnStr = func.toString().substr('function '.length);
  const result = fnStr.substr(0, fnStr.indexOf('('));
  return result;
};

/**
 * Gets the function parameter names as an Array.
 * Usage example:
 *    getArgNames(function (a, b = 2, ...rest) {})); //=> ['a', 'b', '...rest']
 *    getArgNames(({ x, y }) => x + y); //=> ['{x, y}']
 *    getArgNames(([a, b]) => a + b); //=> ['[a, b]']
 *    getArgNames((a, { b, c = 3 }) => a + b + c) => ['a', '{b, c}']
 * @param {Function} func The function whose parameters to extract.
 * @returns {Array} An ordered array of string with the parameters names, or an empty array if the function has no parameters.
 */
function getArgNames(fn) {
  const code = fn.toString();
  const ast = parser.parse(`(${code})`, {
    sourceType: 'unambiguous',
    plugins: ['jsx'],
  });

  const params =
    ast.program.body[0].expression.params || // funciones normales y flecha
    ast.program.body[0].declarations?.[0]?.init?.params; // para declaraciones const x = (a,b)=>{}

  const extract = (param) => {
    switch (param.type) {
      case 'Identifier':
        return param.name;
      case 'AssignmentPattern':
        return extract(param.left);
      case 'RestElement':
        return '...' + extract(param.argument);
      case 'ObjectPattern':
        return (
          '{' + param.properties.map((p) => p.key?.name || p.argument?.name || '?').join(', ') + '}'
        );
      case 'ArrayPattern':
        return (
          '[' +
          param.elements.map((e) => extract(e || { type: 'Identifier', name: '?' })).join(', ') +
          ']'
        );
      default:
        return '?';
    }
  };

  return params.map(extract);
}

export { getFnName, getArgNames };
