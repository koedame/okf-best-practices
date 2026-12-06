---
type: Comparison
title: OKF y RAG funcionan en capas distintas
description: RAG encuentra los pasajes que responden a una pregunta; OKF registra lo que existe, con una forma fija y comprobable. No son competidores, y un bundle de OKF puede ser la entrada de RAG. No hemos medido uno frente al otro.
tags: [rag, retrieval, agents, comparison]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-rag.md
x-okfbp-source-sha256: "02da2f2869c292327ad30325c355bc682a5d41e851ffd08ecbfff8ad70adb97e"
---

# OKF y RAG funcionan en capas distintas

La generación aumentada por recuperación (RAG) es una manera de encontrar texto. OKF es una manera de guardar texto con una forma conocida. Cualquiera de las dos se puede usar sola, y un bundle de OKF se puede dar como entrada a un flujo de RAG.

**No hemos medido OKF frente a RAG.** Todo lo que dice esta página está razonado a partir de la especificación y de lo que se sabe en general sobre cómo funciona RAG. La única medición relacionada que tenemos es más acotada, y se describe más abajo con sus límites.

## En qué es buena RAG

RAG divide los documentos en fragmentos, convierte cada fragmento en un embedding y, al llegar una pregunta, recupera los fragmentos más cercanos a ella y se los entrega al modelo. Ese diseño tiene ventajas reales:

- **No cambia los documentos.** RAG trabaja sobre las páginas que ya existen, tengan la forma que tengan. Nadie tiene que añadir frontmatter ni mantener un índice.
- **Preguntas con las palabras del lector.** La búsqueda por embeddings puede relacionar una pregunta con un pasaje que usa otras palabras. La búsqueda por palabras clave no.
- **Colecciones grandes y heterogéneas.** Funciona igual con cien páginas que con un montón de exportaciones, tickets y PDF que nadie va a reestructurar.
- **Fuentes que no se controlan.** Se puede indexar material de otros equipos sin pedirles que cambien su manera de escribir.

Si el problema es «las personas no encuentran el párrafo que responde a su pregunta», RAG lo aborda de forma directa y OKF no.

## Lo que tiene OKF y no tiene RAG

OKF es un formato de archivo, no un método de recuperación. Lo que añade es una forma fija para el conocimiento, en la que pueden apoyarse personas y herramientas:

- **Un registro de lo que existe.** Cada directorio puede tener un `index.md` que lista sus conceptos con una línea para cada uno, y cada línea debería llevar la `description` del concepto (OKF v0.3 §8). Leer un índice responde a «¿qué tenemos sobre esto?», incluida la respuesta «nada». Un recuperador top-k devuelve sus coincidencias más cercanas exista o no una buena respuesta, de modo que una lista corta de resultados no indica que no exista nada más.
- **Un tipo en cada concepto.** Todo concepto declara un `type` (OKF v0.3 §4.1), así que una herramienta puede tratar un registro de decisión de forma distinta de una página de instrucciones.
- **Revisión mediante diffs.** Un bundle son archivos, y un repositorio git es la manera recomendada de distribuirlo (OKF v0.3 §3). Un cambio en el conocimiento es un diff que alguien puede revisar antes de que entre.
- **Un registro de quién comprobó qué y cuándo.** `generated` y `verified` dan un nivel de confianza: sin verificar, confirmado por una máquina o revisado por una persona, calculado solo a partir de las verificaciones hechas después del último cambio significativo (OKF v0.3 §5.2, §5.3). `status` y `stale_after` indican si un concepto está vigente (OKF v0.3 §5.4, §5.5).
- **Cosas que un checker puede hacer cumplir.** Como la forma es fija, se puede hacer fallar una compilación cuando una página no es accesible desde ningún índice o no tiene tipo. Véase [OKF sobre Markdown sin más](okf-and-plain-markdown.md).

## Están en capas distintas

![Un bundle de OKF es una fuente a partir de la cual se puede construir un índice de RAG; su frontmatter pasa a ser metadatos de filtrado.](okf-and-rag-layers.svg)

Un bundle de OKF puede ser la entrada de RAG. Se fragmenta el cuerpo de cada concepto y se adjunta su frontmatter a cada fragmento como metadatos. Ese frontmatter sirve para filtrar antes o después de la búsqueda por similitud:

- `status` permite descartar los conceptos obsoletos, y un valor de estado que un consumidor no conoce no se trata como estable (OKF v0.3 §5.4).
- El nivel de confianza permite preferir los conceptos revisados por una persona. La especificación califica los niveles de señales orientativas, no de control de acceso (OKF v0.3 §5.3).
- `type` y `tags` acotan la búsqueda al tipo de página sobre el que versa la pregunta (OKF v0.3 §4.1).
- La `description` del `index.md` de la raíz del bundle permite que un agente con muchos bundles elija uno antes de buscar (OKF v0.3 §8.1).

Nada de esto exige que la especificación conozca RAG, y RAG no exige que el bundle sea de OKF. El formato da al recuperador una entrada más limpia; el recuperador da al bundle una manera de responder a preguntas con las palabras del lector.

## Qué medimos y qué no demuestra

Medimos algo más acotado: 24 preguntas sobre nuestra propia configuración y nuestros scripts, respondidas por el mismo LLM sobre nuestros documentos en tres formas, una de ellas con forma OKF. Las respuestas fueron las mismas: 23 de 24 en todas las condiciones. La estructura no ayudó, y la forma OKF consumió algo más de tokens. Las preguntas eran de un solo dato y se resuelven con una búsqueda por palabras clave, así que la estructura tenía poco que aportar. Los detalles están en [OKF y la búsqueda](okf-and-search.md).

Ese resultado dice que la estructura de OKF no mejora las respuestas a preguntas que la búsqueda por palabras clave ya resuelve. No dice nada sobre la búsqueda por embeddings, ni sobre las preguntas que necesitan una lista o un inventario.

## Cómo elegir

- **Usar solo RAG** cuando los documentos no se van a reestructurar, cuando las preguntas son abiertas o cuando nadie va a mantener un índice.
- **Usar solo OKF** cuando la colección es lo bastante pequeña como para que un agente pueda leer el índice y abrir las páginas correctas, y cuando importan más la revisión, la responsabilidad sobre cada página y saber qué existe que la coincidencia aproximada.
- **Usar ambos** cuando la colección es grande y además hace falta filtrar por estado, tipo o confianza. El índice de RAG se construye a partir del bundle, y el bundle sigue siendo la copia que las personas revisan y corrigen.
- **No usar ninguno** cuando la búsqueda por palabras clave sobre archivos sin más ya encuentra lo que la gente necesita. Véase [cuándo no usar OKF](../start/when-not-to-use-okf.md).

## Lo que aún no hemos medido

No hemos comparado, con las mismas preguntas, leer un índice, la búsqueda por embeddings y las dos juntas. Un experimento justo tendría esta forma: un único conjunto de preguntas y tres condiciones (un agente que lee `index.md` y abre conceptos; búsqueda por embeddings sobre el mismo bundle; ambas), con las respuestas puntuadas frente a hechos comprobados en la fuente. Mientras nadie lo ejecute, toda comparación de esta página debe tomarse como razonamiento, no como evidencia. Una versión justa incluiría también preguntas que la búsqueda por palabras clave no resuelve, como «¿qué páginas cubren este tema?», porque nuestro conjunto de preguntas anterior no tenía ninguna.
