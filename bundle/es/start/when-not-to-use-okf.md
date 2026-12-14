---
type: Concept
title: En una consulta de 24 preguntas, un índice de títulos y descripciones encontró las 24 con una docena de páginas y una lista de nombres cortos, unas 21, y la diferencia no creció con 48 ni con 156 páginas
description: Lo que OKF aporta es una forma con tipos e índice. Si la búsqueda ya encuentra lo que necesitan los lectores, o ninguna persona ni agente lee el índice, se asumen los costos sin obtener ese beneficio. Esperábamos lo mismo para un conjunto pequeño de páginas, pero en estas condiciones un índice encontró las 24 respuestas de la consulta con una docena de páginas y una lista de nombres cortos de página, unas 21. Con 48 y 156 páginas la diferencia fue de unas 6 y 4 preguntas, así que no creció con el tamaño.
tags: [adoption, alternatives, costs]
x-okfbp-nav-title: "Cuándo no usar OKF"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/when-not-to-use-okf.md
x-okfbp-source-sha256: "f8e58dfee3c4818833b5fc0b70d9d3a279930a89ee1aa621e9c4fffc6bf42280"
---

# En una consulta de 24 preguntas, un índice de títulos y descripciones encontró las 24 con una docena de páginas y una lista de nombres cortos, unas 21, y la diferencia no creció con 48 ni con 156 páginas

OKF da a la documentación una forma con tipos e índice, y cuesta una línea en un índice por cada página, un checker y una migración. Si nada en la situación aprovecha esa forma, se asumen los costos sin obtener el beneficio.

Nivel de evidencia: `measured` para el título, sobre 24 preguntas acerca de las propias páginas de esta guía, respondidas por un agente LLM. Los demás casos de esta página parten de lo que OKF nos aportó y nos costó, que otras páginas recogen con su propio nivel de evidencia, y de la [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). La situación de cada equipo puede diferir de maneras que cambien la respuesta.

## La búsqueda ya llega a las respuestas

En nuestra prueba, un agente LLM respondió 24 preguntas casi igual de bien con la documentación sin más que con la documentación en forma de OKF: 23 de 24 en todas las condiciones, y la forma de OKF usó algo más de tokens. Cada una de esas preguntas pedía un dato que una palabra distintiva podía encontrar con grep. Véase [La estructura no mejoró la exactitud](../agents/structure-did-not-raise-accuracy.md) y [OKF y la búsqueda](../compare/okf-and-search.md).

Por tanto, si los lectores hacen sobre todo preguntas que ya responden grep, un buscador del sitio o la recuperación mediante embeddings, añadir tipos e índices no hará esas respuestas más correctas. La recuperación y OKF actúan en capas distintas, y pueden usarse las dos. Medimos una parte estrecha de la comparación, un índice frente a la recuperación por palabras clave y mediante embeddings en un solo bundle pequeño: todos los métodos encontraron los datos sueltos, y solo leer el índice respondió con exactitud a las preguntas de listas. Véase [OKF y RAG](../compare/okf-and-rag.md).

## Hay pocas páginas

Donde OKF nos compensó fue en el índice: una línea por página, con una descripción, que se lee sin abrir ninguna página. Esperábamos que rindiera más cuantas más páginas hubiera, y que con una docena de páginas una lista en un README hiciera el mismo trabajo. Los costos fijos no bajan aunque haya pocas páginas: frontmatter en cada página, un vocabulario de tipos que acordar y un checker que mantener en marcha. Véase [Beneficios y costos](benefits-and-costs.md).

Más tarde lo vimos en doce bundles pequeños que mantenemos para proyectos aparte, cada uno con 4 a 11 documentos. En los doce, entre el 89 % y el 96 % de los commits de cada bundle eran actualizaciones automáticas de la herramienta. En seis de ellos, el archivo de configuración de la herramienta tenía por sí solo unas 86 líneas, entre el 12 % y el 50 % de las líneas de todos los documentos del bundle juntos. En los otros seis, el informe de trazabilidad que genera nuestra herramienta medía entre unas 4 y 7 veces lo que los documentos que describía. Ninguno de estos costos bajó con el número de páginas. Véase [ruido en el registro de cambios](../index-and-log/log-noise.md).

