import fs from 'fs';
import path from 'path';
import * as R from 'ramda';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import {
  createFolder,
  existsAndIsDirectory,
  isDirectory,
  resolveFilePaths,
  getFiles,
  getFilesExcluding,
  getFilteredFiles,
  getFilteredFilesExcluding,
  listFiles,
  resolveFilePath,
} from '../src/folders/index'; // Ajusta según tu estructura

describe('createFolder', () => {
  beforeEach(() => {
    vi.spyOn(fs, 'existsSync');
    vi.spyOn(fs, 'statSync');
    vi.spyOn(fs.promises, 'mkdir').mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create a folder if it does not exist', async () => {
    fs.existsSync.mockReturnValue(false);
    fs.statSync.mockReturnValue({ isDirectory: () => false });

    await createFolder('__tests__');

    expect(fs.promises.mkdir).toHaveBeenCalledWith('__tests__', { recursive: true });
  });

  it('should not create folder if it already exists', async () => {
    fs.existsSync.mockReturnValue(true);
    fs.statSync.mockReturnValue({ isDirectory: () => true });

    await createFolder('__tests__');

    expect(fs.promises.mkdir).not.toHaveBeenCalled();
  });
});

describe('isDirectory', () => {
  beforeEach(() => {
    vi.spyOn(fs, 'statSync');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns true if path is a directory', () => {
    fs.statSync.mockReturnValue({ isDirectory: () => true });
    expect(isDirectory('/some/path')).toBe(true);
  });

  it('returns false if path is not a directory', () => {
    fs.statSync.mockReturnValue({ isDirectory: () => false });
    expect(isDirectory('/some/file.txt')).toBe(false);
  });
});

describe('existsAndIsDirectory', () => {
  beforeEach(() => {
    vi.spyOn(fs, 'existsSync');
    vi.spyOn(fs, 'statSync');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns true if path exists and is directory', () => {
    fs.existsSync.mockReturnValue(true);
    fs.statSync.mockReturnValue({ isDirectory: () => true });
    expect(existsAndIsDirectory('/some/dir')).toBe(true);
  });

  it('returns false if path exists but is not directory', () => {
    fs.existsSync.mockReturnValue(true);
    fs.statSync.mockReturnValue({ isDirectory: () => false });
    expect(existsAndIsDirectory('/some/file.txt')).toBe(false);
  });

  it('returns false if path does not exist', () => {
    fs.existsSync.mockReturnValue(false);
    expect(existsAndIsDirectory('/non/existent/path')).toBe(false);
  });
});

describe('resolveFilePath', () => {
  it('correctly resolves file path', () => {
    const directory = '/my/dir';
    const fileName = 'file.txt';
    const resolved = resolveFilePath(directory, fileName);
    expect(resolved).toBe(path.resolve(directory, fileName));
  });
});

describe('resolveFilePaths', () => {
  it('throws error if files is not array', () => {
    expect(() => resolveFilePaths('/dir', null)).toThrow(TypeError);
    expect(() => resolveFilePaths('/dir', 'not-an-array')).toThrow(TypeError);
  });

  it('returns resolved paths for array of file names', () => {
    const directory = '/my/dir';
    const files = ['a.txt', 'b.txt'];
    const results = resolveFilePaths(directory, files);
    expect(results).toEqual(files.map(f => path.resolve(directory, f)));
  });
});

