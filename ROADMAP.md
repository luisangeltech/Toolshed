# Toolshed — Auditoría técnica y roadmap hacia npm

> Documento de trabajo. Fase 0 del proceso: diagnóstico + plan. No se ha movido ni borrado ningún archivo todavía — cada fase de ejecución se hace por separado y se revisa contigo antes de continuar a la siguiente.

**Fecha:** 2026-07-01
**Estado actual:** JS puro (ESM), 9 módulos bajo `src/`, dependencia de Ramda, sin TypeScript, sin CI, sin lint, sin LICENSE file, tests con Vitest.

---

## 0. Resumen ejecutivo

Toolshed tiene una base de funciones genuinamente útiles (arrays, objects, strings, fp, fs), pero como colección "extraída de varios proyectos" arrastra tres problemas estructurales que hay que resolver **antes** de pensar en TypeScript o en `npm publish`:

1. **Mezcla dos librerías en una.** El módulo `regex/` (patterns/make/match/cls/add) no es un toolkit genérico de regex: es un motor de parsing de archivos `.ini` + SQL embebido + palabras clave de un sistema de reportes propietario (`WizardSituaciones`, `Forma.Accion`, `Acciones.Situacion`). Es código sólido, pero **no pertenece** conceptualmente a una librería que se presenta como "utilidades funcionales tipo Lodash/Ramda personal". Es la decisión más grande de este documento (§3).
2. **Ramda se usa por costumbre, no por necesidad.** De ~40 usos de `R.*`, una minoría (curry, pipe, complement en pipelines) aporta algo real. El resto son reemplazos directos y más legibles en JS nativo (§2).
3. **Hay funciones que no deberían ser públicas.** `objToSqlInserLine` genera SQL con el nombre de tabla hardcodeado `TblName` — es un leftover de un proyecto específico, no una utilidad genérica, y además construye SQL por concatenación de strings (riesgo de inyección si alguna vez se usa con datos no confiables). Detalle completo en §1.4.

Ninguno de estos tres puntos es un "bug" — el código ya funciona (ya lo dejamos libre de referencias rotas en la sesión anterior). Es una cuestión de **coherencia de producto**: qué promete la librería y qué entrega.

---

## 1. Diagnóstico por módulo

Leyenda de veredicto: 🟢 mantener tal cual — 🟡 simplificar/renombrar — 🟠 fusionar con otra cosa — 🔴 sacar de la API pública (borrar o mover fuera del paquete).

### 1.1 `arrays/` — 🟢 en general sólido

