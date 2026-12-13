---
type: Comparison
title: Para las preguntas que la búsqueda ya resuelve, la estructura de OKF no ayudó
description: En 24 preguntas respondidas por el mismo LLM sobre los mismos documentos en tres formas, todas las formas acertaron 23 de 24, y la forma OKF fue la que más tokens consumió. Si la búsqueda por palabras clave encuentra las respuestas, adoptar OKF por otras razones o no adoptarlo.
tags: [search, agents, measurement, comparison]
x-okfbp-nav-title: "OKF y la búsqueda"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-search.md
x-okfbp-source-sha256: "3e8dbfddc98df592efbc80871010cd07551ed192f47d4bf7afa67847f084534f"
---

# Para las preguntas que la búsqueda ya resuelve, la estructura de OKF no ayudó

Dimos a un agente basado en un modelo de lenguaje grande (LLM) las mismas 24 preguntas sobre los mismos documentos en tres formas. Con las tres acertó 23 de 24. Los documentos con forma OKF tampoco redujeron las llamadas a herramientas ni los tokens. Cuando un agente puede encontrar una respuesta buscando una palabra distintiva, la estructura tiene poco que aportar.

Se trata de una sola ejecución de un equipo pequeño, sobre un solo conjunto de documentos. Los números pueden ser distintos en otros casos, y los límites que se indican más abajo importan tanto como el resultado.

## En qué es mejor la búsqueda

La búsqueda sobre archivos sin más no necesita preparación ni mantenimiento, funciona con cualquier página y es exacta para nombres, mensajes de error e identificadores. Para consultas de un solo dato en una colección donde cada respuesta contiene una palabra distintiva, la búsqueda basta, y OKF añade trabajo sin añadir exactitud. La medición siguiente es un caso exactamente así.

La búsqueda también llega a lo que el frontmatter no alcanza. La mayoría de los valores de nuestras páginas solo se indican en el cuerpo, así que una comprobación de valores en conflicto tiene que buscar en el texto del cuerpo, además de en títulos y descripciones. Véase [Buscar un valor en conflicto solo en el frontmatter pasa por alto los valores indicados en el cuerpo de las páginas](../agents/frontmatter-search-misses-conflicts-in-bodies.md).

## Qué medimos

**Los documentos.** Unas 220 guías prácticas y páginas de reglas que describen un sistema en funcionamiento: sus scripts, su configuración y sus procedimientos.

**Las preguntas.** 24 preguntas, cada una de las cuales pedía un solo dato. Fijamos la respuesta correcta leyendo los scripts y la configuración vigentes, no los documentos. Cuando un documento discrepaba del código, descartamos la pregunta, de modo que un documento erróneo no pudiera hacer que una respuesta correcta pareciera equivocada.

**Las tres condiciones.**

| Condición | Cómo eran las páginas |
|---|---|
| 0: tal cual | Markdown sin más, sin cambios |
| 1: solo fuentes | La condición 0 más una lista `sources` y un hash del contenido en cada página; el cuerpo sin cambios |
| 2: forma OKF | La condición 1 más `type`, `title` y `description`, las menciones a otras páginas convertidas en enlaces y dos archivos `index.md`; unas 220 páginas |

La forma OKF seguía la versión 0.2 de la [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), la versión con la que trabajábamos entonces. Los dos cambios importantes de la 0.2 a la 0.3 afectan a cómo se resuelven las rutas y a cómo se calculan los niveles de confianza (OKF v0.3 §13.1). No esperamos que ninguno cambie la manera en que un agente responde a una pregunta, pero no repetimos la prueba con la 0.3.

**La ejecución.** El mismo LLM respondió en todas las condiciones, en cuatro lotes de seis preguntas. La ejecutamos una sola vez. El umbral para considerar que la condición 2 mejoraba era conseguir al menos tres respuestas correctas más que la condición 1.

## Qué encontramos

| | Condición 0 | Condición 1 | Condición 2 (forma OKF) |
|---|---|---|---|
| Respuestas correctas | 23 de 24 | 23 de 24 | 23 de 24 |
| Llamadas a herramientas | 16 | 20 | 20 |
| Tokens | unos 117 000 | unos 111 000 | unos 122 000 |

La misma pregunta falló en las tres condiciones. Su respuesta, el nombre de un argumento de línea de comandos, no estaba en ningún documento; solo la tenía el código. Todas las demás preguntas se respondieron correctamente en todas las condiciones.

La forma OKF fue la que más tokens consumió y las llamadas a herramientas fueron tantas como en la condición 1. No hizo que el agente fuera más rápido ni más barato.

## Por qué la estructura no ayudó con estas preguntas

Cada pregunta nombraba algo distintivo: un script, un ajuste, un archivo. Un agente que busca esa palabra en los archivos llega a la página correcta en uno o dos pasos, sea cual sea la forma de la página. Un índice, un tipo o un enlace ayudan a un agente que no sabe qué palabra buscar, o que necesita una lista. Estas preguntas no necesitaban ninguna de las dos cosas.

Así que este resultado se refiere a un solo tipo de pregunta. No demuestra que la estructura sea inútil, sino que no ayuda con las preguntas que la búsqueda ya resuelve.

## Dónde encaja OKF

OKF justifica su costo en otro tipo de preguntas: «¿qué tenemos sobre esto?», «¿cuáles de estas páginas están vigentes?», «¿quién comprobó esto por última vez y cuándo?». Para responderlas hacen falta un índice (OKF v0.3 §8), un `status` (OKF v0.3 §5.4) y registros `verified` (OKF v0.3 §5.2). Nuestra prueba no hizo ninguna de ellas.

Tras esta prueba descartamos OKF, pero en menos de una semana lo adoptamos por otras razones: la misma forma en todas las páginas, un índice que muestra lo que existe y la posibilidad de que lo lean herramientas externas de OKF. No lo adoptamos por la exactitud de las respuestas, y dejamos la detección de contenido desactualizado fuera del formato. Esa historia está en [medir antes de adoptar](../adopt/measure-before-you-adopt.md).

## Límites de esta medición

- **Una sola ejecución.** No la repetimos, así que no podemos decir cuánto variarían los recuentos. Con una diferencia de cero respuestas correctas, es improbable que más ejecuciones alcancen el umbral de tres. No podemos saber si las diferencias en llamadas a herramientas y en tokens se mantendrían.
- **Un solo tipo de pregunta.** Las 24 pedían un dato que se alcanza por palabra clave. No teníamos preguntas que necesitaran una lista, una comparación entre páginas o un juicio sobre si el contenido está al día. En una ejecución posterior probamos las listas y las preguntas que necesitan varias páginas, con el mismo resultado: véase [Estructura y preguntas más difíciles](../agents/structure-and-harder-questions.md). Lo de si el contenido está al día sigue sin probarse.
- **Una sola colección.** Unas 220 páginas escritas por un equipo pequeño para su propio sistema.
- **Solo búsqueda.** El agente buscó en archivos. En esta prueba no probamos la búsqueda por embeddings. [OKF y RAG](okf-and-rag.md) sí la probó, con otras preguntas.
- **Una versión anterior de la especificación.** La versión 0.2, como se describe más arriba.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Fueron 24 preguntas, tres condiciones, una ejecución, unas 220 páginas, el mismo LLM en todo momento y las respuestas fijadas a partir del código fuente antes de la ejecución.
