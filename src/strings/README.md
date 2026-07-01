# 🧰 String Utilities

Funciones utilitarias para el análisis y comparación de textos a nivel de palabras en JavaScript. Este módulo es ideal para análisis lingüísticos, seguimiento de versiones o validación de texto.

- Convertir cadenas a camelCase (`camelCase`)
- Capitalizar la primera letra de una cadena (`capitalize`)
- Encontrar fragmentos únicos en un texto comparado con otro (`findUnmatchedPhrases`)
- Comparar dos textos y obtener coincidencias y diferencias a nivel de frases (`compare`)
- Obtener la diferencia final entre dos cadenas (`getTrailingStringDifference`)
- Convertir cadenas a kebab-case (`kebabCase`)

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
└── index.js
└── README.md
```

## 🧪 Dependencias
> Ninguna. El patrón `wordSplit` usado por `camelCase` y `kebabCase` para dividir palabras es una constante local del módulo (antes vivía en `regex/patterns.js`, que se extrajo a `packages/ini-toolkit`; se movió aquí porque es un patrón genérico de strings, no de INI/SQL/RDP).

Este módulo ya no depende de Ramda — `compare()` usaba `R.slice`/`R.join`/`R.split`/`R.trim`/`R.concat` para operaciones triviales de string/array que ahora son sus equivalentes nativos (`.