---
type: Concept
title: OKF nos dio una forma uniforme y un índice legible, no mejor detección ni mejores respuestas
description: Pasar nuestra documentación a OKF dio a cada página una misma forma y permitió usar el índice como tabla de consulta. No mejoró la detección de contenido desactualizado ni la exactitud de las respuestas de un LLM en nuestras pruebas, y costó una línea de índice por página, un checker y una migración página por página.
tags: [adoption, costs, evidence]
x-okfbp-nav-title: "Beneficios y costos"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/benefits-and-costs.md
x-okfbp-source-sha256: "9a81453e206dc7a6f6d3f571705fac50d5908681bce4bac2dacb5f5a32fce4a5"
---

# OKF nos dio una forma uniforme y un índice legible, no mejor detección ni mejores respuestas

OKF nos dio una forma uniforme y un índice que dice qué existe. No nos dio una mejor detección de páginas desactualizadas ni respuestas más correctas de un agente LLM. Por página, los costos fueron pequeños; en conjunto, se notaron.

Nivel de evidencia: `experienced`. Le ocurrió a un equipo pequeño con unos 3000 archivos Markdown repartidos en varios [bundles](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). Algunas partes se midieron, y esas cifras indican qué se midió y sobre qué volumen. Las cifras de otros equipos pueden diferir.

## Qué ocurrió

Primero medimos si pasar a la forma de OKF (tipos, enlaces y archivos de índice) mejoraría dos cosas: detectar páginas desactualizadas y obtener respuestas correctas de un agente LLM. No mejoró ninguna, y decidimos no adoptarlo. En menos de una semana cambiamos de decisión por otro motivo: una forma uniforme, un índice que muestra cada página con una descripción y archivos que las herramientas ajenas a OKF pueden leer. La detección de páginas desactualizadas se quedó en el sistema que ya teníamos, que lee el historial de git. Cómo se sucedieron las dos decisiones se cuenta en [Medir antes de adoptar](../adopt/measure-before-you-adopt.md).

## Qué ganamos

- **La misma forma en todas las páginas.** Cada página lleva `type`, `title` y `description`, y un checker puede decir exactamente qué falta. Véase [Exigir tres claves](../frontmatter/require-three-keys.md).
- **Un índice que sirve para consultar.** En una biblioteca de unas 1000 fichas de referencia, cada `description` indica para qué sirve la ficha. Leer el índice de fichas, de unas 1000 líneas, basta para encontrar una. Véase [Las descripciones convierten el índice en una tabla de consulta](../index-and-log/descriptions-make-the-index-a-lookup.md).
- **Archivos que otras herramientas pueden leer.** El validador oficial se ejecutó sobre más de una docena de nuestros bundles sin errores. Un agente lee los archivos como Markdown corriente, sin ninguna API especial. Véase [OKF frente a una wiki](../compare/okf-and-a-wiki.md).

## Qué no ganamos

- **Detección de páginas desactualizadas.** Añadir hashes de las fuentes al frontmatter de unas 220 páginas produjo los mismos candidatos que ya nos daba el historial de git. Véase [El contenido desactualizado según el historial](../staleness/staleness-from-history.md). Tratar los enlaces entre páginas como dependencias multiplicó las advertencias por unas 14 y subió la recuperación (recall) solo 2,6 puntos, del 54,2 % al 56,8 %. Véase [Los enlaces no son dependencias](../links/links-are-not-dependencies.md).
- **Exactitud de las respuestas.** Hicimos 24 preguntas a un agente LLM sobre tres versiones de la documentación: tal como estaba, con hashes de las fuentes añadidos y en forma de OKF. Las tres versiones obtuvieron 23 de 24. Hicieron 16, 20 y 20 llamadas a herramientas y consumieron unos 117 000, 111 000 y 122 000 tokens: la versión en forma de OKF fue la que más tokens gastó. Fue una sola ejecución, y cada pregunta pedía un dato que una palabra distintiva podía encontrar con grep. Véase [La estructura no mejoró la exactitud](../agents/structure-did-not-raise-accuracy.md) y [OKF y la búsqueda](../compare/okf-and-search.md).

## Qué costó

