---
type: Pitfall
title: "Dar forma OKF a los documentos no aumentó la exactitud de las respuestas de un agente"
description: "Con 24 preguntas sobre hechos y tres condiciones de prueba, el mismo agente LLM acertó 23 en todas, y la condición con forma OKF fue la que más tokens usó. Conviene adoptar OKF por tener una forma coherente y un índice legible, no para que las respuestas sean más correctas en preguntas que la búsqueda ya resuelve."
tags: [agents, accuracy, measurement]
x-okfbp-nav-title: "La estructura no mejoró la exactitud"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/structure-did-not-raise-accuracy.md
x-okfbp-source-sha256: "480dade39d70c64fa45866eb71fadbf5a938ed26c8384899c2d21cd4add3e53c"
---

# Dar forma OKF a los documentos no aumentó la exactitud de las respuestas de un agente

Esperábamos que los tipos, los enlaces y un índice ayudaran a un agente LLM a responder preguntas sobre nuestros sistemas. En nuestra prueba no fue así: el agente acertó 23 de 24 preguntas con nuestra documentación tal como estaba, y 23 de 24 con la misma documentación en forma OKF.

## Qué ocurrió

Antes de pasar nuestra documentación a OKF, medimos si la forma ayudaría. La documentación constaba de unas 220 guías y reglas operativas de los sistemas internos de un equipo pequeño, que describían sobre todo scripts y archivos de configuración. Los agentes leen estas páginas todos los días para hacer su trabajo, así que la exactitud de las respuestas era el beneficio que más esperábamos.

## Qué medimos

Comparamos tres condiciones de prueba sobre el mismo conjunto de páginas:

| Condición | Qué cambió en las páginas |
|---|---|
| 0: tal como está | Nada |
| 1: hashes | Una lista `sources` con un hash de cada archivo fuente, sin tocar el cuerpo (unas 215 páginas) |
| 2: forma OKF | La condición 1, más `type`, `title` y `description`, las menciones a otras páginas convertidas en enlaces y dos archivos `index.md` (unas 220 páginas) |

La prueba se ejecutó con OKF v0.2, la versión vigente entonces. Las partes que se probaron (`type`, `title`, `description`, enlaces e `index.md`) no estaban entre los cambios importantes de la v0.2 a la v0.3 (OKF v0.3 §13.1).

Las preguntas:

- 24 preguntas, cada una sobre un hecho de los sistemas.
- La respuesta correcta de cada una se decidió leyendo el código y la configuración actuales, no la documentación. Se dejaron fuera los hechos en los que la documentación discrepaba del código, para que ninguna condición saliera penalizada por texto desactualizado.
- El mismo modelo respondió en todas las condiciones, en cuatro tandas de seis preguntas.
- Cada condición se ejecutó una vez.

Nuestro umbral para considerar que había mejora: la forma OKF debía acertar al menos tres preguntas más que la condición 1.

## Resultados

| | Condición 0 | Condición 1 | Condición 2 (forma OKF) |
|---|---|---|---|
| Respuestas correctas | 23 de 24 | 23 de 24 | 23 de 24 |
| Llamadas a herramientas | 16 | 20 | 20 |
| Tokens | 117,1 K | 110,7 K | 122,2 K |

![Todas las condiciones respondieron correctamente 23 de 24 preguntas; la forma OKF fue la que más tokens usó.](accuracy-by-condition.svg)

La pregunta que falló en todas las condiciones pedía el nombre de un argumento de línea de comandos que ninguna página documentaba. La respuesta estaba solo en el código, y si un conocimiento no está escrito, ninguna estructura ayuda a encontrarlo.

La forma OKF también tuvo un costo que el agente asumía en cada llamada. Uno de sus archivos de índice estaba en las instrucciones que nuestros agentes cargan al comienzo de cada llamada, y el texto cargado en cada llamada pasó de unos 65 KB a unos 90 KB (condición 1: unos 73 KB). Véase [Los índices en el contexto siempre cargado](../index-and-log/indexes-in-always-loaded-context.md).

## Qué hicimos

No adoptamos OKF por la exactitud. Unos días después sí lo adoptamos, por otros motivos: una forma coherente en todas las páginas, un índice que muestra qué existe con una descripción por página y un formato que pueden leer herramientas externas. Véanse [Medir antes de adoptar](../adopt/measure-before-you-adopt.md) y [Beneficios y costos](../start/benefits-and-costs.md).

## Límites de este resultado

Este resultado no llega a decir que «OKF no ayuda a los agentes». Lo que cubre es esto:

- **Preguntas que la búsqueda podía resolver.** Cada pregunta pedía un solo hecho, y una palabra distintiva de ella permitía encontrar la respuesta con grep. Las preguntas en las que la estructura podría importar más, como «¿qué tipos de documentos existen?», o las que necesitan varias páginas, no se probaron en esta ejecución. Las probamos más adelante y obtuvimos lo mismo: véase [Las preguntas que necesitan varias páginas, una lista o admitir que falta la respuesta tampoco hicieron que la forma OKF aumentara la exactitud](structure-and-harder-questions.md). Véase también [OKF y la búsqueda](../compare/okf-and-search.md).
- **Una ejecución, un modelo, 24 preguntas.** Una diferencia de una o dos preguntas estaría dentro del ruido. La diferencia fue nula, así que la conclusión respecto a nuestro umbral no depende del ruido, pero podría existir un efecto menor.
- **Un equipo, un conjunto de documentación.** Las páginas escritas para otro público, o un conjunto mucho mayor, pueden comportarse de otra manera.
- **Sin sistema de recuperación.** En esta prueba no comparamos con la recuperación basada en embeddings. [OKF y RAG](../compare/okf-and-rag.md) sí lo hizo, con otras preguntas.

## Cómo lo sabemos

Nivel de evidencia: `measured`, con 24 preguntas, tres condiciones de prueba, una ejecución por condición y un solo modelo, sobre unas 220 páginas de un equipo pequeño. En otros casos las cifras pueden ser distintas.
