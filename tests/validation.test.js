import { describe, it, expect } from 'vitest';
import { isObj, isFunction, checkType, tuple } from '../src/validation/index.js';

describe('isObj', () => {
  it('should return true for a plain object', () => {
    const obj = { name: 'John', age: 30 };
    expect(isObj(obj)).toBe(true);
  });

  it('should return false for an array', () => {
    const arr = [1, 2, 3];
    expect(isObj(arr)).toBe(false);
  });

  it('should return false for a null value', () => {
    expect(isObj(null)).toBe(false);
  });

  it('should return false for a function', () => {
    const func = () => {};
    expect(isObj(func)).toBe(false);
  });

  it('should return false for a primitive value', () => {
    expect(isObj('string')).toBe(false);
  });
});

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

describe('checkType', () => {
  it('should return the value if it matches the type', () => {
    expect(checkType(Number)(42)).toBe(42);
    expect(checkType(String)('hi')).toBe('hi');
  });

  it('should throw TypeError if the value does not match', () => {
    expect(() => checkType(Number)('42')).toThrow(TypeError);
  });

  it('should throw TypeError if type is not a constructor function', () => {
    expect(() => checkType(null)(1)).toThrow(TypeError);
  });
});

describe('tuple', () => {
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