- **Una línea de índice por página, y los índices crecen.** Habíamos previsto índices de 150 a 190 líneas. Al medirlos, dos tenían unas 220 y 230 líneas, y el índice de fichas, unas 1000. Véase [Los índices crecen](../index-and-log/indexes-grow.md).
- **Un checker.** La especificación no hace cumplir las reglas propias, así que escribimos un checker y lo ejecutamos en las pruebas y antes de fusionar. Véase [Hacer cumplir con comprobaciones, no con prosa](../checks/enforce-with-checks-not-prose.md). Como se ejecuta a menudo, hubo que acelerarlo: de 4,0–4,9 segundos a 1,4–1,9 segundos sobre unas 1700 páginas. Véase [Acelerar el checker](../checks/make-the-checker-fast.md).
- **Una migración lenta, a propósito.** Unas 360 páginas llevaron seis días desde la decisión, porque cada `description` se escribió después de leer la página y las tandas solo se ejecutaban cuando había capacidad libre: el trabajo pendiente esperó cinco días, y después las tandas en sí se integraron en unas 2 horas y 20 minutos. Unas 1000 fichas de referencia entraron en ocho tandas de unas 125. Véase [Migrar un directorio cada vez](../adopt/migrate-one-directory-at-a-time.md).
- **Efectos secundarios en otras herramientas.** Al enviar páginas a una wiki, el frontmatter aparecía como texto suelto, y sus líneas contaban para un límite de líneas. Véase [El frontmatter rompe las exportaciones](../adopt/frontmatter-breaks-exports.md). Algunos archivos no admitían frontmatter en absoluto y necesitaron una lista de exclusiones. Véase [Las exclusiones necesitan motivos](../adopt/exclusions-need-reasons.md).
- **Una especificación que se mueve.** OKF tuvo cuatro cambios importantes en sus dos primeras actualizaciones, de v0.1 a v0.3 (OKF v0.3 §12 permite cambios importantes en versiones menores antes de la 1.0). Para que nos afectaran lo menos posible, solo exigimos tres claves estables. Véase [Cuatro cambios importantes en dos actualizaciones](../versions/four-breaking-changes-in-two-upgrades.md).
- **Más contexto, si un índice se pone donde no debe.** En una prueba, poner en forma de OKF los archivos que un agente carga en cada llamada, con un índice entre ellos, hizo pasar ese texto de unos 65 000 a unos 90 000 bytes. Véase [Los índices en el contexto siempre cargado](../index-and-log/indexes-in-always-loaded-context.md).

| | Lo que observamos |
|---|---|
| Ganancia | La misma forma en todas las páginas; un índice que funciona como tabla de consulta; archivos que las herramientas ajenas pueden leer |
| Sin ganancia | Mejor detección de páginas desactualizadas; mejor exactitud de las respuestas del LLM; menos tokens |
| Costo | Una línea de índice por página; un checker que hay que mantener; una migración página por página; efectos secundarios en las exportaciones; una especificación que todavía cambia |

## Cuándo compensa

Si el problema es que nadie sabe qué documentación existe, o que un agente necesita ver qué contiene un directorio antes de abrir archivos, a nosotros nos compensó. Si el problema son las páginas desactualizadas o las respuestas erróneas, OKF por sí solo no arregló ninguno de los dos en nuestro caso. Qué puede añadir una herramienta construida sobre el formato, y de dónde salen sus reglas, está en [Qué hace con OKF una herramienta de trazabilidad](what-tools-can-do-with-okf.md). Conviene leer [Cuándo no usar OKF](when-not-to-use-okf.md) antes de empezar.

## Cómo lo sabemos

Nivel de evidencia de la página en conjunto: `experienced`. Es lo que le ocurrió a un equipo pequeño con un solo conjunto de documentación, anotado a medida que ocurría. Las partes con cifras se midieron: una reproducción de unos cinco meses de historial (unos 2200 commits) para la detección de páginas desactualizadas, una ejecución de 24 preguntas sobre tres versiones de la documentación, el número de líneas de los índices y los tiempos del checker antes y después de cada cambio. Para esta guía volvimos a medir una parte sobre los archivos actuales: los tres índices tienen unas 220, 230 y 1000 líneas; el validador oficial informa de 0 errores en cada uno de los 11 bundles que cubre nuestro checker, unos 1700 conceptos; todos esos conceptos llevan `type`, `title` y `description`, ya que nuestro checker exige las tres claves e informa de 0 problemas; y los commits de la migración no cambiaron el nombre de ningún archivo ni eliminaron ninguna línea del cuerpo. La afirmación central, que la forma y el índice compensaron estos costos, es una valoración y sigue siendo `experienced`. No hemos repetido estas mediciones con la documentación de otro equipo.
