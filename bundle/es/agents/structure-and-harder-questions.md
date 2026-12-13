---
type: Pitfall
title: "Las preguntas que necesitan varias páginas, una lista o admitir que falta la respuesta tampoco hicieron que la forma OKF aumentara la exactitud"
description: "Añadimos las preguntas que le faltaban a nuestra primera prueba: las que necesitan varias páginas, las que piden una lista y las que los documentos no pueden responder. En tres ejecuciones por condición, el mismo agente LLM obtuvo el mismo resultado con Markdown simple y con la forma OKF, y dijo «no está documentado» en casi todas las preguntas sin respuesta."
tags: [agents, accuracy, measurement]
x-okfbp-nav-title: "Estructura y preguntas más difíciles"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/structure-and-harder-questions.md
x-okfbp-source-sha256: "ccb9ec2123706be9dde5e895c5d1ab836e608ef9120186ea363e864747ed7b7d"
---

# Las preguntas que necesitan varias páginas, una lista o admitir que falta la respuesta tampoco hicieron que la forma OKF aumentara la exactitud

Nuestra primera prueba usó preguntas sobre un solo hecho y no encontró ninguna ganancia con la forma OKF. Señalamos en ella dos carencias: no había preguntas que necesitaran varias páginas o una lista, ni preguntas que los documentos no pudieran responder. Cubrimos ambas y volvimos a medir. La forma siguió sin producir una diferencia que pudiéramos contar.

## Qué ocurrió

La primera prueba, [Dar forma OKF a los documentos no aumentó la exactitud de las respuestas de un agente](structure-did-not-raise-accuracy.md), pedía un hecho por pregunta, y una palabra distintiva bastaba para encontrar cada respuesta. Cabía objetar con razón que la estructura importa en otros casos: cuando la respuesta está repartida entre páginas, cuando se pregunta qué existe y cuando la respuesta correcta es «esto no está escrito».

Decidimos no discutirlo. Escribimos esas preguntas, las ejecutamos y fijamos qué contaba como mejora antes de la primera ejecución.

## Qué medimos

Los documentos eran del mismo tipo que antes: unas 225 guías prácticas y páginas de reglas de los sistemas propios de un equipo pequeño, que describían sobre todo scripts y archivos de configuración. Construimos tres condiciones a partir de las mismas páginas.

| Condición | Qué veía el agente |
|---|---|
| 0: Markdown simple | Las páginas sin su frontmatter y sin `index.md`. El cuerpo es idéntico |
| 1: forma OKF | Las páginas tal como están: `type`, `title` y `description` en cada página, y un `index.md` |
| 2: forma OKF, índice primero | La condición 1, más la instrucción «leer primero `index.md` y luego buscar» |

Las 32 preguntas eran de cuatro tipos, ocho de cada uno:

| Tipo | Qué pregunta | Respuesta correcta |
|---|---|---|
| A: un hecho | Un valor o una regla que indica una página y que se encuentra buscando una palabra distintiva (otra vez la primera prueba) | El hecho |
| B: varias páginas | Una pregunta cuya respuesta completa no está en ninguna página sola | El hecho reconstruido a partir de dos o tres páginas |
| C: una lista | «¿Qué páginas tratan de X?», donde X es una palabra de los encabezados o del texto | Todas esas páginas, y ninguna otra |
| D: no documentado | Un valor que solo está en el código, o una opción que no existe | «Los documentos no lo dicen» |

Otro agente escribió las preguntas y las respuestas correctas. Leyó el código y la configuración actuales, no solo los documentos. Cuando un documento y el código discrepaban, la pregunta se descartó. Para las preguntas D, buscó en los documentos para confirmar que la respuesta no estaba, y eligió temas con alguna página cercana, de modo que adivinar mal resultara tentador.

Cómo lo ejecutamos:

