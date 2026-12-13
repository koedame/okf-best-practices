---
type: Comparison
title: OKF y RAG funcionan en capas distintas
description: RAG encuentra los pasajes que responden a una pregunta; OKF registra lo que existe, con una forma fija y comprobable. No son competidores, y un bundle de OKF puede ser la entrada de RAG. En una prueba pequeña, tanto la recuperación por palabras clave (BM25 y TF-IDF) como un índice encontraron los datos sueltos, y solo el índice respondió a las preguntas de listas. No hemos probado la búsqueda por embeddings.
tags: [rag, retrieval, agents, comparison]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-rag.md
x-okfbp-source-sha256: "67173cd2b447a06fb1fe6c2511d9eefed643a3e09d1d51edf0dfa2c63ec849eb"
---

# OKF y RAG funcionan en capas distintas

La generación aumentada por recuperación (RAG) sirve para encontrar texto; OKF, para guardarlo con una forma conocida. Cualquiera de las dos se puede usar sola, y un bundle de OKF se puede dar como entrada a un flujo de RAG.

**Solo hemos medido una parte acotada de esta comparación:** leer un índice frente a dos tipos de recuperación por palabras clave, en un bundle de unas 110 páginas, con 15 preguntas. No hemos probado la búsqueda por embeddings. Esa medición se describe más abajo con sus límites; el resto de la página está razonado a partir de la especificación y de lo que se sabe en general sobre cómo funciona RAG.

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
- **Un tipo en cada concepto.** Todo concepto declara un `type` (OKF v0.3 §4.1), así que una herramienta puede tratar un registro de decisión de forma distinta de una guía práctica.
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

## Una medición anterior con búsqueda en archivos

Medimos algo más acotado: 24 preguntas sobre nuestra propia configuración y nuestros scripts, respondidas por el mismo LLM sobre nuestros documentos en tres formas, una de ellas con forma OKF. Las respuestas fueron las mismas: 23 de 24 en todas las condiciones. La estructura no ayudó, y la forma OKF consumió algo más de tokens. Las preguntas eran de un solo dato y se resuelven con una búsqueda por palabras clave, así que la estructura tenía poco que aportar. Los detalles están en [OKF y la búsqueda](okf-and-search.md).

Ese resultado dice que la estructura de OKF no mejora las respuestas a preguntas que la búsqueda por palabras clave ya resuelve. No dice nada sobre la búsqueda por embeddings, ni sobre las preguntas que necesitan una lista o un inventario. La medición de más abajo añade preguntas de listas.

## Cómo elegir

- **Usar solo RAG** cuando los documentos no se van a reestructurar, cuando las preguntas son abiertas o cuando nadie va a mantener un índice.
- **Usar solo OKF** cuando la colección es lo bastante pequeña como para que un agente pueda leer el índice y abrir las páginas correctas, y cuando importan más la revisión, la responsabilidad sobre cada página y saber qué existe que la coincidencia aproximada.
- **Usar ambos** cuando la colección es grande y además hace falta filtrar por estado, tipo o confianza. El índice de RAG se construye a partir del bundle, y las correcciones se hacen en el bundle, donde las personas las revisan, no en el índice.
- **No usar ninguno** cuando la búsqueda por palabras clave sobre archivos sin más ya encuentra lo que la gente necesita. Véase [cuándo no usar OKF](../start/when-not-to-use-okf.md).

## Qué medimos: un índice frente a la recuperación por palabras clave

Hicimos las mismas 15 preguntas sobre esta guía al mismo LLM de dos maneras. En una, el agente empezaba por el `index.md` de la raíz y seguía los enlaces, con libertad para abrir cualquier página y sin herramienta de búsqueda. En la otra, un motor de búsqueda por palabras clave (BM25, sin embeddings) se ejecutaba una vez por pregunta sobre la guía dividida por sus encabezados `##`, y el agente solo veía los 5 o los 10 primeros pasajes. Las preguntas eran de cuatro clases: un dato suelto con las palabras de la propia guía, un dato suelto preguntado con otras palabras, una lista («todas las páginas de esta sección cuyo nivel de evidencia es `measured`») y un tema que la guía no trata. Un script puntuó las respuestas frente a la fuente: un patrón para los datos, el conjunto exacto de páginas para las listas y un «no se trata» exacto para los temas ausentes.

| Clase de pregunta | Leer el índice | 5 primeros pasajes | 10 primeros pasajes |
|---|---|---|---|
| Dato suelto, palabras de la guía (6 preguntas) | 30 de 30 | 30 de 30 | 30 de 30 |
| Dato suelto, otras palabras (3) | 15 de 15 | 15 de 15 | 15 de 15 |
| Lista de páginas (3) | 15 de 15 | 0 de 3 | 0 de 3 |
| Tema no tratado (3) | 15 de 15 | 15 de 15 | 15 de 15 |

Hicimos cinco ejecuciones por condición, y en cada una se respondían las 15 preguntas. La fila de listas para la recuperación sale de ejecuciones aparte que solo veían los pasajes recuperados para esa pregunta concreta, una ejecución por pregunta en cada profundidad; el tercer punto de abajo explica por qué.

