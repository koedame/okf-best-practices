---
type: Practice
title: Leer lo que espera a una persona según lo que bloquea, y contar lo construido sobre páginas sin revisar
description: En un bundle, 237 elementos esperaban a una persona, el que más tiempo llevaba, 17 días. El elemento que más bloqueaba, unas 500 páginas, pruebas y archivos descendentes, llevaba 0 días esperando. Conviene ordenar la lectura por alcance, criterios, peso y número de descendientes antes que por días de espera, y revisar por muestreo lo que cumple los criterios.
tags: [people, review, ordering, waiting]
x-okfbp-nav-title: "Leer según lo que se bloquea"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/read-in-order-of-waiting-and-what-it-holds-up.md
x-okfbp-source-sha256: "ef50006adb30daaa44efa184e2e0ef4675fe9a76e6102edf2aa85a3f75da36f6"
---

# Leer lo que espera a una persona según lo que bloquea, y contar lo construido sobre páginas sin revisar

Una lista de elementos que esperan a una persona todavía no es un orden de lectura. Si se ordena solo por días de espera, quedan primero los más antiguos, y el más antiguo no suele ser el que tiene más trabajo apoyado en él. Contamos lo que bloquea cada elemento y ordenamos también por eso.

## Qué ocurrió

En nuestra herramienta de trazabilidad, un elemento espera a una persona cuando es una pregunta abierta que nadie ha decidido o una página sin revisión humana. El tiempo de espera se calcula con el historial del control de versiones, así que no hay nada que mantener al día.

Ejecutamos el informe de estado de la herramienta una vez, sobre un bundle, para ver cómo era la cola. El bundle tiene unos 360 conceptos y unos 1300 archivos fuente dentro del alcance.

- **Esperaban 237 elementos:** 1 pregunta abierta y 236 páginas pendientes de revisión. La espera más larga era de 17 días.
- **Entre todos bloqueaban** 103 documentos, 155 pruebas y unos 1000 archivos de implementación. La herramienta los cuenta como el trabajo que habría que rehacer si el elemento se devolviera.
- **Un elemento bloqueaba unos 500 de ellos** (40 documentos, 43 pruebas y unos 410 archivos), y llevaba 0 días esperando. Otro llevaba 13 días y bloqueaba 37.
- **81 páginas sin revisar tenían otro trabajo apoyado en ellas:** 103 documentos, 147 pruebas y unos 1000 archivos se habían construido encima sin que nadie leyera las páginas de las que partían.

El bundle no tenía ninguna regla que limitara qué páginas necesitan la lectura de una persona, así que todas contaban como algo que leer.

## Qué hicimos

Ordenamos la cola con cinco claves, en este orden y después por id, y calculamos los números cada vez a partir de las páginas y del historial. No se guarda nada.

```text
sort waiting items by:
  1. inside the release scope first
  2. does not meet the criteria (not yet verified) first
  3. weight of the requirement, heaviest first
  4. number of things downstream, largest first
  5. days waiting, longest first
  6. id, to keep the order stable
```

Otras dos reglas mantienen la lista corta.

- **Lo que cumple los criterios y no es pesado se revisa por muestreo, no se lista.** Una página que cumple los criterios entra en la lista solo si su peso es alto o superior. El resto se comprueba leyendo una muestra.
- **El alcance va primero.** Las páginas fuera del alcance de la versión se dejan fuera de la lista y se informa solo de cuántas son.

La línea de lo «construido sobre páginas sin revisar» es el mismo recuento visto al revés. Indica cuánto ha avanzado antes de la revisión, y permite ver si la cola crece más deprisa de lo que se lee.

## Qué cuesta y cuándo no conviene hacerlo

- **El peso es un juicio.** Alguien lo asigna a cada requisito, y el orden vale lo que valgan esas asignaciones.
- **Un bundle sin regla de alcance muestra una lista de cientos.** Conviene añadir la regla antes de fiarse del orden.
- **Contar lo descendente exige que los enlaces sean correctos.** Si falta un enlace, un elemento parece no bloquear nada.

## Cómo lo sabemos

Es `measured`, una sola vez: un bundle, un día, una ejecución del informe de estado. Las cifras de arriba son lo que imprimió esa ejecución, recontadas para esta página. Muestran que, en ese bundle, los días de espera y el número de descendientes señalan elementos distintos. No medimos si leer en este orden vaciaba la cola más deprisa o reducía el retrabajo. Las cifras de cada proyecto serán distintas.

Véanse [Usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo](visibility-over-enforcement.md) y [Poner los campos de confianza solo en las páginas que deben mantenerse al día con una fuente](../trust/trust-fields-where-they-pay.md).
