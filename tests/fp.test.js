import { describe, it, expect } from 'vitest';
import { debounce, eitherFn, fork, getFnName, getArgNames, pipeEach } from '../src/fp/index.js';

describe('debounce', () => {
  it('should throw an error when invalid arguments are passed', () => {
    expect(() => debounce('string', 200)).toThrow(TypeError);
    expect(() => debounce(() => {}, 'not-a-number')).toThrow(TypeError);
  });

  it('should debounce a function', () => {
    return new Promise((resolve) => {
      let counter = 0;
      const debouncedFn = debounce(() => {
        counter++;
      }, 50);

      debouncedFn();
      debouncedFn();

      setTimeout(() => {
        expect(counter).toBe(1);
        resolve();
      }, 100);
    });
  });
});

describe('eitherFn', () => {
  it('should return the first truthy result', () => {
    const fn1 = (val) => (val > 0 ? val : null);
    const fn2 = (val) => (val <= 0 ? val : null);

    expect(eitherFn(fn1, fn2, -5)).toBe(-5);
    expect(eitherFn(fn1, fn2, 10)).toBe(10);
  });
});

describe('fork', () => {
  it('should apply both functions and merge results', () => {
    const add1 = (val) => val + 1;
    const multiplyBy2 = (val) => val * 2;
    const join = (x, y) => x + y;

    const fn = fork(join, add1, multiplyBy2);
    expect(fn(5)).toBe(16); // (5 + 1) + (5 * 2) = 16
  });
});

describe('getFnName', () => {
  it('should return the name of a named function', () => {
    function testFn() {}
    expect(getFnName(testFn)).toBe('testFn');
  });

  it('should return the variable name for a function assigned to a const', () => {
    const fn = function () {};
    expect(getFnName(fn)).toBe('fn');
  });

  it('should throw error for non-function arguments', () => {
    expect(() => getFnName('not a function')).toThrow(TypeError);
  });
});

describe('getArgNames', () => {
  it('should return parameter names as an array', () => {
    // eslint-disable-next-line no-unused-vars -- fixture inspected by name via reflection, never called
    function testFn(a, b, c) {}
    expect(getArgNames(testFn)).toEqual(['a', 'b', 'c']);
  });

  it('should return an empty array for functions with no parameters', () => {
    function testFn() {}
    expect(getArgNames(testFn)).toEqual([]);
  });

  it('should support default values and rest parameters', () => {
    // eslint-disable-next-line no-unused-vars -- fixture inspected by name via reflection, never called
    function testFn(a, b = 2, ...rest) {}
    expect(getArgNames(testFn)).toEqual(['a', 'b', '...rest']);
  });
});

describe('pipeEach', () => {
  it('should execute all functions in sequence', () => {
    let result = 0;
    const increment = () => {
      result += 1;
    };
    const double = () => {
      result *= 2;
    };

    const fn = pipeEach(increment, double);
    fn();
    expect(result).toBe(2); // 0 + 1 = 1, then 1 * 2 = 2
  });
});