describe('getFiles', () => {
  beforeEach(() => {
    vi.spyOn(fs, 'existsSync');
    vi.spyOn(fs, 'readdirSync');
    vi.spyOn(fs, 'statSync');
    vi.spyOn(fs, 'readdirSync');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('throws if directory does not exist', () => {
    fs.existsSync.mockReturnValue(false);
    expect(() => getFiles('/non/existent')).toThrow(/does not exist/);
  });

  it('throws if readdirSync does not return array', () => {
    fs.existsSync.mockReturnValue(true);
    fs.readdirSync.mockReturnValue(null);
    expect(() => getFiles('/some/dir')).toThrow(/Expected fs.readdirSync to return an array/);
  });

  it('returns only files, filtering out directories', () => {
    const directory = '/some/dir';
    const files = ['file1.txt', 'dir1'];
    fs.existsSync.mockReturnValue(true);
    fs.readdirSync.mockReturnValue(files);

    // Spy resolveFilePath - use real implementation, but to be safe:
    // Just test real implementation since it uses path.resolve
    vi.spyOn(path, 'resolve').mockImplementation((d, f) => `${d}/${f}`);

    // Mock statSync so only 'file1.txt' is file, 'dir1' is not
    fs.statSync.mockImplementation((filePath) => {
      return {
        isFile: () => filePath.endsWith('file1.txt'),
        isDirectory: () => filePath.endsWith('dir1')
      };
    });

    const result = getFiles(directory);

    expect(result).toEqual([`${directory}/file1.txt`]);
  });
});


describe('getFilesExcluding', () => {
  it('returns files excluding the specified names', () => {
    const testDir = path.resolve(__dirname, '__tests__'); // usa la carpeta real de tests
    const namesToOmit = [
      path.join(testDir, 'file1.txt'),
      path.join(testDir, 'ignore.me'),
    ];

    const files = getFilesExcluding(testDir, namesToOmit);

    // Aquí esperamos que no estén los omitidos, pero sí los demás
    expect(files).toEqual(
      expect.arrayContaining([
        path.join(testDir, 'file2.txt'),
        path.join(testDir, 'file3.txt'),
      ])
    );

    // Y que no contenga los omitidos
    namesToOmit.forEach(file => {
      expect(files).not.toContain(file);
    });
  });
});


describe('getFilteredFiles', () => {
  it('returns only files with the specified extensions', () => {
    const testDir = path.resolve(__dirname, '__tests__');

    // Para el test: extensiones a filtrar
    const extensions = ['.txt', '.md'];

    // Asumimos que getFiles devuelve todos los archivos del directorio:
    // ej: ['/.../file1.txt', '/.../file2.txt', '/.../file3.txt', '/.../ignore.me', '/.../README.md']

    // Ejecutamos la función con curry (o directamente si ya está curried)
    const filteredFiles = getFilteredFiles(extensions)(testDir);

    // Esperamos que incluya solo archivos .txt y .md
    filteredFiles.forEach(file => {
      expect(extensions).toContain(path.extname(file));
    });

    // Esperamos que contenga archivos conocidos con esas extensiones
    expect(filteredFiles).toEqual(
      expect.arrayContaining([
        path.join(testDir, 'file1.txt'),
        path.join(testDir, 'file2.txt'),
        path.join(testDir, 'file3.txt'),
        path.join(testDir, 'README.md'),
      ])
    );

    // Y que NO contenga archivos con otras extensiones
    filteredFiles.forEach(file => {
      expect(['.txt', '.md']).toContain(path.extname(file));
    });
  });
});


describe('getFilteredFilesExcluding', () => {
  it('returns filtered files by extensions excluding specified names', () => {
    const testDir = path.resolve(__dirname, '__tests__');
    const extensions = ['.txt', '.md'];

    // Archivos que queremos omitir (rutas absolutas)
    const namesToOmit = [
      path.join(testDir, 'file2.txt'),
      path.join(testDir, 'README.md')
    ];

    // Ejecutamos la función (curried)
    const result = getFilteredFilesExcluding(testDir, extensions, namesToOmit);

    // Todos los archivos devueltos deben tener extensión permitida
    result.forEach(file => {
      expect(extensions).toContain(path.extname(file));
    });

    // Los archivos omitidos NO deben estar en el resultado
    namesToOmit.forEach(omitFile => {
      expect(result).not.toContain(omitFile);
    });

    // Los archivos restantes sí deben estar en el resultado (por ejemplo, file1.txt y file3.txt)
    expect(result).toEqual(
      expect.arrayContaining([
        path.join(testDir, 'file1.txt'),
        path.join(testDir, 'file3.txt'),
      ])
    );
  });
});


describe('listFiles', () => {
  it('returns only files from directory', async () => {
    const testDir = path.resolve(__dirname, '__tests__');
    
    const files = await listFiles(testDir);

    // Archivos esperados (que sabemos están ahí)
    const expectedFiles = ['file1.txt', 'file2.txt', 'file3.txt', 'ignore.me', 'README.md'];

    // Comprobamos que todos los archivos esperados están en el resultado
    expectedFiles.forEach(file => {
      expect(files).toContain(file);
    });

    // Comprobamos que no hay directorios (podrías ajustar si hay alguno)
    files.forEach(file => {
      expect(typeof file).toBe('string');
      expect(file).not.toMatch(/\/$/); // No debería haber slash final
    });
  });
});


describe('resolveFilePath', () => {
  it('resolves a file path correctly', () => {
    const directory = '/some/dir';
    const fileName = 'file.txt';

    const resolvedPath = resolveFilePath(directory)(fileName);
    // o también puedes usar resolveFilePath(directory, fileName);

    expect(resolvedPath).toBe(path.resolve(directory, fileName));
  });

  it('works with currying and partial application', () => {
    const directory = '/another/dir';
    const resolver = resolveFilePath(directory);
    const fileName = 'image.png';

    expect(resolver(fileName)).toBe(path.resolve(directory, fileName));
  });
});