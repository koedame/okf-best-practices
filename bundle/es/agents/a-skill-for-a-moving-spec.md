---
type: Practice
title: "Una agent skill para una especificación que cambia mantiene separado el texto de cada versión"
description: "Antes de la 1.0, OKF puede romper la compatibilidad entre versiones menores, así que un agente puede encontrarse con bundles escritos para versiones distintas. Una agent skill debería mantener separado el texto de la especificación de cada versión, etiquetado con su versión. En nuestra prueba, una skill que mezclaba dos versiones acertó 12 de 20 preguntas que dependían de la versión; las skills que las mantenían separadas acertaron 20 de 20."
tags: [agents, skills, versions]
x-okfbp-nav-title: "Agent skill para una especificación viva"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/a-skill-for-a-moving-spec.md
x-okfbp-source-sha256: "944be87e6672aa63f3087ef3a2a07479a831d69e94e21d32edf2e21dde2991b2"
---

# Una agent skill para una especificación que cambia mantiene separado el texto de cada versión

Si las instrucciones de OKF se empaquetan para un agente como una agent skill (un conjunto de instrucciones que el agente carga cuando lo necesita), no conviene fundir las reglas de todas las versiones en un solo texto. Hay que mantener separada la especificación de cada versión y etiquetarla con su versión. Una forma de hacerlo es un archivo por versión, con un archivo de entrada que decide cuál se aplica al bundle que el agente tiene delante. En nuestra prueba, unas secciones etiquetadas dentro de un solo archivo funcionaron igual de bien.

## Por qué importa la versión

La especificación no ha llegado a la 1.0. Antes de la 1.0, una versión menor puede contener cambios importantes, y cada uno debe constar en la sección de cambios (OKF v0.3 §12). Entre la v0.1 y la v0.3 hubo cuatro (véase [Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](../versions/four-breaking-changes-in-two-upgrades.md)).

Un bundle puede declarar su versión con `okf_version` en el `index.md` de su raíz (OKF v0.3 §8.1, §12), y los consumidores deben leer los bundles de versión desconocida en la medida de lo posible en lugar de rechazarlos (OKF v0.3 §12). Por eso un agente puede encontrarse con un bundle de la v0.2 y uno de la v0.3 en la misma semana. El mismo campo de ruta significa cosas distintas en cada uno: en la v0.3, una ruta sin `/` inicial se resuelve desde el directorio del propio archivo (OKF v0.3 §13.1). Un agente que mezcle las reglas de ambas versiones leerá mal una de ellas.

## Qué examinamos

Analizamos una agent skill publicada para OKF. Su archivo de entrada ocupaba unos 35 KB. Contenía el texto de la especificación de la v0.1, la v0.2 y la v0.3, una guía de conversión y scripts de shell que comprueban un bundle. Dos decisiones suyas merecían copiarse:

1. **El texto de la especificación de cada versión está en su propio archivo de referencia**, aparte de las instrucciones.
2. **Las prohibiciones del escritor son una lista numerada propia**, aparte de los procedimientos: no inventar datos, no fingir una confirmación humana, no borrar claves que no se reconocen.

La segunda coincide con reglas que nuestra herramienta de trazabilidad ya seguía. No adoptamos la skill porque nuestro checker y nuestras herramientas ya cubrían lo que hacía.

## La estructura

```text
okf-skill/
  SKILL.md                    entry file: when to use, version detection,
                              migration steps, prohibitions
  references/
    spec-v0.1.md
    spec-v0.2.md
    spec-v0.3.md
    migrate-v0.1-to-v0.2.md
    migrate-v0.2-to-v0.3.md
  checks/
    check-bundle.sh
```

Un esbozo del archivo de entrada:

```markdown
## Which version

1. Read `okf_version` from the bundle-root `index.md`.
2. Load only `references/spec-v<version>.md`. Do not apply rules from other versions.
3. If `okf_version` is missing, treat the bundle as possibly older: a bare path
   that does not resolve from the file's directory may be tried from the bundle root.

## Upgrading a bundle

Follow `references/migrate-<from>-to-<to>.md`, then run the checker.

## Never

1. Write a fact the sources do not support.
2. Record a `human:` actor for a review that did not happen.
3. Remove or rewrite a key you do not recognize.
```