- **Con los datos sueltos no hubo diferencia.** En todas las condiciones se respondieron todas las preguntas de datos. Estas preguntas eran demasiado fáciles para diferenciar las condiciones; solo muestran que la recuperación no perdió nada en los datos sueltos.
- **Con las listas, sí.** En las preguntas de listas, los pasajes que devolvía la búsqueda no contenían casi ninguna de las páginas de la respuesta: ninguna de las 11 páginas esperadas con los 5 primeros, y una con los 10 primeros. Con solo esos pasajes, el agente no dio una lista exacta en ninguna de las 6 ejecuciones. En 2 respondió que la guía no trata el tema, aunque dos páginas lo tratan. En las otras 4 enumeró una página y dijo que la lista podía estar incompleta. El fallo que vimos no fue una lista equivocada dada con seguridad, sino que el lector concluyera «no existe nada» o «no puedo saberlo» a partir de un resultado corto.
- **Detectamos un error de diseño.** En las primeras ejecuciones dimos al agente los pasajes de las 15 preguntas en un solo archivo. Entonces respondió bien a las preguntas de listas, usando un `index.md` de sección que la búsqueda había devuelto para otra pregunta. Una recuperación real no entrega pasajes de otras preguntas, así que repetimos las preguntas de listas de una en una. Una página de índice es un buen resultado para una pregunta de lista, cuando la búsqueda da la casualidad de devolverla.
- **El frontmatter en los pasajes volvió al agente prudente, no exhaustivo.** Cuando cada pasaje mostraba también el `type` y el nivel de evidencia de su página (con los pasajes de todas las preguntas en un solo archivo), el agente dejó de enumerar las páginas cuyo tipo no podía ver. Las respuestas de listas bajaron de 15 de 15 a 11 de 15, y todas las páginas que sí enumeró eran correctas.
- **Los temas ausentes se resolvieron bien en todos los casos.** Con pasajes cercanos pero ajenos al tema, el agente respondió «no se trata» para los tres temas ausentes en todas las ejecuciones.

## Un segundo método de recuperación por palabras clave, puntuado sin un LLM

Más tarde pasamos las mismas 15 preguntas por un segundo método de palabras clave, TF-IDF con similitud del coseno, sobre los mismos pasajes. Los dos métodos se puntuaron por script, sin ningún LLM: si los pasajes contenían la respuesta y cuántas de las páginas esperadas incluían.

| | BM25 | TF-IDF |
|---|---|---|
| Preguntas de datos con la respuesta entre los 5 primeros (9 preguntas) | 8 | 8 |
| Preguntas de datos con la respuesta entre los 20 primeros | 9 | 9 |
| Páginas esperadas de las preguntas de listas entre los 10 primeros (11 páginas) | 1 | 0 |
| Páginas esperadas de las preguntas de listas entre los 20 primeros | 3 | 2 |

- **Las listas fallaron igual con los dos.** Ninguno de los dos métodos devolvió entre sus 20 primeros un pasaje que contuviera una lista completa, como el `index.md` de la sección.
- **Los dos devolvieron siempre algo.** Para los tres temas que la guía no trata, cada uno devolvió un conjunto completo de pasajes.
- **Un umbral de puntuación funcionó con un método y no con el otro.** Con BM25, la mejor puntuación de cada tema ausente fue más baja que la mejor puntuación de todas las preguntas con respuesta, así que un umbral habría señalado los tres. Con TF-IDF las puntuaciones se solaparon y ningún umbral las separaba. Tres temas ausentes son demasiado pocos para fiarse de ninguno de los dos resultados.

## Lo que aún no hemos medido

- La búsqueda por embeddings, y un índice combinado con búsqueda, con las mismas preguntas.
- Un bundle más grande. Con unas 110 páginas, a un agente le sale barato leer el índice; no sabemos dónde deja de ser así.
- Preguntas escritas por alguien distinto de quien construyó la prueba, y preguntas de usuarios reales.
- El costo. Registramos tokens y tiempo, pero cada ejecución incluye una gran carga fija, así que aquí no los comparamos.

Para ser justo, el siguiente experimento mantendría las preguntas de listas y de ausencia y compararía en ellas tres condiciones: leer el índice, la búsqueda por embeddings sobre el mismo bundle y ambas.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. La afirmación principal de esta página, que OKF y RAG funcionan en capas distintas, es una afirmación sobre el diseño y no se puede medir. Medimos una parte de la comparación: un bundle de unas 110 páginas, 15 preguntas escritas por una persona, un LLM, cinco ejecuciones por condición más seis ejecuciones de las preguntas de listas solas, puntuadas por un script. Un patrón de puntuación de una pregunta de «otras palabras» era demasiado estrecho al principio; lo ampliamos después de leer las respuestas, y todas las respuestas que había rechazado eran correctas. Seis ejecuciones aisladas son demasiado pocas para dar una tasa, así que describimos lo que ocurrió en lugar de dar un porcentaje. La comparación con TF-IDF usó las mismas preguntas y los mismos pasajes, sin ningún LLM; no pudimos probar la búsqueda por embeddings porque no teníamos a mano ningún modelo de embeddings local, y no usamos ningún servicio de pago. Las cifras pueden ser distintas con otro bundle, otro modelo o la búsqueda por embeddings.