| Función          | Veredicto                            | Por qué                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chunk`          | 🟢 mantener                          | Clara, sin Ramda, hace una cosa.                                                                                                                                                                                                                                                                                                                                                                                        |
| `diff`           | 🟡 renombrar a `symmetricDifference` | El nombre `diff` es genérico y **choca** con `objects.diff`, que hace algo distinto (diferencia de claves, no de valores). Si alguna vez se importa de forma nombrada (`import { diff } from 'toolshed/array'` y luego `from 'toolshed/object'`) hay colisión. Ramda ya usa el nombre `symmetricDifference` para esto — alinearse con el vocabulario estándar de FP mejora la DX de cualquiera que venga de Ramda/Lodash. |
| `hasArray`       | 🟡 simplificar                       | Implementación actual hace `R.clone(objEntry)` (clon profundo) solo para iterar las claves de primer nivel. Es trabajo desperdiciado: `Object.values(obj).some(Array.isArray)` hace lo mismo sin clonar nada.                                                                                                                                                                                                           |
| `isArray`        | 🔴 eliminar                          | Reimplementa `Array.isArray` vía `R.pipe(Object.getPrototypeOf, R.equals([]))` — más código, más lento, y además **lanza excepción con `null`/`undefined`** mientras que `Array.isArray` no. No aporta nada sobre el built-in nativo.                                                                                                                                                                                   |
| `removeAllFalsy` | 🟢 mantener                          | `arr.filter(Boolean)` ya es nativo, nombre claro.                                                                                                                                                                                                                                                                                                                                                                       |
| `unique`         | 🟢 mantener                          | `Array.from(new Set(arr))`, nativo y correcto.                                                                                                                                                                                                                                                                                                                                                                          |

**Ramda en este módulo:** solo `R.clone` y `R.pipe/R.equals` — ambos se eliminan al aplicar los cambios de arriba. **Resultado: `arrays/` puede quedar con cero dependencias.**

### 1.2 `objects/` — 🟡 el módulo con más deuda técnica

| Función                                          | Veredicto                      | Por qué                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `deepFreeze`                                     | 🟢 mantener                    | Recursiva, sin Ramda, clara.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `diff`                                           | 🟡 renombrar a `diffKeys`      | Mismo problema de colisión de nombre que `arrays.diff`. Semántica distinta (claves con valor distinto u omitidas), así que el nombre debe distinguirlo.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `isObj`                                          | 🟡 simplificar                 | `R.pipe(R.clone, Object.getPrototypeOf, R.equals({}))` clona el objeto completo solo para comparar su prototipo — coste innecesario. Nativo: `val !== null && typeof val === 'object' && !Array.isArray(val) && Object.getPrototypeOf(val) === Object.prototype`.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `hasObj`                                         | 🟡 simplificar                 | Mismo patrón que `hasArray`: usa `R.clone` solo para iterar. `Object.values(obj).some(isObj)` basta.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `hasntArray`, `hasntObj`, `isntArray`, `isntObj` | 🔴 eliminar de la API pública  | Son `R.complement(fn)` — es decir, literalmente `(x) => !fn(x)`. Cuadruplica la superficie de API sin aportar nada que el consumidor no pueda escribir en un carácter (`!hasArray(x)`). Esto es exactamente el "FP por el FP" que quieres evitar. Si se quiere ergonomía extra, es mejor un solo `negate(fn)` genérico en `fp/` (opcional, ver §3) que cuatro funciones fijas.                                                                                                                                                                                                                                                                                                                       |
| `inObjPairs`                                     | 🟡 reescribir                  | La implementación actual (bucle con índices, `fnNums.isOdd`, `R.assoc` repetido, cuatro ramas anidadas) hace algo simple: convertir `['a', 1, 'b', 2]` en `{a: 1, b: 2}`. Con `Object.fromEntries` + `R.splitEvery(2, arr)` (o un chunk nativo) se reduce a 2–3 líneas legibles. Además el nombre es confuso — sugerir `pairsToObject`.                                                                                                                                                                                                                                                                                                                                                              |
| `objToSqlInserLine`                              | ✅ resuelto — se queda pública | ~~Generaba literalmente `INSERT INTO TblName (...)` con el nombre de tabla hardcodeado~~ → ahora recibe `tableName` como primer argumento (`objToSqlInserLine(tableName, obj)`), currificada con `R.curry` para poder fijar la tabla una sola vez (`const insertUsers = objToSqlInserLine('Users')`). Con eso deja de ser un leftover de un proyecto específico y pasa a ser una utilidad real. Sigue construyendo SQL por concatenación de strings (no parametrizado) — eso es inherente a lo que hace (generar texto SQL literal para prototipos/scripts estáticos), así que el JSDoc y el README ahora advierten explícitamente que no debe usarse para construir queries con input no confiable. |
| `objToTxt`                                       | 🟡 simplificar y conservar     | Utilidad real (objeto → `"a:1, b:\"hello\""`), pero implementada con `R.pipe` de 4 pasos + funciones internas redundantes (`isEmpty`, `hasObjAgain`, etc.) que se pueden aplanar a un `Object.entries(obj).map(...).join(', ')` recursivo simple.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `toQuote`                                        | 🟡 simplificar y conservar     | Se usa como helper de `objToTxt`; probablemente deba volverse una función interna (`internal/`) en vez de pública, salvo que la uses directamente en tu código actual.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

**Ramda en este módulo:** el más pesado de toda la librería — `R.clone`, `R.complement`, `R.pipe`, `R.is`, `R.assoc`, `R.isEmpty`, `R.map`, `R.join`, `R.replace`, `R.toPairs`, `R.keys`, `R.uniq`, `R.valuesIn`, `R.isNil`, `R.test`. Casi todo es reemplazable 1:1 por nativo. Si además eliminamos `objToSqlInserLine`, se cae de un tirón la mitad de esos usos.

### 1.3 `strings/` — 🟢 mayormente bien, dos responsabilidades mezcladas

| Función                                                          | Veredicto                                       | Por qué                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `camelCase`, `kebabCase`, `capitalize`                           | 🟢 mantener                                     | Formato de texto, sin Ramda, claras.                                                                                                                                                                                                                                                                                                       |
| `compare`, `findUnmatchedPhrases`, `getTrailingStringDifference` | 🟢 mantener, pero **separar de las anteriores** | Son algoritmos de comparación/diff de texto (otra responsabilidad que "conversión de formato"). Propuesta: dentro de `string/`, dos archivos internos: `string/case.js` (las tres de arriba) y `string/diff.js` (las tres de abajo), con un solo barrel público `string/index.js`. La API pública no cambia, solo la organización interna. |

**Ramda en este módulo:** `R.slice`, `R.join`, `R.split`, `R.trim`, `R.concat`, `R.isEmpty` dentro de `compare()` — todo reemplazable por métodos nativos de string/array sin perder legibilidad (de hecho ganan, porque hoy se mezclan estilos: unas líneas usan `.split()` nativo y otras `R.split`).

### 1.4 `function/` (→ futuro `fp/`) — 🟢 el mejor ejemplo de uso correcto de Ramda

| Función                                    | Veredicto                                              | Por qué                                                                                                                                                                                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `debounce`, `eitherFn`, `fork`, `pipeEach` | 🟢 mantener                                            | Composición funcional genuina. `eitherFn` usa `R.curry` — caso de uso de manual de Ramda: partial application real.                                                                                                                                                                 |
| `getFnName`, `getArgNames`                 | 🟡 mover a `internal/reflect.js`, exportar desde `fp/` | Son introspección de funciones (parsing de AST con `@babel/parser`). Útiles pero es la única parte de la librería con una dependencia "pesada" (`@babel/parser`). Vale la pena aislarla para que un bundler pueda hacer tree-shaking de esa dependencia si el consumidor no la usa. |
| `checkType`, `tuple`                       | 🟠 mover a `validation/`                               | Son runtime type-checking, no composición — encajan mejor en el dominio `validation/` que pediste que exista.                                                                                                                                                                       |

**Ramda en este módulo:** solo `R.curry`, uso ejemplar. **No tocar.**

### 1.5 `files/` + `folders/` — 🟠 fusionar, hay duplicación real

Esto es la duplicación de código más concreta del proyecto:

- `files.getFilteredFilesInDir(extensions, dir)` y `folders.getFilteredFiles(extensions, directory)` hacen **lo mismo** (filtrar contenido de un directorio por extensión), con nombres distintos, en dos módulos distintos.
- `files.getPathsInDir(dir)` devuelve _todo_ (archivos y carpetas) sin filtrar — pero vive en el módulo "files", lo cual es confuso: uno esperaría que solo devuelva archivos.
- `folders.getFiles(dir)` sí filtra correctamente a solo archivos — es la versión "correcta" de lo que `files.getPathsInDir` promete por su ubicación.

Ambos módulos son, en el fondo, un único dominio: "sistema de archivos". Propuesta: fusionar en `fs/` (o `filesystem/`) con submódulos internos `fs/files.js` y `fs/directories.js`, un solo barrel `fs/index.js`, y resolver la duplicación dejando **una sola** función de "listar archivos filtrados por extensión".

| Función                                                                                                   | Veredicto                                                                                                                         |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `checkAndCreateFile`, `deleteIfEmpty`, `existsAndIsFile`, `isFile`, `readFile`, `writeFile`               | 🟢 mantener (namespace `fs/files`)                                                                                                |
| `filterFilesByExt`                                                                                        | 🟢 mantener, es la pieza reutilizable de la que dependen las demás                                                                |
| `getFilteredFilesInDir`                                                                                   | 🟠 fusionar con `folders.getFilteredFiles` → una sola función                                                                     |
| `getPathsInDir`                                                                                           | 🟡 renombrar a algo que deje claro que **no filtra por tipo** (p. ej. `listDirEntries`), para no confundir con `folders.getFiles` |
| `toEspFileCheckAndCreate`, `toEspFilenameInDir`                                                           | 🟡 generalizar                                                                                                                    | Hoy están atadas al sufijo literal `_esp.txt` (traducción al español, aparentemente de un proyecto tuyo). Propuesta: generalizar a `withSuffix(dir, file, suffix)` / `withSuffixCheckAndCreate(dir, file, suffix)`, y si quieres conservar el caso `_esp.txt` como conveniencia, que sea un ejemplo de uso en el README, no una función fija. |
| `createFolder`, `existsAndIsDirectory`, `isDirectory`, `listFiles`, `resolveFilePath`, `resolveFilePaths` | 🟢 mantener (namespace `fs/directories`)                                                                                          |
| `getFiles`, `getFilesExcluding`, `getFilteredFiles`, `getFilteredFilesExcluding`                          | 🟠 fusionar con el equivalente de `files/`                                                                                        |

**Ramda en estos módulos:** `R.curry` para partial application de las funciones con 2-3 argumentos (`resolveFilePaths`, `getFilesExcluding`, etc.) — uso legítimo, se mantiene. `R.map`/`R.filter` sobre arrays simples son candidatos a nativo, pero es un cambio cosmético de bajo impacto aquí.

### 1.6 `encoding/` — 🟢 sin cambios de fondo

Cohesivo, sin Ramda, siete funciones que hacen exactamente lo que dicen. Único ajuste: encaja mejor como parte de `fs/` o como dominio propio pequeño `encoding/` (tu estructura deseada no lo lista explícitamente, pero no violenta nada dejarlo como está).

### 1.7 `types/` — 🟠 fusionar dentro de `validation/`

Hoy es un módulo de una sola función (`isOdd`). No justifica ser un dominio de primer nivel. Tu estructura deseada ya incluye `validation/` (que hoy no existe) y `math/`. Propuesta:

- `isOdd`/`isEven` (a agregar) → `math/` (son predicados numéricos, no de "tipo").
- El dominio `validation/` se llena con los predicados que hoy están dispersos: `isObj` (de objects), `checkType`/`tuple` (de function), y nuevos que probablemente quieras con el tiempo (`isEmpty`, `isNil`, `isPlainObject`, `isEmail`, etc. — no los inventamos ahora, solo dejamos el hueco correcto).

### 1.8 `regex/` — 🔴 la decisión grande del documento

Ya lo resumí en §0. En detalle, `regex/` no es "utilidades de regex genéricas" — es:

- **`patterns.js`**: patrones para secciones INI, comentarios INI, SQL (`WITH (NOLOCK)`, comentarios `--`, `/* */`), y un sub-namespace `rdp` con patrones que buscan literalmente las cadenas `Forma.Accion(<T>WizardSituaciones<T>)` y `[Acciones.Situacion]` — nombres de un sistema de reportes propietario (por lo visto, un ERP tipo Intelisis, aunque ya quitamos las menciones explícitas al nombre).
- **`make.js` / `match.js` / `cls.js` / `add.js`**: constructores dinámicos de esos mismos patrones, y limpiadores de texto (quitar comentarios, aislar secciones, normalizar) orientados 100% a ese formato híbrido INI+SQL+RDP.

**Esto es una librería aparte.** Tiene valor real (es sofisticado, con buena cobertura de casos), pero mezclarlo con `camelCase()`/`chunk()`/`debounce()` en el mismo paquete tiene dos costos:

1. **Narrativa confusa.** Cuando alguien (recruiter, colega, tu yo del futuro) mire el README de "toolkit funcional personal" y encuentre `Acciones.Situacion` y `WizardSituaciones`, la librería deja de sonar a "utilidades generales limpias" y empieza a sonar a "util de mi ERP anterior". Eso resta, no suma, al peso curricular que buscas.
2. **Tree-shaking y superficie de API.** Es, de lejos, el módulo más grande del repo. Si vive en el mismo paquete, cualquiera que instale `toolshed` para usar `chunk()` carga (conceptualmente, aunque haya tree-shaking) la promesa de un dominio que no le interesa.

**Recomendación:** extraer `regex/` a un paquete separado, p. ej. `@craken420/ini-toolkit` (o el nombre que prefieras), publicado independientemente. Toolshed queda enfocado en array/object/string/fp/fs/validation/math — una historia coherente de "toolkit funcional de propósito general". El nuevo paquete puede (opcionalmente) declararse como dependencia de proyectos tuyos que sí necesiten parsear ese formato INI/RDP, sin ensuciar Toolshed.

_(Si prefieres no separarlo en un paquete nuevo todavía, la alternativa mínima es moverlo a un export secundario `toolshed/ini` con su propio entry point y dejar clarísimo en el README que es un dominio aparte, no parte del "core". Pros/contras abajo.)_

| Opción                                                          | Pros                                                                                                                                                                | Contras                                                                                         |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **A. Paquete separado** (recomendada)                           | Narrativa limpia, tree-shaking perfecto, cada paquete versiona independiente, `regex/` puede seguir evolucionando para tus proyectos reales sin arrastrar a Toolshed | Más overhead de mantenimiento (dos `package.json`, dos pipelines de CI)                         |
| **B. Entry point secundario dentro de Toolshed** (`toolshed/ini`) | Un solo repo, cero overhead extra de publish                                                                                                                        | El README y el "elevator pitch" de la librería siguen teniendo que explicar dos cosas distintas |
| **C. Dejarlo como está**                                        | Cero trabajo ahora                                                                                                                                                  | Perpetúa el problema de coherencia; probablemente lo vuelvas a cuestionar en 6 meses            |

Necesito tu decisión aquí antes de tocar la estructura de carpetas (§4) — el resto del plan asume la opción A, pero es fácil ajustar a B.

---

## 2. Auditoría de Ramda, función por función

Regla aplicada: mantener Ramda **solo** donde da curry/partial application, pipe/compose real, o composición que sería genuinamente más fea en nativo. Todo lo demás pasa a JS nativo.

| Uso de Ramda                                                                            | Ubicación                                                                  | Veredicto                      | Reemplazo nativo                                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `R.curry`                                                                               | `function/eitherFn`, `folders/*`, `files/*`, `regex/match.js`              | 🟢 mantener                    | — (esto es exactamente lo que Ramda hace mejor que JS nativo; no hay equivalente limpio de 2 líneas)                                                                                                                   |
| `R.pipe` (pipeline de 8+ pasos)                                                         | `regex/cls.js` → `rdp.cleanText`                                           | 🟢 mantener                    | — (pipeline largo, nativo requeriría anidar o repetir variables intermedias; aquí Ramda gana en legibilidad)                                                                                                           |
| `R.complement`                                                                          | `objects.hasntArray/hasntObj`, `objects.isntArray/isntObj`                 | 🔴 eliminar el patrón completo | Borrar las 4 funciones negadas (ver §1.2)                                                                                                                                                                              |
| `R.clone`                                                                               | `arrays.hasArray`, `objects.hasObj`, `objects.isObj`, `objects.inObjPairs` | 🔴 eliminar                    | No clonar; iterar/leer directamente. El clon profundo aquí es puro desperdicio de CPU/memoria.                                                                                                                         |
| `R.equals([])` / `R.equals({})`                                                         | `arrays.isArray`, `objects.isObj`                                          | 🔴 eliminar                    | `Array.isArray(x)` / chequeo de prototipo nativo                                                                                                                                                                       |
| `R.map`, `R.filter`, `R.join`, `R.split`, `R.trim`, `R.concat`, `R.slice`               | `strings.compare`, `objects.objToTxt`, `folders/*`                         | 🟡 reemplazar por nativo       | `.map()`, `.filter()`, `.join()`, `.split()`, `.trim()`, `.concat()`/spread, `.slice()` — mismos nombres, sin dependencia                                                                                              |
| `R.isEmpty`, `R.isNil`                                                                  | `objects.*`                                                                | 🟡 reemplazar                  | `Object.keys(x).length === 0` / `arr.length === 0`; `x == null`                                                                                                                                                        |
| `R.keys`, `R.uniq`, `R.toPairs`, `R.valuesIn`, `R.assoc`, `R.is`, `R.test`, `R.replace` | `objects.objToSqlInserLine/objToTxt/toQuote/inObjPairs`                    | 🟡 se reduce, no desaparece    | `objToSqlInserLine` se queda (ahora currificada, uso legítimo de `R.curry`), así que sus `R.pipe` internos también se quedan. Al reescribir `inObjPairs`/`objToTxt` a nativo (§1.2), el resto de estos usos sí se van. |
| `R.without`                                                                             | ~~`folders.getFilesExcluding`~~                                            | ✅ ya corregido                | Ya lo reemplazamos por `R.reject` + `path.basename` en la sesión anterior (bug real: comparaba rutas absolutas contra nombres sueltos)                                                                                 |

**Conclusión:** después de aplicar esta tabla, Ramda queda como dependencia real únicamente en `fp/` (curry) y en el pipeline de `regex/cls.js` (que de todos modos se va a un paquete aparte si eliges la opción A de §1.8). Es decir: **Toolshed-core podría terminar con Ramda como dependencia opcional/mínima, casi eliminable**, lo cual es un argumento de venta fuerte para el README ("cero dependencias pesadas").

---

## 3. Estructura de carpetas propuesta

Basada en tu estructura deseada, con el mapeo explícito de dónde va cada función actual (asumiendo la **opción A** de §1.8 — `regex/` sale del paquete):

```
toolshed/
├── src/
│   ├── array/              # ex "arrays/"
│   │   └── index.js         → chunk, symmetricDifference (ex diff), removeAllFalsy, unique
│   ├── object/              # ex "objects/"
│   │   └── index.js         → deepFreeze, diffKeys (ex diff), objToTxt (simplificado)
│   ├── string/              # ex "strings/"
│   │   ├── case.js          → camelCase, kebabCase, capitalize
│   │   ├── diff.js          → compare, findUnmatchedPhrases, getTrailingStringDifference
│   │   └── index.js         # barrel: re-exporta case.js + diff.js
│   ├── fp/                  # ex "function/" (sin getFnName/getArgNames/checkType/tuple)
│   │   └── index.js         → debounce, eitherFn, fork, pipeEach
│   ├── validation/          # nuevo dominio
│   │   └── index.js         → isObj, checkType, tuple, (espacio para isEmpty/isNil a futuro)
│   ├── math/                # nuevo dominio
│   │   └── index.js         → isOdd, isEven (nuevo)
│   ├── fs/                  # fusión de "files/" + "folders/"
│   │   ├── files.js
│   │   ├── directories.js
│   │   └── index.js         # barrel
│   ├── encoding/            # sin cambios de fondo
│   │   └── index.js
│   ├── async/                # vacío por ahora — lo dejamos preparado según tu estructura deseada;
│   │                          # lo llenamos cuando tengas utilidades async reales que migrar
│   │                          # (no hay nada async hoy en el repo salvo files/fs, que ya vive en fs/)
│   └── internal/             # helpers no públicos
│       └── reflect.js        → getFnName, getArgNames (usado internamente por fp/ si aplica)
├── index.js                  # barrel raíz: re-exporta todos los dominios
├── types/                    # (fase TS) .d.ts generados o escritos a mano
├── tests/                    # se reorganiza en espejo de src/
└── ROADMAP.md                # este documento
```

Reglas de barrel exports:

- Cada dominio tiene **un solo** `index.js` público. Todo lo demás dentro de la carpeta es implementación interna.
- `internal/` nunca se exporta desde el barrel raíz — es soporte para otros módulos, no API pública.
- El barrel raíz (`index.js`) exporta tanto el namespace agrupado (`Toolshed.array.chunk`) como, vía `package.json#exports`, subpaths directos (`toolshed/array`) para que el consumidor pueda importar solo lo que necesita y el bundler haga tree-shaking real (detalle en §5).

**Funciones que se eliminan de la API pública** (resumen de §1): `arrays.isArray`, `objects.hasntArray`, `objects.hasntObj`, `objects.isntArray`, `objects.isntObj`. Total: -5 funciones públicas, +0 funcionalidad perdida real (todas son triviales de reconstruir por el consumidor con `!fn(x)`). `objects.objToSqlInserLine` **ya no está en esta lista** — se resolvió recibiendo `tableName` como parámetro (currificado) en vez de eliminarse, ver §1.2.

---

## 4. TypeScript — enfoque pragmático

Confirmo lo que pediste explícitamente: **nada de generics complejos ni conditional types**. La regla de oro para todo el proyecto: _si el tipo necesita un comentario para explicarse, está mal diseñado_.

### 4.1 Orden de migración (elegiste: módulos core primero)

1. **Fase TS-1:** `array/`, `object/`, `fp/` — los módulos más usados y con firmas más simples (arrays y objetos genéricos, funciones de orden superior con 1-2 type params como máximo).
2. **Fase TS-2:** `string/`, `validation/`, `math/` — firmas casi todas sin generics (trabajan sobre `string`/`number`/`unknown`).
3. **Fase TS-3:** `fs/`, `encoding/` — I/O, tipos de retorno con `Promise<T>` simples, sin generics propios.
4. **Fase TS-4 (si decides opción A en §1.8):** el paquete separado de INI/RDP se tipa por su cuenta, no bloquea a Toolshed.

Cada fase = un módulo `.js` → `.ts`, sus tests migran junto, y el barrel raíz se actualiza. Nunca migramos "todo a la vez": así, si algo sale mal, el blast radius es un módulo, no el repo entero.

### 4.2 Estilo de tipado (pragmático, no académico)

- **Generics: máximo 1 type param por función**, y solo cuando de verdad varía (`function unique<T>(arr: T[]): T[]`). Nada de `T extends Record<string, unknown>` con constraints elaborados salvo que sea estrictamente necesario para que el autocompletado del IDE funcione.
- **Sin conditional types ni mapped types** salvo un caso muy puntual y justificado (por ejemplo, no los vamos a necesitar en ninguna función de este repo tal como está hoy).
- **`unknown` en vez de `any`** en los bordes de la API (p. ej. `isObj(val: unknown): val is Record<string, unknown>` — un _type guard_ simple, que es la única "magia" de tipos que vale la pena aquí porque mejora la DX real: después de `if (isObj(x))`, TypeScript ya sabe que `x` es un objeto).
- **Overloads solo si el comportamiento realmente cambia según el input** (por ejemplo, si `inObjPairs` acepta array u objeto y se comporta distinto, un overload de 2 firmas es más claro que un union type gigante). Si no es el caso, un tipo union simple basta.
- **Preferir `interface` para formas de objeto públicas** (mejor mensajes de error, se puede extender) y `type` para unions/aliases simples.

### 4.3 `tsconfig.json` propuesto

```jsonc
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2020"],
    "strict": true, // strict sí, pero sin generics exóticos — no son lo mismo
    "declaration": true,
    "declarationMap": true,
    "emitDeclarationOnly": false,
    "outDir": "dist",
    "rootDir": "src",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "noUncheckedIndexedAccess": true, // atrapa bugs reales de acceso a arrays/objetos sin volverse pesado
    "allowJs": true, // permite que los módulos aún no migrados convivan con los .ts
  },
  "include": ["src", "index.js"],
  "exclude": ["node_modules", "dist", "tests"],
}
```

`strict: true` no contradice "pragmático" — strict mode atrapa bugs reales (como los `undefined` que arreglamos la sesión pasada) sin obligarte a escribir generics complejos. Son ejes distintos: _rigor en null-checking_ sí, _sofisticación de tipos_ no.

### 4.4 Generación de `.d.ts`

- Con `"declaration": true` en el `tsconfig`, `tsc` genera los `.d.ts` automáticamente al buildear — no hace falta una herramienta aparte mientras el proyecto sea de este tamaño.
- Para los módulos que se queden en JS más tiempo (`fs/`, `encoding/` en fase temprana), usamos JSDoc tipado (`@param {string} txt`) + `"checkJs": true` opcional, y `tsc --emitDeclarationOnly` puede generar `.d.ts` también desde JS con JSDoc — así el consumidor tiene autocompletado desde el día uno, migres o no el archivo a `.ts` todavía.

---

## 5. `package.json` y publicación en npm

### 5.1 Cambios de metadata

- **`name`**: hoy es `"mytools"` — no coincide con la identidad del proyecto en ningún otro lado (README, repo de GitHub, export raíz ya corregido a `Toolshed`). Antes de publicar, decide el nombre real del paquete npm (p. ej. `toolshed` si está libre, o con scope `@luisangeltech/toolshed` — el scope evita el problema de colisión de nombres en el registro público y es gratis).
- **`description`**: ya la dejamos coherente en la sesión pasada.
- **`license`**: el campo dice `"MIT"` pero **no existe un archivo `LICENSE` en el repo** — hay que agregarlo (texto estándar de MIT con tu nombre y año), si no `npm publish` y GitHub van a mostrar advertencias de licencia faltante.
- **`repository`, `bugs`, `homepage`**: faltan por completo — importantes para que npm muestre el link al repo y para la credibilidad del paquete.
- **`author`**: está bien tal cual.
- **`engines`**: agregar `{ "node": ">=18" }` (usas top-level `fs.promises`, optional chaining, etc. — deja explícito el mínimo soportado).

### 5.2 `exports` map moderno (ESM + subpaths + tree-shaking)

```jsonc
{
  "type": "module",
  "sideEffects": false,
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
    },
    "./array": {
      "types": "./dist/array/index.d.ts",
      "import": "./dist/array/index.js",
    },
    "./object": { "types": "./dist/object/index.d.ts", "import": "./dist/object/index.js" },
    "./string": { "types": "./dist/string/index.d.ts", "import": "./dist/string/index.js" },
    "./fp": { "types": "./dist/fp/index.d.ts", "import": "./dist/fp/index.js" },
    "./validation": {
      "types": "./dist/validation/index.d.ts",
      "import": "./dist/validation/index.js",
    },
    "./math": { "types": "./dist/math/index.d.ts", "import": "./dist/math/index.js" },
    "./fs": { "types": "./dist/fs/index.d.ts", "import": "./dist/fs/index.js" },
    "./encoding": { "types": "./dist/encoding/index.d.ts", "import": "./dist/encoding/index.js" },
  },
  "files": ["dist", "README.md", "LICENSE"],
}
```

`"sideEffects": false` es lo que le dice a Webpack/Rollup/esbuild que puede eliminar cualquier export que el consumidor no use — clave para que "instalar Toolshed para usar `chunk()`" no cargue nada más.

Los subpaths (`toolshed/array`, `toolshed/fp`, etc.) permiten `import { chunk } from 'toolshed/array'` sin pasar por el barrel raíz — mejor para bundlers que no hacen tree-shaking perfecto de namespaces (`import * as X`).

### 5.3 Build

Con TypeScript entrando de a fases, el build más simple y sin sobreingeniería es `tsc` puro (no hace falta Rollup/esbuild todavía — son 9 módulos pequeños, no una app). `npm run build` → `tsc -p tsconfig.build.json`. Si más adelante el bundle final importa por tamaño, se agrega `tsup` (es literalmente `tsc` + bundling con una config mínima) — pero no antes de que sea un problema real.

### 5.4 Semver y publish

- Empezar en `1.0.0` es razonable dado que ya hay funcionalidad estable y usada — pero si prefieres señalar "todavía puede cambiar la API pública mientras reorganizamos", `0.x.y` (p. ej. `0.9.0`) es la convención estándar de npm para "pre-1.0, breaking changes permitidos en minor". Recomiendo `0.1.0` ahora y saltar a `1.0.0` cuando la reestructuración (§3) y el TS de los módulos core estén completos — así el `1.0.0` significa algo real ("API estable"), no solo "primer publish".
- `"publishConfig": { "access": "public" }` si usas un scope (`@luisangeltech/toolshed`) — los scopes son privados por default en npm.
- Un `.npmignore` (o confiar en `"files"` del `package.json`, que ya cubrimos arriba) para no publicar `tests/`, `ROADMAP.md`, configs internas, etc.

---

## 6. Calidad: testing, lint, CI/CD, changelog

### 6.1 Testing (ya tienes Vitest — se mejora, no se reemplaza)

- Agregar `@vitest/coverage-v8` y un umbral mínimo en `vitest.config.js` (`coverage: { provider: 'v8', thresholds: { lines: 80 } }` como punto de partida razonable, no 100% dogmático).
- Reorganizar `tests/` en espejo de la nueva estructura `src/` (`tests/array/`, `tests/object/`, etc.) — hoy los tests están todos sueltos en `tests/` con nombres tipo `regex.cls.test.js`, lo cual ya no tendrá sentido con la nueva estructura.
- Ya corregimos en la sesión anterior los dos test files con imports a rutas inexistentes — con la reestructuración hay que volver a revisar todos los imports de tests una vez se muevan los archivos.

### 6.2 Lint + formatting

- **ESLint** (hoy no existe config): `eslint.config.js` (formato flat config, el estándar actual) con `@eslint/js` recommended + reglas mínimas de import order. Nada de reglas exóticas — el objetivo es consistencia, no dogma.
- **Prettier**: config por defecto o casi (`singleQuote: true`, `semi: true` para que coincida con el estilo actual del repo) + `.prettierignore` (dist, coverage, node_modules).
- Script `npm run lint` y `npm run format` en `package.json`.

### 6.3 CI/CD con GitHub Actions

Ya confirmé que el repo está conectado a `github.com/luisangeltech/Toolshed` (rama `develop`), así que esto se puede activar de inmediato. Propuesta de `.github/workflows/ci.yml`:

- **On pull_request / push a `develop` y `master`:** instalar deps → lint → build (tsc) → test con coverage → (opcional) subir coverage a Codecov.
- **On tag `v*` (o vía changesets, ver 6.4):** build → publish a npm con `NPM_TOKEN` en secrets.

Esto es estándar y no requiere sofisticación — un solo workflow de 20-30 líneas cubre el 90% del valor.

### 6.4 Conventional commits + changelog automático

Tu historial de commits ya usa algo parecido a conventional commits (`fix:`, `bugfix::`, `refactor::`) pero de forma inconsistente (doble `:` en varios, prefijos que no son parte del estándar como `bugfix`). Propuesta:

- Adoptar **Conventional Commits** estándar de verdad: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`, `BREAKING CHANGE:` en el footer cuando aplique.
- **Changesets** (`@changesets/cli`) en vez de `semantic-release`: para un paquete mantenido por una sola persona, changesets da control manual sobre qué versión sube (patch/minor/major) por cada cambio, genera el `CHANGELOG.md` automáticamente, y se integra directo con el workflow de publish de GitHub Actions. `semantic-release` es más "todo automático" pero también más opaco — para un proyecto de portfolio, que el CHANGELOG sea legible y controlado por ti tiene más valor que la automatización total.
- `commitlint` + un git hook simple (`husky` + `lint-staged`) para que el formato de commit se valide localmente antes de hacer push, no solo en CI.

---

## 7. README profesional — outline

No lo reescribo todavía (eso es fase de ejecución), pero la estructura que debería tener, en orden:

1. **Badges** (npm version, build status de GitHub Actions, coverage, license, bundle size).
2. **Una línea de propósito** — qué es Toolshed y qué NO es (dejar explícito: "no compite con Lodash/Ramda, es un toolkit funcional personal curado y probado en producción real").
3. **Filosofía** (las mismas 5-6 reglas que me diste en este mensaje: nativo cuando es más claro, Ramda solo donde aporta, sin sobreingeniería).
4. **Instalación** (`npm install toolshed`, con nota de subpaths: `import { chunk } from 'toolshed/array'`).
5. **Quick start** — 3-4 ejemplos reales, uno por dominio más representativo (array, object, fp, validation).
6. **Documentación de API** por dominio, con tabla de funciones + firma + un ejemplo de una línea cada una (se puede generar semi-automático desde los JSDoc/TSDoc una vez migrado a TS, con **TypeDoc**).
7. **Estructura del proyecto** (el árbol de §3).
8. **Roadmap** (versión corta de las fases de este documento, orientada a usuarios, no a implementación interna).
9. **Contribuir** (link a `CONTRIBUTING.md` si decides aceptar contribuciones externas).
10. **Licencia**.

---

## 8. Roadmap por fases (ejecución)

Cada fase es un PR/commit separado, revisable antes de avanzar a la siguiente. Esto es intencional: cambios grandes de una sola vez son los que rompen cosas silenciosamente.

| Fase    | Contenido                                                                                                                                                                                          | Bloqueada por           |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| **F0**  | Este documento (✅ hecho)                                                                                                                                                                          | —                       |
| **F1**  | Decisión sobre `regex/` (§1.8: A, B o C)                                                                                                                                                           | ✅ **hecho** — opción A |
| **F2**  | ✅ **hecho** — Ramda trivial reemplazado por nativo y renombres aplicados en `arrays/`, `objects/` y `strings/` (sin mover carpetas todavía). Detalle en §8.1.                                     | —                       |
| **F3**  | ✅ **hecho** — Reestructurar carpetas (§3): F3.1 (extraer `regex/` → `packages/ini-toolkit`, §8.2) y F3.2-F3.5 (renombres/fusiones/nuevos dominios `validation`/`math`, barrel raíz, tests), §8.3. | F2                      |
| **F4**  | ✅ **hecho (TS-1)** — `array/`, `object/`, `fp/` migrados a TypeScript. TS-2/TS-3 (resto de dominios) quedan como F10. Detalle en §8.3.                                                            | F3                      |
| **F5**  | ✅ **hecho** — `package.json` profesional (`exports`, `sideEffects`, `engines`, `repository`/`bugs`/`homepage`, `publishConfig`) + `LICENSE`. Detalle en §8.3.                                     | F3                      |
| **F6**  | ✅ **hecho** — ESLint (flat config) + Prettier + cobertura de Vitest (`@vitest/coverage-v8`, umbral 80%/70%). Detalle en §8.3.                                                                     | —                       |
| **F7**  | ✅ **hecho** — GitHub Actions CI (`.github/workflows/ci.yml`, matrix Node 18/20). Detalle en §8.3.                                                                                                 | F6                      |
| **F8**  | ✅ **hecho** — Changesets + commitlint + husky (`commit-msg` + `pre-commit`/lint-staged). Detalle en §8.3.                                                                                         | F7                      |
| **F9**  | ✅ **hecho** — README profesional completo (badges, filosofía, quickstart, tabla de API por dominio, estructura, roadmap corto).                                                                   | F5, F3                  |
| **F10** | ✅ **hecho (TS-2/TS-3)** — `string/`, `validation/`, `math/`, `fs/`, `encoding/` migrados a TypeScript. Las 8 dominios ya son 100% TypeScript. Detalle en §8.4.                                    | F4                      |
| **F11** | ✅ **hecho** — primer `npm publish` (`0.1.0`), publicado como `@luisangeltech/toolshed` con acceso público. Detalle en §8.5.                                                                            | F5, F6, F7              |

---

## 8.1 F2 — Registro de lo aplicado

Cambios ya hechos en el código real (verificados uno por uno, comportamiento preservado salvo lo explícitamente marcado como rename/eliminación):

- **`arrays/`**: sin Ramda. `diff` → `symmetricDifference`. `hasArray` ya no clona (`Object.values(obj).some(Array.isArray)`). `isArray` eliminado del API público (usar `Array.isArray` nativo) — su único consumidor interno (`objects/index.js`) ya fue actualizado.
- **`objects/`**: `diff` → `diffKeys`. `isObj`/`hasObj` reescritos nativos, sin `R.clone`. `hasntArray`/`hasntObj`/`isntArray`/`isntObj` ya no son públicos (siguen existiendo como helpers internos de `objToSqlInserLine`, sin exportarse). `inObjPairs` → `pairsToObject`, reescrito con un loop nativo simple en vez de la cadena de `R.assoc`/`R.pipe` con cuatro ramas anidadas. `objToTxt` reescrito con `Object.entries`/`.map()`/`.join()` en vez de `R.pipe` de 4 pasos con funciones internas redundantes. `toQuote` reescrito nativo (`Array.isArray` + `Object.fromEntries` en vez de `R.is`/`R.map`/`R.test`). `objToSqlInserLine` mantiene su `R.pipe`/`R.curry` interno tal cual — es un candidato razonable para una limpieza nativa futura, pero no se tocó en esta pasada para no arriesgar el fix de `tableName` recién verificado.
- **`strings/`**: `compare()` ya no usa Ramda (`R.slice`/`R.join`/`R.split`/`R.trim`/`R.concat` → `.slice()`/`.join()`/`.split()`/`.trim()`/spread). El resto del módulo ya estaba en nativo.
- Se corrigieron también dos tests que ya estaban desalineados con el comportamiento real desde antes de esta sesión (no causados por este refactor): el caso "unsupported structure" de `objToSqlInserLine` esperaba `null` con un input que en realidad nunca devolvía `null`, y el caso de `objToTxt` con objeto anidado tenía el valor esperado mal escrito.
- Todos los `README.md` de estos tres módulos y los archivos de test correspondientes (`tests/arrays.test.js`, `tests/objects.test.js`) se actualizaron para reflejar los nombres y la API nuevos.
- Cada cambio se verificó ejecutando el módulo real de forma aislada (no pude correr `vitest` directamente en este entorno por un problema de binarios nativos de `rollup` ajeno al código del repo — no relacionado con estos cambios).

**Ramda restante en el repo** (todo legítimo per §2): `R.curry` en `function/`, `folders/`, `files/`, `regex/match.js`, `objects/objToSqlInserLine`; `R.pipe` largo en `regex/cls.js` (`rdp.cleanText`) y en `objToSqlInserLine` (pendiente de una limpieza futura opcional).

## 8.2 F3.1 — Registro de lo aplicado (extracción de `regex/`)

Se ejecutó la opción A (§1.8): `regex/` salió del árbol de Toolshed y ahora vive como paquete independiente dentro del mismo repo, en `packages/ini-toolkit/` (`@craken420/ini-toolkit`, versión `0.1.0`). Detalle:

- **Estructura nueva**: `packages/ini-toolkit/{src,tests}` con `package.json` propio (ESM, `exports` map con subpaths, `sideEffects: false`), `README.md` propio, y `vitest.config.js` propio. El root `package.json` ahora declara `"workspaces": ["packages/*"]`.
- **`patterns.js`**: se movió tal cual salvo el objeto `string` (con `wordSplit`), que **no** se copió — ese patrón es genérico de manipulación de strings, no de INI/SQL/RDP, así que no pertenece a este paquete. Se reubicó como constante local dentro de `src/strings/index.js` en Toolshed, eliminando la dependencia cruzada `strings → regex` que existía antes.
- **Bugs reales encontrados y corregidos durante la extracción** (no eran solo problemas de documentación — el código no funcionaba correctamente en estos casos, y se arreglaron tanto en la copia nueva de `packages/ini-toolkit` como en el `src/regex/` original mientras convivió con la copia, antes de borrarlo):
  - `match.js` → `matchSectionHeader` leía `patt.rdp.sectionHeader`, que no existe (el patrón real vive en `patt.iniFile.sectionHeader`). La función devolvía `undefined.test(...)` y explotaba en cualquier uso real. Corregido a `patt.iniFile.sectionHeader`.
  - `make.js` → `import adapt from './adapter.js'` usaba import por defecto, pero `adapter.js` solo exporta con nombre (`toObject`, `toRegExp`), sin `export default`. Esto rompía el `import` de `make.js` a nivel de módulo (`SyntaxError` en ESM), es decir, el archivo jamás pudo cargarse tal cual estaba. Corregido a `import * as adapt from './adapter.js'`.
  - `cls.js` → `txt.trimEachLine` (pipe de Ramda) hacía `split` + `map(trim)` pero le faltaba el `R.join('\n')` final: devolvía un array en vez de un string. Esto no solo rompía las llamadas directas a `trimEachLine`, sino que reventaba el pipeline completo de `rdp.cleanText` (que la usa como paso intermedio) con un `TypeError` real al llegar al siguiente paso del pipe. Corregido agregando `R.join('\n')`.
  - `cls.js` → `iniFile.removeHeaderlessComparisons` (y su espejo en `rdp`) hacían literalmente lo contrario de lo que su nombre y su JSDoc decían: en vez de eliminar las claves _sin_ header, eliminaban las claves _con_ header (usaban el patrón `keysWithoutHeader`, que en realidad captura "todo lo que sigue a un header", no lo anterior). Reescrito con una implementación mínima y explícita (buscar el primer header y descartar todo lo anterior) que si cumple lo que la función promete.
  - `patterns.js` → `sql.detectNoLockHints` exigía `with(` pegado, sin espacio entre `WITH` y `(`. La forma más común en SQL real es `WITH (NOLOCK)`, con espacio, y no la matcheaba. Se amplió el patrón para aceptar espacio opcional entre `with` y `(`.
  - Varios tests migrados desde `tests/regex.*.test.js` tenían fixtures que nunca coincidían con el comportamiento real (independiente de los bugs de arriba): textos de prueba con `_ABR_`/`_abbr_` que no son ninguna de las abreviaciones reales soportadas (`dlg|frm|rep|tbl|vis`), un `sampleINI` con indentación que rompía los matchers anclados a inicio de línea, un `removeComparisonsOutsideHeader`/`removeContentOutsideHeader` probado con headers sin `/` (el matcher espera formato `archivo/Sección`), y un par de aserciones con el valor esperado mal escrito (`removeComments` con un espacio extra, `matchKeyContent` esperando la línea completa en vez del valor). Todos corregidos para reflejar el comportamiento real verificado, no relajados a `toBeTruthy()`.
- **Verificación**: dado que `vitest` no puede correr en este entorno (binario nativo de `rollup` no disponible — problema del sandbox, no del código), cada uno de los 5 archivos de test migrados (`adapter`, `cls`, `make`, `match`, `patterns`) se verificó ejecutando manualmente cada aserción contra el módulo real con Node puro, incluyendo el pipeline completo `rdp.cleanText` de punta a punta.
- **Limpieza final**: se borró `src/regex/` completo y los 5 `tests/regex.*.test.js` originales del árbol de Toolshed (con permiso explícito, ya que el workspace tiene protección contra borrado). Se actualizó `index.js` raíz (ya no importa/exporta `regex`) y `README.md` raíz (tabla de módulos, estructura de carpetas, nota explicando la extracción).

## 8.3 F3.2-F3.5, F4 (TS-1), F5-F9 — Registro de lo aplicado

Sesión que llevó la librería de "F3.1 hecho, resto pendiente" a "todo hecho salvo F10 (TS-2/TS-3) y F11 (publish, explícitamente fuera de alcance)". Resumen por fase:

- **F3.2-F3.5 (reestructuración de carpetas):** `arrays/`→`array/`, `objects/`→`object/` (con `isObj` movido a `validation/`), `strings/`→`string/` (split en `case.js`/`diff.js`), `function/`→`fp/` (con `checkType`/`tuple`/`isFunction` movidos a `validation/`, y `getFnName`/`getArgNames` extraídos a `src/internal/reflect.js` para aislar la dependencia de `@babel/parser`). `files/`+`folders/`→`fs/` (`files.js`+`directories.js`), con dedupe real de `getFilteredFiles` (existían dos versiones, una más floja) y generalización de `toEspFilenameInDir`/`toEspFileCheckAndCreate` (hardcodeados a `_esp.txt`) a `withSuffix`/`withSuffixCheckAndCreate`. `types/` eliminado: `isOdd` se movió a un nuevo dominio `math/`, junto a un nuevo `isEven`. Nuevo dominio `validation/` (`isObj`, `isFunction`, `checkType`, `tuple`). `index.js` raíz actualizado al nuevo barrel de 8 dominios. Tests reorganizados 1:1 con la nueva estructura (`array.test.js`, `object.test.js`, `string.test.js`, `fp.test.js`, nuevos `validation.test.js`/`math.test.js`/`fs.test.js`), verificado de punta a punta con un árbol de node_modules aislado en `/tmp` corriendo cada aserción manualmente contra los módulos reales (mismo motivo que en §8.2: `vitest` no puede ejecutar en este sandbox).
- **F4 (TypeScript, fase 1):** `array/`, `object/` y `fp/` migrados a `.ts`, siguiendo el estilo pragmático de §4 (máximo 1 type param cuando de verdad varía — solo `debounce` lo necesita; `fork` se escribió primero con 4 type params y se simplificó a `unknown` por ser sobreingeniería para este caso; `unknown` en los bordes en vez de `any`). Se agregó `src/ramda.d.ts` (shim `declare module 'ramda'`, ya que la versión instalada no trae tipos y `@types/ramda` no se justifica para el puñado de llamadas que quedan). `tsconfig.json` nuevo, con `allowJs: true` para que los dominios aún no migrados sigan compilando/tipándose junto a los migrados. **Limitación real de este entorno:** no hay acceso a red al registro de npm, así que `typescript` no se pudo instalar ni correr (`tsc`) para verificar la compilación. Se verificó igual, de forma mecánica: el comportamiento en tiempo de ejecución de los tres módulos completos usando `node:module#stripTypeScriptTypes`/`--experimental-strip-types` (nativo de Node 22, borra las anotaciones de tipos igual que lo haría `tsc` para este código sin generics exóticos) contra el `.ts` real; y los `src/{array,object,fp}/index.js` committeados son la salida exacta de `stripTypeScriptTypes(mode: 'transform')` sobre su `.ts` (no transcritos a mano), para que la librería siga funcionando hoy mismo vía `node` plano y el resto de la suite de tests sin necesitar un build de TypeScript. Quedan marcados con un header "GENERATED FILE" y se regenerarán de verdad con `npm run build` (`tsc`) en cuanto haya acceso a red.
- **F5 (`package.json`/`LICENSE`/`exports`):** nombre `mytools`→`@luisangeltech/toolshed`, versión `1.0.0`→`0.1.0` (pre-1.0 mientras F3/F4 siguen en curso), `exports` map con subpaths para los 8 dominios (apuntando a `src/*/index.js` directamente — **no** a `dist/`, ya que sin acceso a red no se pudo generar un build real; se revisará cuando F10/F11 lleguen), `sideEffects: false`, `engines.node >=18`, `repository`/`bugs`/`homepage`, `files`, `publishConfig.access: public`. Se agregó `LICENSE` (MIT). Se eliminó `"workspaces": ["packages/*"]` — dejó de tener sentido porque `packages/ini-toolkit` ahora es un repo genuinamente separado, no un miembro del workspace de Toolshed.
- **F6 (lint/format/coverage):** `eslint.config.js` (flat config, `@eslint/js` recommended + reglas mínimas), `.prettierrc.json`/`.prettierignore`, bloque `coverage` en `vitest.config.js` (v8, umbral 80% líneas/statements/funciones, 70% branches, excluyendo `src/internal`). Scripts `lint`/`format`/`format:check`/`test:coverage`.
- **F7 (CI):** `.github/workflows/ci.yml` — matrix Node 18.x/20.x, `npm ci` → lint → format:check → build (`--if-present`, no-op hasta que el build de TS exista de verdad) → test:coverage → sube el reporte de cobertura como artifact.
- **F8 (Changesets + commitlint + husky):** `.changeset/config.json` (`access: public`, `baseBranch: master`) + README de Changesets. `commitlint.config.js` (extiende `@commitlint/config-conventional`). `.husky/commit-msg` (corre commitlint) y `.husky/pre-commit` (corre `lint-staged`), marcados ejecutables explícitamente vía `git update-index --chmod=+x` porque este entorno tiene `core.fileMode` en `false` (el filesystem montado en Windows no reporta el bit de ejecución de forma confiable).
- **F9 (README):** reescritura completa del `README.md` raíz siguiendo el outline de §7 — badges, propósito + "qué NO es", filosofía, instalación/quickstart con los subpaths nuevos, tabla de API por dominio (los 8), estructura de proyecto actualizada, sección de desarrollo, roadmap corto, contribuir, licencia.
- **Nota sobre identidad de commits:** a pedido explícito, se unificó la autoría de **todo** el historial de git (17 commits, incluyendo los que ya estaban en `origin/develop`/`origin/master`) a `luisangeltech <pezu.luis01@gmail.com>` vía `git filter-branch --env-filter` (sin merges en el historial, así que fue una reescritura lineal segura). Esto reescribe SHAs ya publicados, así que **hace falta un `git push --force-with-lease` a `develop` y `master`** para reflejarlo en el remoto — no se hizo automáticamente porque esta sesión no tiene credenciales de push.
- **Incidente y recuperación:** durante `git gc --prune=now` (parte de la limpieza posterior a la reescritura de autoría), el filesystem montado corrompió `.git/packed-refs` (bytes nulos al final del archivo) y sobrescribió el contenido de algunas refs sueltas (`refs/remotes/origin/*`, `refs/heads/master`) con valores incorrectos, además de inyectar bytes de más en un puñado de archivos del working tree ya committeados (`README.md`, `src/encoding/index.js`, varios fixtures de `tests/__tests__/`). **Diagnóstico:** `git fsck --full` mostró la base de datos de objetos 100% intacta (cero corrupción real de commits/trees/blobs) — el problema fue exclusivamente de punteros (refs) y de un puñado de archivos del working tree, no de historia. **Recuperación:** se reconstruyeron las refs a mano a partir de valores verificados independientemente (`git log`/`git rev-parse` corridos antes del incidente) y se restauraron los archivos de working tree afectados con `git checkout -- <archivo>` desde el último commit bueno. Verificado con `git fsck --full` limpio y comparación byte a byte (`sha256sum`) de una muestra de archivos contra su blob committeado.

## 8.4 F10 (TS-2/TS-3) — Registro de lo aplicado

Continuación directa de §8.3: los 5 dominios que quedaban en JS (`string/`, `validation/`, `math/`, `fs/`, `encoding/`) se migraron a TypeScript en el mismo estilo pragmático que `array/object/fp` (§4.2) — sin generics más allá de lo estrictamente necesario (de hecho, ninguno de estos 5 dominios necesitó generics: todas las firmas funcionan con tipos concretos o `unknown`), `unknown` en los bordes, interfaces para formas de objeto públicas.

- **`validation/`**: `isObj`/`isFunction` como _type guards_ reales (`val is Record<string, unknown>` / `val is Function`) — es el caso de "magia de tipos que sí vale la pena" que menciona §4.2. `checkType`/`tuple` mantienen la forma del constructor sin tipar de forma más estricta (`{ name: string; new (...args): unknown }`), consistente con que reciben literalmente cualquier constructor (`Number`, `String`, clases custom).
- **`math/`**: `isOdd`/`isEven` tipados con `val: unknown` en vez de `val: number` — más honesto que el tipo "ideal", porque el comportamiento real ya es tolerante a no-números (devuelve `false`, no lanza), y tipar como `number` estaría mintiendo sobre lo que la función realmente acepta en runtime.
- **`string/`**: `case.ts` sin sorpresas (firmas string→string). `diff.ts` agrega dos interfaces: `CompareResult` (la forma pública que devuelve `compare()`) y `PatternMatch` (uso interno de `findPattern`, no exportada).
- **`fs/`**: `FileCheckResult` (`{file, status: 'Created' | 'Exist'}`) compartida por `checkAndCreateFile` y `withSuffixCheckAndCreate`. Las funciones currificadas con `R.curry` siguen el mismo patrón ya usado en `object.ts`/`fp.ts`: los tipos van en la función interna que le pasamos a `R.curry`, no en el resultado currificado (que queda con el tipo `any` que le da nuestro shim `ramda.d.ts` — aceptable, es exactamente el mismo trade-off documentado en §8.3 para Ramda).
- **`encoding/`**: `chardet` tampoco trae tipos (igual que Ramda) — se agregó `src/chardet.d.ts` con el mismo patrón de shim (`declare module 'chardet'`) que `src/ramda.d.ts`. `iconv-lite`, en cambio, sí trae su propio `.d.ts` (`node_modules/iconv-lite/lib/index.d.ts`), así que no necesitó shim.
- **`tsconfig.json`**: se agregaron los `.js` recién generados de estos 5 dominios al `exclude`, mismo motivo que los de F4 — con `allowJs: true` y el `.ts`/`.js` viviendo en la misma carpeta con el mismo nombre de módulo, `tsc` intentaría compilar ambos como fuentes independientes para el mismo output si no se excluye explícitamente el `.js` generado.
- **Verificación** (misma limitación de red que F4, ver §8.3): cada `.ts` se corrió con `node --experimental-strip-types` — para `fs/` esto incluyó operaciones reales de E/S (crear/leer archivos, listar y filtrar directorios) contra una carpeta scratch temporal, y para `encoding/` incluyó detección de encoding real sobre un archivo de prueba, no solo los casos de base64/entities. Los `.js` committeados son la salida mecánica de `stripTypeScriptTypes(mode: 'transform')`, igual que en F4. Verificación final: se extrajo el commit completo con `git archive HEAD` (evita por completo el filesystem montado, que tuvo varios problemas de lectura obsoleta durante esta sesión — ver el incidente documentado en §8.3) y se corrió una suite de aserciones contra los 8 dominios juntos vía el barrel raíz, incluyendo E/S real de `fs/` y detección de encoding real, más una verificación adicional de los `.ts` fuente (no solo los `.js` generados) vía type-stripping directo sobre el contenido extraído.
- **Resultado**: los 8 dominios de Toolshed (`array`, `object`, `string`, `fp`, `validation`, `math`, `fs`, `encoding`) son ahora 100% TypeScript. Solo `src/internal/reflect.js` queda deliberadamente en JS (no forma parte de la API pública, y su manipulación de AST vía `@babel/parser` es la candidata menos pragmática para tipar sin generics/casts excesivos) — `allowJs: true` en `tsconfig.json` sigue siendo necesario por este archivo.

## 8.5 F11 — Verificación real con herramientas + primer publish

Con `npm install` corrido en una máquina con red real (la limitación de red del sandbox de desarrollo seguía vigente), se pudo por fin validar todo lo que antes solo se había verificado mecánicamente:

- **`npm run typecheck` (`tsc --noEmit`) y `npm run build` (`tsc`)**: limpios en la primera corrida real — confirma que el tipado pragmático de los 8 dominios (§4.2, §8.3, §8.4) compila de verdad, no solo bajo `--experimental-strip-types`.
- **`npm run lint` (ESLint real)**: encontró 1 error + 7 warnings, todos en archivos de test (`tests/encoding.test.js`: import `vi` sin usar + un `catch (err) {}` vacío; `tests/fp.test.js`: parámetros de fixtures de `getArgNames` sin usar, intencional porque esos parámetros existen solo para que la reflexión los lea por nombre). Corregido y committeado — cero cambios en `src/`.
- **`npm run format:check` (Prettier real)**: 28 archivos sin el formato del proyecto (nunca se había corrido Prettier de verdad antes). `prettier --write .` aplicado; verificado que el diff es puramente de formato (indentación 4→2 espacios, espaciado de arrow functions) comparando `tsc`/`eslint`/valores de aserciones de test antes y después.
- **`npm run test:coverage` (Vitest real)**: reveló un bug real de configuración, no solo falta de tests — cobertura global salió en 48% contra el umbral de 80%. Causa: `coverage.include` en `vitest.config.js` era `['src/**']`, que matchea tanto el `.ts` de cada dominio como su `.js` compilado (ambos committeados lado a lado, ver §8.3/§8.4). Los tests solo importan el `.js` (los imports relativos en TypeScript usan extensión `.js` aunque el hermano real sea `.ts`), así que cada `.ts` queda instrumentado pero nunca se ejecuta, reportando 0% permanente y arrastrando el agregado a la mitad. Corregido acotando `include` a `['src/**/*.js']`. Resultado tras el fix: **98/98 tests, 93.78% statements/lines, 94.23% funciones, 90.32% branches** — todo por encima del umbral (80/80/80/70).
- **Bug de corrupción del mount, de nuevo**: al editar `.gitignore` y `vitest.config.js` para estos fixes, ambos quedaron truncados a mitad de línea tras el `Edit` — el mismo patrón de corrupción de escritura documentado en §8.3 (sección "MAJOR incidente"). Detectado con `cat -A` (mostraba el archivo cortado sin salto de línea final donde debía seguir contenido) y corregido reescribiendo cada archivo completo por heredoc de bash, re-verificado byte a byte antes de commitear.
- **Publish**: primer intento de `npm publish --access public` falló con `E403` — la política de 2FA de npm exige un código OTP o un token granular con "bypass 2FA" para publicar, independientemente de tener sesión iniciada. Resuelto activando 2FA en la cuenta y publicando con `npm publish --access public --otp=<código>`. **`@luisangeltech/toolshed@0.1.0` está publicado y disponible en el registro público de npm** (37 archivos, ~27kB comprimido, ~88kB descomprimido — tarball verificado con `npm publish --dry-run` antes del publish real, contenido correcto: sin `tests/`, `dist/` ni `coverage/`).

