---
type: Concept
title: Qué cambió con unos 3000 archivos
description: Con unos 3000 archivos Markdown repartidos en muchos bundles, el formato aguantó, pero con el tamaño crecieron tres cosas (el tiempo de ejecución del checker, la longitud de los índices y los fallos en las herramientas que rodean al bundle). Un bundle por directorio y un único recorrido por todos ellos mantuvieron el trabajo manejable.
tags: [scale, performance, index]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/at-three-thousand-files.md
x-okfbp-source-sha256: "b71393a02a6803a92797db81a44564867e7598f33ec0d1eb4541824d96989c95"
---

# Qué cambió con unos 3000 archivos

Nuestros bundles reúnen en total unos 3000 archivos Markdown. El formato en sí no se resintió con ese tamaño. Con el número de archivos crecieron, en cambio, el tiempo que tardaba el checker, la longitud de los índices y la cantidad de herramientas de alrededor del bundle que el frontmatter rompió.

Estos números proceden de un solo recuento de nuestro propio repositorio. Una colección con menos páginas, pero más largas, o con más agentes llamando al checker, daría números distintos.

## Qué son los 3000 archivos

Contamos todos los archivos `.md` de todos los bundles, incluidos `index.md` y `log.md`: unos 3100. La mayoría de los archivos están en unos pocos bundles grandes.

![Un almacén de unos 1400 archivos, unos 1000 de ellos fichas de referencia, contiene casi la mitad de todos los archivos; los demás bundles contienen entre unas decenas y unos cientos de archivos cada uno.](at-three-thousand-files.svg)

| Bundle | Archivos |
|---|---|
| Un almacén de fichas de referencia y sus páginas de apoyo | unos 1400, de los cuales unos 1000 son fichas |
| Documentos de trazabilidad (requisitos, diseños, pruebas) | unos 350 |
| Registros de decisión | unos 220 |
| Páginas de instrucciones | unos 190 |
| Páginas de perfil | unos 130 |
| Cuatro bundles pequeños | unos 80 en total |
| Todo lo demás | unos 750 |

Cuando decidimos pasar a OKF nuestros directorios principales de documentación, unas 360 de sus páginas no tenían frontmatter. Otros almacenes, entre ellos el de las fichas de referencia, se convirtieron más tarde de la misma manera.

## Qué creció con el tamaño

### El tiempo de ejecución del checker

Un checker propio lee el frontmatter de todas las páginas y comprueba su forma y que todas sean alcanzables. Con unas 1700 páginas tardaba de 4,0 a 4,9 segundos por ejecución. Una vez al día habría sido tolerable, pero se llamaba muy a menudo: en un recuento de los comandos de shell que ejecutaron nuestros agentes, unos 660 de unos 54 000 eran este checker. La mayor parte del tiempo se iba en analizar YAML. Lo redujimos a entre 1,4 y 1,9 segundos con un analizador más rápido y leyendo cada página una sola vez; después guardamos en caché los resultados del análisis y, más tarde, reescribimos el checker en un lenguaje compilado. Véase [acelerar el checker](../checks/make-the-checker-fast.md).

En otro bundle, de unos 1300 documentos, la causa de la lentitud fue distinta: no leer archivos, sino recalcular resultados en cada llamada. Véase [recalcular, no leer](recomputation-not-reading.md).

### Longitud de los índices

Un índice tiene una línea por concepto (OKF v0.3 §8). Dos de nuestros índices superaron las 220 líneas, y el índice de fichas de referencia tiene unas 1000 líneas, una por ficha. La especificación permite un `index.md` en cualquier nivel del árbol, sin frontmatter por debajo de la raíz (OKF v0.3 §8), de modo que un grupo grande puede tener su propio índice un nivel más abajo. Eso mantiene legible cada índice, pero no hace más corto el total. Véase [los índices crecen](../index-and-log/indexes-grow.md).

### Fallos alrededor del bundle

Cuantos más archivos llevan frontmatter, más herramientas se topan con él. Tres de ellas fallaron:

- Una comprobación de tamaño que limitaba el número de líneas de una página de entrada contaba el frontmatter como contenido.
- Las páginas enviadas a una wiki mostraban el frontmatter como texto. Véase [el frontmatter rompe las exportaciones](../adopt/frontmatter-breaks-exports.md).
- Un benchmark cuyos textos de tareas estaban fijados por un hash de su contenido habría cambiado si les hubiéramos añadido frontmatter, así que esos archivos quedan fuera: figuran, con su motivo, en una tabla de exclusiones. Véase [las exclusiones necesitan motivos](../adopt/exclusions-need-reasons.md).

## Qué lo mantuvo manejable

**Un bundle por directorio.** Cada directorio de documentos de primer nivel es su propio bundle, con su propio `index.md` en la raíz que declara `okf_version` (OKF v0.3 §8.1). Un bundle puede ser un subdirectorio de un repositorio mayor (OKF v0.3 §2, §3). Un problema en un bundle no se esconde en una lista de 3000 archivos.

**Un único recorrido por todos los bundles.** El checker recorre el árbol una sola vez y comprueba todos los bundles en esa pasada, en lugar de una vez por bundle. Los resultados del análisis se guardan en caché según el contenido del archivo, de modo que una página sin cambios no se vuelve a analizar.

**Comprobaciones limitadas a donde aportan algo.** Las comprobaciones que necesitan frontmatter adicional, como los hashes de contenido, se ejecutan solo en las pocas páginas que lo llevan, no en las 3000. Véase [acotar las comprobaciones](../checks/scope-checks-narrowly.md).

## Qué no cambió

El validador oficial no informó de ningún error al ejecutarlo sobre nuestros bundles. El tamaño nos costó tiempo de ejecución y trabajo de mantenimiento; no hizo que las páginas dejaran de ser conformes.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Se basa en un recuento de archivos `.md` en todos los bundles, en tiempos de ejecución del checker medidos antes y después de cada cambio, con unas 1700 páginas, y en el número de llamadas, sacado de un recuento de los comandos de shell de los agentes. Las demás observaciones las vivimos, pero no las medimos.