Después probamos la propia consulta, dos veces. Primero escribimos 12 preguntas sobre páginas de esta guía, cada una con una sola página correcta, y dimos a un agente LLM una lista de nombres cortos de página o un índice con títulos y descripciones. Con solo las 12 páginas correctas en la lista, las dos formas encontraron 12 de 12 en tres ejecuciones cada una. Con todas las páginas de la guía, unas 150, el índice encontró 11 de 12 y la lista, 10. Esas preguntas nombraban su tema, así que las dos formas quedaron cerca de la puntuación máxima.

La segunda prueba usó 24 preguntas nuevas, cada una de las cuales describía lo que había visto un lector en lugar de nombrar el tema, y cinco ejecuciones de cada condición. Con una docena de páginas, en dos conjuntos de 12 preguntas, el índice encontró las 24 en todas las ejecuciones y la lista, unas 21: 8,8 de 12 en un conjunto y 12 de 12 en el otro. Con 48 páginas, el índice encontró 23,6 de media y la lista, 17,2. Con las 156 páginas en la lista, el índice encontró unas 21 y la lista, unas 17.

Así que, en esta prueba, la lista no hizo el trabajo del índice ni siquiera con una docena de páginas, lo contrario de lo que esperábamos. La diferencia tampoco creció con el número de páginas: unas 3 preguntas con 12 páginas, 6 con 48 y 4 con 156. Los fallos de la lista con una docena de páginas fueron sobre todo las mismas tres preguntas, una de ellas en todas las ejecuciones, en las que un nombre corto apuntaba a la página equivocada de entre las 12.

Lo que sacamos de esto es razonamiento, no una medición más. Los costos fijos de arriba siguen valiendo para un conjunto pequeño, pero las descripciones de un índice ayudaron incluso ahí. Si un conjunto pequeño se mantiene como Markdown sin más, una lista con una línea de descripción por página se acerca más a la forma que dio buen resultado; esa lista no la probamos.

## Nuestras comprobaciones no dijeron cuándo un bundle no hacía falta

Otro de nuestros bundles de proyecto encaja de lleno en esta página: 18 notas, un registro de decisión y un registro de seguridad, sin enlaces de trazabilidad entre documentos y sin diseños de pruebas. Sus documentos no están vinculados al código, así que las partes de la herramienta que siguen al código y a las pruebas no tienen nada que seguir. El conocimiento del dominio propio del proyecto, unas 430 entradas, se quedó en su repositorio en un formato propio, fuera del bundle. El bundle se convirtió en un lugar para notas.

El informe de salud de la herramienta para ese bundle decía que no había recomendaciones y que la forma parecía sostenible. Nuestro checker no informó de ningún error; su única advertencia era que 40 archivos de prueba no estaban vinculados a ningún diseño de pruebas. Ninguna de estas comprobaciones está hecha para decir «esto no hace falta», y ninguna lo dijo. Si merece la pena mantener un bundle es una cuestión de criterio, y tiene que decidirla una persona según el uso que se le da.

## Nadie lee el índice

Si ninguna persona abre el índice, y los agentes reciben los archivos por búsqueda o por una lista fija en lugar de leer primero el índice, se pierde el beneficio principal. El índice sigue creciendo con cada página que se añade. Véase [Los índices crecen](../index-and-log/indexes-grow.md).

## Otros casos en los que OKF no encaja