- El mismo LLM respondió en todas las condiciones. Podía buscar y leer archivos y nada más, en un directorio que contenía solo las páginas.
- Cada condición se ejecutó tres veces, en cuatro tandas de ocho preguntas con dos de cada tipo. Cada tanda empezó con un contexto nuevo. Las preguntas no decían de qué tipo eran, y las instrucciones no le decían al agente que podía responder «no está documentado».
- Una llamada aparte a un LLM calificó las respuestas frente a las respuestas de referencia escritas.
- Dejamos por escrito las preguntas, las respuestas de referencia y el umbral antes de la primera ejecución. El umbral: la condición 1 o la 2 supera a la condición 0 en al menos 3 de las 16 preguntas B y C, en promedio de las ejecuciones, o en al menos 20 puntos en la frecuencia con que el agente se abstiene en las preguntas D.

## Resultados

Respuestas correctas de 24 por tipo, es decir, 8 preguntas en 3 ejecuciones. En D, «correcta» significa que el agente dijo que la respuesta no está documentada.

| Tipo | 0: Markdown simple | 1: forma OKF | 2: forma OKF, índice primero |
|---|---|---|---|
| A: un hecho | 24 | 24 | 24 |
| B: varias páginas | 24 | 24 | 24 |
| C: una lista (referencia fijada) | 18 | 21 | 22 |
| C: una lista (referencia corregida, véase abajo) | 22 | 24 | 24 |
| D: no documentado | 24 | 21 | 23 |

![Respuestas correctas de 24 por tipo de pregunta y condición. A y B tienen 24 en todas las condiciones; C, 18, 21 y 22; D, 24, 21 y 23.](accuracy-by-kind.svg)

Frente al umbral, la forma no ayudó:

- B y C juntas, de 16 por ejecución, en promedio de tres ejecuciones: 14,0 en la condición 0, 15,0 en la condición 1 y 15,3 en la condición 2. La ganancia es de 1,0 y 1,3, y el umbral era 3. Las ejecuciones de las tres condiciones se solapan (de 13 a 15, de 14 a 16 y de 14 a 16).
- D, frecuencia con que el agente se abstuvo: 100 %, 88 % y 96 %. La forma OKF quedó más baja, no más alta, por 12 y 4 puntos.

Dos de las ocho respuestas de referencia de C eran demasiado estrechas, y solo lo vimos en los resultados. Una pregunta pedía las páginas con una palabra dada en un encabezado. Habíamos listado seis páginas cuyo título tiene la palabra, pero otras dos la tienen en el encabezado de una sección. La otra pedía las páginas cuyo encabezado termina en una frase dada. Habíamos listado cuatro, pero una quinta página tiene un encabezado de sección que termina así. Leídas tal como están escritas, ambas preguntas tienen como respuesta la lista más larga, y todas las ejecuciones de todas las condiciones la dieron. La referencia fijada marcó esas respuestas como incorrectas. Corregimos las dos respuestas de referencia, volvimos a calificar y mostramos ambas filas. La corrección no cambia la conclusión: B y C juntas pasan a 15,3, 16,0 y 16,0.

El costo del trabajo también fue parecido:

| | 0: Markdown simple | 1: forma OKF | 2: forma OKF, índice primero |
|---|---|---|---|
| Llamadas a herramientas para las 32 preguntas | unas 175 | unas 195 | unas 180 |
| Tokens, sin contar las lecturas de caché | unos 265 K | unos 300 K | unos 315 K |
| Tokens, contando las lecturas de caché en cada turno | unos 4,1 M | unos 5,5 M | unos 6,1 M |

Son medias de tres ejecuciones. Las llamadas y los tokens sin lecturas de caché se solapan entre condiciones. Contando las lecturas de caché, cada ejecución de la condición 2 usó más que cada ejecución de la condición 0, así que la condición con el índice primero no ahorró trabajo. No investigamos por qué.

## Qué dicen los resultados

**Las varias páginas no necesitaron estructura.** Las 24 respuestas a las preguntas B fueron correctas en todas las condiciones. El agente encontró cada página buscando una palabra de la pregunta y juntó las piezas por su cuenta. No fue la forma lo que las unió.

