// GENERATED FILE — do not edit directly.
// Source of truth: files.ts (this file is produced by stripping TypeScript
// types from it). Regenerate with `npm run build` once TypeScript tooling
// is installed; see ROADMAP.md §4 for the migration plan.
import * as fs from 'fs';
import * as path from 'path';
import * as R from 'ramda';
const checkAndCreateFile = (file) => {
  if (fs.existsSync(file)) {
    return {
      file,
      status: 'Exist',
    };
  } else {
    fs.writeFileSync(file, '', 'latin1');
    return {
      file,
      status: 'Created',
    };
  }
};
const deleteIfEmpty = (file) => {
  if (!fs.readFileSync(file).toString()) {
    console.log('Delete:', path.basename(file));
    fs.unlinkSync(file);
    return true;
  }
  return false;
};
const existsAndIsFile = R.curry((file) => {
  return fs.existsSync(file) && isFile(file);
});
const filterFilesByExt = R.curry((extensions, files) =>
  files.filter((x) => extensions.includes(path.extname(x)))
);
const isFile = (file) => fs.statSync(file).isFile();
const readFile = async (filePath) => fs.promises.readFile(filePath, 'utf-8');
const writeFile = async (filePath, data) => {
  return new Promise((resolve, reject) => {
    fs.writeFile(filePath, data, 'utf-8', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};
const withSuffix = R.curry((suffix, dir, file) =>
  path.join(dir, path.basename(file).replace(/\.[^.]+$/, suffix))
);
const withSuffixCheckAndCreate = R.curry((suffix, dir, file) =>
  checkAndCreateFile(withSuffix(suffix, dir, file))
);
export {
  checkAndCreateFile,
  deleteIfEmpty,
  existsAndIsFile,
  filterFilesByExt,
  isFile,
  readFile,
  withSuffix,
  withSuffixCheckAndCreate,
  writeFile,
};
