import { describe, it, expect } from 'vitest';
import {
    deepFreeze,
    diffKeys,
    hasObj,
    pairsToObject,
    isObj,
    objToSqlInserLine,
    objToTxt,
    toQuote
 } from '../src/objects/index.js';


describe('deepFreeze', () => {
  it('debe congelar un objeto simple', () => {
    const obj = { a: 1, b: 2 };
    deepFreeze(obj);
    expect(Object.isFrozen(obj)).toBe(true);
    expect(Object.isFrozen(obj.a)).toBe(true);
    expect(Object.isFrozen(obj.b)).toBe(true);
  });

  it('debe congelar un objeto con objetos anidados', () => {
    const obj = { a: 1, b: { c: 2 } };
    deepFreeze(obj);
    expect(Object.isFrozen(obj)).toBe(true);
    expect(Object.isFrozen(obj.b)).toBe(true);
    expect(Object.isFrozen(obj.b.c)).toBe(true);
  });
});

describe('diffKeys', () => {
  it('debe devolver las claves distintas u omitidas', () => {
    const result = diffKeys({ a: 1, b: 2 }, { a: 1, c: 3 });
    expect(result).toEqual(['c', 'b']);
  });
});

describe('hasObj', () => {
  it('debe devolver true si el objeto tiene un objeto anidado', () => {
    const obj = { a: 1, b: { c: 2 } };
    expect(hasObj(obj)).toBe(true);
  });

  it('debe devolver false si el objeto no tiene objetos anidados', () => {
    const obj = { a: 1, b: 2 };
    expect(hasObj(obj)).toBe(false);
  });
});

describe('pairsToObject', () => {
  it('debe convertir un array de pares en un objeto', () => {
    const array = ['a', 1, 'b', 2];
    const result = pairsToObject(array);
    expect(result).toEqual({ a: 1, b: 2 });
  });

  it('debe devolver el objeto sin cambios si ya es un objeto', () => {
    const obj = { a: 1, b: 2 };
    const result = pairsToObject(obj);
    expect(result).toEqual(obj);
  });
});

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

describe('objToSqlInserLine', () => {
  it('debe convertir un objeto plano en una línea SQL para la tabla dada', () => {
    const obj = { id: 1, name: 'John' };
    const result = objToSqlInserLine('Users', obj);
    expect(result).toBe("INSERT INTO Users (id, name) VALUES (1, 'John');");
  });

  it('debe poder currificarse por tabla', () => {
    const insertIntoUsers = objToSqlInserLine('Users');
    expect(insertIntoUsers({ id: 2, name: 'Jane' })).toBe("INSERT INTO Users (id, name) VALUES (2, 'Jane');");
  });

  it('debe lanzar TypeError si el nombre de tabla no es un string no vacío', () => {
    expect(() => objToSqlInserLine('', { id: 1 })).toThrow(TypeError);
    expect(() => objToSqlInserLine(123, { id: 1 })).toThrow(TypeError);
  });

  it('debe devolver null para estructuras no soportadas', () => {
    const result = objToSqlInserLine('Users', 'not an object');
    expect(result).toBeNull();
  });
});

describe('objToTxt', () => {
  it('debe convertir un objeto en una cadena de texto clave:valor', () => {
    const obj = { a: 1, b: 'test' };
    const result = objToTxt(obj);
    expect(result).toBe('a:1, b:"test"');
  });

  it('debe manejar objetos anidados correctamente', () => {
    const obj = { a: 1, b: { c: 2 } };
    const result = objToTxt(obj);
    expect(result).toBe('a:1, b:"c:2"');
  });
});

describe('toQuote', () => {
  it('debe agregar comillas a una cadena', () => {
    const result = toQuote('Hello');
    expect(result).toBe('"Hello"');
  });

  it('debe devolver "Object:null" para valores nulos', () => {
    const result = toQuote(null);
    expect(result).toBe('Object:null');
  });

  it('debe procesar objetos correctamente', () => {
    const obj = { key: 'value' };
    const result = toQuote(obj);
    expect(result).toEqual({ key: '"value"' });
  });
});