Con esto, las 11 fases del roadmap (F1–F11) están completas. `README.md` actualizado para reflejar que la librería ya está publicada (se quitó el aviso de "not published yet" y se ajustó la sección de roadmap).

## 9. Decisiones que necesito de ti antes de seguir

1. ~~**§1.8 — `regex/`**~~ ✅ resuelto: opción A (paquete separado). Ya ejecutado como `packages/ini-toolkit`, ver §8.2.
2. ~~**Nombre del paquete npm**~~ ✅ resuelto: `@luisangeltech/toolshed` (con scope). Ya en `package.json`, ver §8.3.
3. ~~**`objToSqlInserLine`**~~ ✅ resuelto: se generaliza recibiendo `tableName` (currificada) y se queda pública. Ya implementado.
4. ~~**Orden de ejecución**~~ ✅ resuelto: F1→F11 ejecutadas. `@luisangeltech/toolshed@0.1.0` está publicado.
5. ~~**`packages/ini-toolkit`**~~ ✅ resuelto: se sacó del proyecto de Toolshed por decisión del usuario — ya es un proyecto separado, no vive más bajo `packages/` de este repo.

Toolshed 0.1.0 está publicado. Próximos pasos naturales (no ejecutados, a discutir cuando quieras retomar): activar el flujo de release con Changesets para futuras versiones (`npx changeset` → `changeset version` → `changeset publish` en vez de `npm publish` manual), y decidir si vale la pena documentar el proceso de publish (2FA/OTP incluido) en el README bajo "Development" para quien retome el proyecto más adelante.
