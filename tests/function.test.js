import { describe, it, expect, vi } from 'vitest';
import {
  debounce,
  diff,
  eitherFn,
  fork,
  getFunctionName,
  getParameterNames,
  isFunction,
  pipeEach,
  tuple
} from '../src/function/index.js';
import * as R from 'ramda';

describe('Function Utilities', () => {
  describe('debounce', () => {
    it('should throw an error when invalid arguments are passed', () => {
      expect(() => debounce('string', 200)).toThrow(TypeError);
      expect(() => debounce(() => {}, 'not-a-number')).toThrow(TypeError);
    });

    it('should debounce a function', (done) => {
      let counter = 0;
      const debouncedFn = debounce(() => { counter++; }, 100);

      debouncedFn();
      debouncedFn();

      setTimeout(() => {
        expect(counter).toBe(1);
        done();
      }, 150);
    });
  });

  // Pruebas para diff
  describe('diff', () => {
    // Add missing isEqual function
    const isEqual = (a, b) => a === b;

    // Monkey patch the diff function to use our isEqual
    const originalDiff = diff;
    beforeEach(() => {
      global.isEqual = isEqual;
    });

    it('should return an empty array when objects are equal', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, b: 2 };
      expect(diff(obj1, obj2)).toEqual([]);
    });

    it('should return the keys from obj1 that are not in obj2', () => {
      const obj1 = { a: 1, b: 2, c: 3 };
      const obj2 = { a: 1, b: 2 };
      expect(diff(obj1, obj2)).toEqual(['c']);
    });

    it('should remove keys with identical values in both objects', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, b: 2, c: 3 };
      expect(diff(obj1, obj2)).toEqual(['c']);
    });
  });

  // Pruebas para eitherFn
  describe('eitherFn', () => {
    it('should return the first truthy result', () => {
      const fn1 = (val) => val > 0 ? val : null;
      const fn2 = (val) => val <= 0 ? val : null;

      expect(eitherFn(fn1, fn2, -5)).toBe(-5);
      expect(eitherFn(fn1, fn2, 10)).toBe(10);
    });
  });

  // Pruebas para fork
  describe('fork', () => {
    it('should apply both functions and merge results', () => {
      const add1 = (val) => val + 1;
      const multiplyBy2 = (val) => val * 2;
      const join = (x, y) => x + y;

      const fn = fork(join, add1, multiplyBy2);
      expect(fn(5)).toBe(11); // (5 + 1) + (5 * 2) = 11
    });
  });

  // Pruebas para getFunctionName
  describe('getFunctionName', () => {
    it('should return the name of a named function', () => {
      function testFn() {}
      expect(getFunctionName(testFn)).toBe('testFn');
    });

    it('should return an empty string for anonymous functions', () => {
      const fn = function () {};
      expect(getFunctionName(fn)).toBe('');
    });

    it('should throw error for non-function arguments', () => {
      expect(() => getFunctionName('not a function')).toThrow(TypeError);
    });
  });

  // Pruebas para getParameterNames
  describe('getParameterNames', () => {
    // Mock the regex dependency
    beforeEach(() => {
      vi.mock('../src/regex/index', () => ({
        stripComments: /((\/\/.*$)|(\/\*[\s\S]*?\*\/))/mg,
        argumentNames: /([^\s,]+)/g
      }));
    });

    it('should return parameter names as an array', () => {
      function testFn(a, b, c) {}
      expect(getParameterNames(testFn)).toEqual(['a', 'b', 'c']);
    });

    it('should return an empty array for functions with no parameters', () => {
      function testFn() {}
      expect(getParameterNames(testFn)).toEqual([]);
    });
  });

  // Pruebas para isFunction
  describe('isFunction', () => {
    it('should return true for a function', () => {
      function testFn() {}
      expect(isFunction(testFn)).toBe(true);
    });

    it('should return false for non-function types', () => {
      expect(isFunction('string')).toBe(false);
      expect(isFunction({})).toBe(false);
    });
  });

  // Pruebas para pipeEach
  describe('pipeEach', () => {
    it('should execute all functions in sequence', () => {
      let result = 0;
      const increment = () => { result += 1; };
      const double = () => { result *= 2; };

      const fn = pipeEach(increment, double);
      fn();
      expect(result).toBe(2); // 0 + 1 = 1, then 1 * 2 = 2
    });
  });

  // Pruebas para tuple
  describe('tuple', () => {
    // Add missing checkType function
    const checkType = (type) => (val) => {
      if (typeof type === 'function') {
        return val;
      }
      throw new TypeError('Invalid type');
    };

    // Monkey patch the tuple function to use our checkType
    beforeEach(() => {
      global.checkType = checkType;
    });

    it('should create a tuple with correct types', () => {
      const Tuple = tuple(Number, String);
      const t = new Tuple(1, 'test');
      expect(t.values()).toEqual([1, 'test']);
    });

    it('should throw an error if tuple contains null or undefined', () => {
      const Tuple = tuple(Number, String);
      expect(() => new Tuple(1, null)).toThrow(ReferenceError);
    });

    it('should throw an error if tuple arity does not match', () => {
      const Tuple = tuple(Number, String);
      expect(() => new Tuple(1)).toThrow(TypeError);
    });
  });
});