- **Archivos que una herramienta lee en una forma fija.** Las plantillas que se copian en prompts, los informes que un script reescribe en cada ejecución y el texto fijo de los benchmarks cambian de significado al añadirles frontmatter. Conviene dejarlos fuera. Los archivos sin `type` se omiten y no afectan a la conformidad (OKF v0.3 §3.2). Véase [Decidir qué queda fuera](../adopt/decide-what-stays-outside.md) y [Las exclusiones necesitan motivos](../adopt/exclusions-need-reasons.md).
- **Páginas que se envían a otro sitio sin cambios.** En una wiki, el frontmatter aparece como texto suelto y cuenta para los límites de tamaño. Véase [El frontmatter rompe las exportaciones](../adopt/frontmatter-breaks-exports.md).
- **Texto que se carga en cada llamada de un agente.** Un índice en ese texto ocupa contexto en cada llamada. Véase [Los índices en el contexto siempre cargado](../index-and-log/indexes-in-always-loaded-context.md).
- **El problema son las páginas desactualizadas.** La especificación ofrece `stale_after`, un instante absoluto a partir del cual hay que volver a comprobar el contenido (OKF v0.3 §5.5), pero ninguna de sus claves contiene un hash del contenido. Nuestra detección salió del historial de git, no de OKF. Véase [El contenido desactualizado según el historial](../staleness/staleness-from-history.md) y [Con baja precisión no se bloquea](../staleness/low-precision-means-no-blocking.md).
- **Hacen falta relaciones con tipo.** Un enlace no tiene tipo (OKF v0.3 §2), y los tipos de relación se consideraron y se aplazaron (OKF v0.3 §12.2). Si los documentos dependen de relaciones como «deriva de» o «verifica», habrá que construirlas con claves de extensión. Véase [Lo que el frontmatter no pudo hacer por sí solo](../limits/what-yaml-alone-cannot-do.md).
- **No se pueden absorber cambios de formato.** Antes de la 1.0, una versión menor puede contener cambios importantes (OKF v0.3 §12), y la especificación no dice cuándo llegará la 1.0. Véase [Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](../versions/four-breaking-changes-in-two-upgrades.md).

## Usar solo una parte de OKF es una opción

La elección no es de todo o nada. Como los archivos sin `type` se omiten (OKF v0.3 §3.2), es posible convertir un directorio y dejar el resto como está. Véase [Los bundles mixtos son válidos](../adopt/mixed-bundles-are-valid.md).

Dentro de un bundle adoptado, no todos los campos tienen sentido en todas las páginas. Cuando pusimos hashes de las fuentes en todas las páginas, solo 4 de 40 advertencias muestreadas apuntaban a una página que se había quedado incorrecta, una precisión del 10 %. Acotamos la comprobación a las pocas páginas que tenían que seguir a una fuente. Véase [Acotar las comprobaciones](../checks/scope-checks-narrowly.md) y [Campos de confianza donde compensan](../trust/trust-fields-where-they-pay.md).

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Antes de las ejecuciones escribimos 24 preguntas sobre las páginas de esta guía, cada una con una sola página correcta, y un script puntuó las respuestas con esa clave. Un agente LLM con un nivel de razonamiento bajo y sin herramientas respondió a partir de una lista de nombres cortos de página o de un índice de títulos y descripciones. Se ejecutó cinco veces por condición, con 12, 48 y 156 páginas. La prueba anterior, de 12 preguntas, se puntuó de la misma manera, con tres ejecuciones por condición.

Antes de las ejecuciones principales probamos la lista completa tres veces con cada versión de las preguntas, y esas ejecuciones no se cuentan. Las dos primeras versiones eran demasiado fáciles, así que reescribimos las preguntas dos veces. Una sola persona escribió las preguntas mientras leía los títulos y las descripciones de las páginas correctas, lo que puede favorecer al índice. Los nombres cortos salen de nuestro propio frontmatter, y la consulta la hizo un modelo, no una persona. Solo probamos dos conjuntos de 12 páginas, y en uno de ellos las dos formas encontraron las 12.

El resto de la página no está medido. Los casos en que la búsqueda ya responde o nadie lee el índice, y los demás casos, se deducen de lo que OKF nos aportó y nos costó, o del texto de la especificación, citado por sección. No probamos OKF con un equipo que nunca lea su índice. Las mediciones que respaldan la primera sección, una ejecución de 24 preguntas, están en las páginas a las que remite.

Las observaciones de bundles pequeños son experiencia vivida. Contamos doce bundles de proyecto con 4 a 11 documentos cada uno, en un momento dado: las líneas de configuración, la proporción de commits que eran actualizaciones automáticas de la herramienta y el tamaño de los informes generados. En otro bundle más, de 20 documentos, leímos el informe de salud de la herramienta y la salida del checker. No comparamos estos bundles con los mismos proyectos sin OKF, y no tenemos constancia de si alguien leyó sus índices. Un costo sí lo contamos: en nuestra migración, una página sin frontmatter ganó normalmente 5 líneas y una que ya tenía frontmatter ganó 3, más una línea en un índice. Además, unos 340 archivos Markdown que una herramienta lee o escribe con una forma fija tuvieron que excluirse mediante una tabla de 7 entradas. Esos costos por página son los mismos para un conjunto de una docena de páginas; no separamos el tamaño del checker del de las demás comprobaciones que ejecuta.