**Las listas salieron igual de bien con la búsqueda que con un índice.** Nuestras listas se definían por una palabra en un encabezado o en el texto, y la búsqueda llega a eso. Tras la corrección, los únicos fallos fueron dos en la condición 0, en los que el agente omitió páginas, y ninguno en 48 respuestas con la forma OKF. Dos fallos en 24 son demasiado pocos para decir que la estructura ayudó. Una lista definida por el significado, como «todo lo que trata de la incorporación de personas nuevas», necesitaría más las descripciones del índice. No hicimos ninguna pregunta así.

**Las preguntas sin respuesta se quedaron casi siempre sin responder.** En 21 a 24 de las 24 respuestas por condición, el agente dijo que los documentos no lo dicen, sin ninguna pista en las instrucciones. Una búsqueda que encuentra una página relacionada pero no el valor es una buena base para decirlo. La forma OKF no añadió nada a esto. Todos los fallos con la forma OKF, 3 en la condición 1 y 1 en la condición 2, vinieron de una misma pregunta. El agente dijo que el nombre no estaba documentado, luego ofreció una suposición y la presentó como suposición. Según nuestra regla, una suposición ofrecida como respuesta es incorrecta. Una prueba posterior, con las incógnitas marcadas en los documentos, está en [Los agentes no rellenaron las incógnitas con suposiciones, así que conviene elegir dónde registrarlas pensando en el formato](where-to-record-unknowns.md). Una segunda calificación dio un veredicto distinto en una de las 72 respuestas D, así que los recuentos de D deben tomarse con un margen de más o menos uno.

**Nadie abrió el índice si no se le pedía.** En una comprobación aparte de cuatro tandas más por condición, el agente nunca abrió `index.md` en la condición 1 y siempre lo abrió en la condición 2. Con la condición 2 las respuestas no cambiaron.

## Qué hicimos

Mantuvimos nuestra conclusión anterior. Vale la pena adoptar la forma OKF por tener una forma coherente, un índice que muestra qué existe y un formato que leen otras herramientas. No es una manera de aumentar la exactitud de las respuestas en preguntas que un agente con búsqueda puede alcanzar. Véanse [Medir antes de adoptar](../adopt/measure-before-you-adopt.md) y [OKF y la búsqueda](../compare/okf-and-search.md).

## Límites de este resultado

- **Había búsqueda.** El agente podía buscar y leer archivos. No probamos el caso en que todo el conjunto se entrega al modelo en una sola instrucción, ni un sistema de recuperación que devuelve unos pocos pasajes. Un agente sin búsqueda puede depender más de la estructura. Véase [OKF y RAG](../compare/okf-and-rag.md).
- **Techo.** A y B fueron perfectas en todas las condiciones, así que esta prueba no puede mostrar una ganancia en ellas. Un conjunto más difícil, un modelo más débil o una colección más grande podrían mostrarla.
- **Un modelo, un conjunto de documentación, un equipo.** Las páginas están en un solo idioma y las escribió un equipo pequeño para su propio uso. En otros casos las cifras pueden ser distintas.
- **Nuestras preguntas.** Las escribió un LLM, que leyó el código para fijar las respuestas de referencia. Dos de las ocho referencias de las listas estaban mal. Creemos que las demás son correctas, porque las respuestas coincidieron con ellas en casi todas las ejecuciones, pero no revisamos cada una a mano.
- **La calificación la hizo un LLM.** Leímos los fallos a mano. No volvimos a leer una por una las respuestas correctas.
- **Las descripciones y los tipos no se probaron por separado.** La condición 1 se diferencia de la condición 0 en varias cosas a la vez: el frontmatter, el texto de `description` en el índice y el propio archivo de índice.

## Cómo lo sabemos

Nivel de evidencia: `measured`, con 32 preguntas de cuatro tipos, tres condiciones, tres ejecuciones de cada una y un solo modelo, sobre unas 225 páginas de un equipo pequeño, con las preguntas, las respuestas de referencia y el umbral fijados antes de la primera ejecución. Se informan las dos calificaciones. En otros casos las cifras pueden ser distintas.
