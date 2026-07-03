# 🧰 String Utilities

Funciones utilitarias para el análisis y comparación de textos a nivel de palabras en JavaScript. Este módulo es ideal para análisis lingüísticos, seguimiento de versiones o validación de texto.

Internamente se divide en dos responsabilidades, con un único barrel público (`index.js`):

- **`case.js`** — conversión de formato: `camelCase`, `capitalize`, `kebabCase`.
- **`diff.js`** — comparación/diff de texto: `compare`, `findUnmatchedPhrases`, `getTrailingStringDifference`.

## 🧩 Funciones Disponibles

### `camelCase(str)`

Convierte una cadena de texto a formato camelCase.

```js
camelCase('hola mundo');
// → 'holaMundo'
```

---

### capitalize(str)

Capitaliza la primera letra de una cadena.

```js
capitalize('hola');
// → 'Hola'
```

---

### findUnmatchedPhrases(text1, text2, length)

Encuentra grupos de palabras de longitud length en text1 que no aparecen en text2.

```js
findUnmatchedPhrases('hola mundo grande', 'hola mundo', 2);
// → ['mundo grande']
```

---

### compare(text1, text2)

Compara recursivamente dos textos a nivel de frases, retornando coincidencias y segmentos únicos en ambos textos.

```js
compare('hola mundo grande', 'hola planeta grande');
// → {
//      differences1: ['mundo'],
//      differences2: ['planeta'],
//      coincidences: ['hola', 'grande']
//    }
```

---

### getTrailingStringDifference(strA, strB)

Extrae la diferencia final (sufijo no coincidente) entre dos cadenas, asumiendo que una es subsecuencia de la otra.

```js
getTrailingStringDifference('hola mundo', 'hola mundo grande');
// → ' grande'
```

---

### kebabCase(str)

Convierte una cadena a kebab-case (minúsculas separadas por guiones).

```js
kebabCase('Hola Mundo Grande');
// → 'hola-mundo-grande'
```

## 📁 Estructura

```bash
string/
├── case.js
├── diff.js
├── index.js
└── README.md
```

## 🧪 Dependencias

> Ninguna. `wordSplit` (usado por `camelCase`/`kebabCase`) es una constante local de `case.js`.

Este módulo no depende de Ramda.

## 📜 Licencia

© MIT - Utilidades modulares para manipulación y comparación de texto en JavaScript.