La alternativa del paso 3 la da la propia especificación: un valor de campo de ruta sin `/` inicial que no se resuelve puede probarse desde la raíz del bundle, en los bundles que declaran 0.2 o anterior o que no declaran versión (OKF v0.3 §6.2). Las prohibiciones también proceden de la especificación: un productor que modifica un archivo existente debe conservar las claves desconocidas (OKF v0.3 §4.1), y el contenido que una persona escribió o verificó usa el esquema `human:` (OKF v0.3 §7).

## Qué medimos

Dimos a un agente siete bundles pequeños. Cada uno tenía una página con una ruta en `superseded_by`, y el agente tenía que decir a qué archivo apunta o que no apunta a ninguno. Cinco de los siete bundles estaban construidos para que la respuesta dependiera de la versión declarada. En un bundle de la v0.3, `decisions/0002-b.md` escrito en `decisions/0001-a.md` se resuelve desde el directorio de ese archivo y no encuentra nada (OKF v0.3 §6). En un bundle de la v0.2, o en uno sin versión, puede probarse desde la raíz del bundle y encontrarse (OKF v0.3 §6.2).

El agente recibió las mismas reglas en una de tres skills:

| Skill | Todas las preguntas | Preguntas que dependen de la versión |
|---|---|---|
| Las reglas de rutas de las dos versiones mezcladas en una sola lista, sin etiquetas de versión | 18 de 28 | 12 de 20 |
| Un solo archivo, con una sección etiquetada por versión, sin paso de detección | 28 de 28 | 20 de 20 |
| Un archivo de entrada que detecta la versión, más un archivo de referencia por versión | 28 de 28 | 20 de 20 |

Cada skill se ejecutó cuatro veces. Con la skill mezclada, el agente resolvió las dos rutas de la v0.3 desde la raíz del bundle en todas las ejecuciones, y encontró un archivo que un lector de la v0.3 no debería encontrar. En dos ejecuciones, además, dio por rota una ruta válida de la v0.3.

Mantener separadas las versiones eliminó todos los errores de versión. Los archivos separados no lo hicieron mejor que las secciones etiquetadas en un solo archivo. Nuestros textos de cada versión eran cortos, así que esta prueba no muestra si cargar un solo archivo ayuda cuando el texto de cada versión es largo.

## Qué cuesta y cuándo no conviene hacerlo

Guardar el texto de cada versión agranda la skill, pero, como el archivo de entrada carga un solo archivo de referencia, en el contexto del agente solo hay una versión a la vez. Con cada versión nueva se añaden un archivo de especificación y una nota de migración, y en el archivo de entrada solo cambia la lista de versiones.

Cuando la especificación llegue a la 1.0, las versiones menores contendrán solo adiciones compatibles hacia atrás (OKF v0.3 §12). Desde ese momento, entendemos que el texto de la última 1.x cubre también los bundles escritos para versiones 1.x anteriores, así que para ellos bastaría un solo archivo de referencia. Si todos los bundles que tocan los agentes declaran la misma versión y los controla uno mismo, ya hoy basta con un solo archivo.

## Cómo lo sabemos

Nivel de evidencia: `measured` para lo que afirma el título: comparamos una skill mezclada con dos formas de mantener separadas las versiones, en 12 ejecuciones de 7 preguntas cada una, y puntuamos las respuestas con una clave escrita antes de las ejecuciones. El texto de las reglas de la segunda versión que usamos en la prueba se parafraseó a partir de lo que la especificación v0.3 dice que cambió (OKF v0.3 §13.1); no se copió del texto de la v0.2. La estructura de arriba, con un archivo por versión y un archivo de entrada, sale de la lectura de una skill publicada; la medición muestra que funciona, y que a este tamaño las secciones etiquetadas funcionan igual de bien.

También hemos contado con qué frecuencia se da el caso para nosotros. Los 34 bundles que mantenemos declaran `okf_version: "0.3"`, y ninguno ha declarado otra versión. Un bundle guardado en un repositorio aparte declaró 0.2 durante unos 12 días antes de actualizarse; en ese tiempo, un agente podía encontrarse con las dos versiones en una misma semana. El caso de versiones mezcladas es, por tanto, real pero poco frecuente en nuestra configuración, y la especificación no ha cambiado de versión mientras la hemos usado. Un equipo que conserve bundles antiguos, o que lea bundles que no controla, se lo encontrará más a menudo.
