---
type: Practice
title: "Antes de importar el trabajo de otras personas, decidir qué puede quedarse en el historial"
description: El historial de git no se edita a bajo costo, así que antes de importar conviene decidir, para cada tipo de fuente, qué puede conservar un bundle, como un resumen, los puntos clave y citas cortas. Trazamos la línea solo para las transcripciones de vídeo y dejamos sin trazar la de los artículos. Esta página no ofrece asesoramiento jurídico.
tags: [adoption, third-party, history]
x-okfbp-nav-title: "Qué puede quedarse en el historial"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/decide-what-may-stay-in-history-before-importing.md
x-okfbp-source-sha256: "4953c63e30ef06495abfd87595e7c3cfa99a1e34fd23c210b5836842e0a0b78f"
---

# Antes de importar el trabajo de otras personas, decidir qué puede quedarse en el historial

Un bundle suele ser un repositorio git, y lo que se confirma queda en su historial aunque después se borre el archivo. Al importar texto escrito por otras personas, conviene decidir primero qué puede conservar el bundle, tipo por tipo. La línea se deja escrita en la decisión y en el procedimiento. Hay que trazarla para cada tipo que se importe, no solo para el primero en el que se pensó.

Esta página describe cómo razonamos. No es asesoramiento jurídico y no dice qué está permitido conservar. Eso es una cuestión para el propio asesor jurídico y para los términos de cada fuente.

## Qué esperábamos

Estábamos trasladando a un bundle un conjunto de páginas de referencia sobre personas públicas. Cada persona tenía una página de perfil, y cada perfil citaba notas de fuentes escritas sobre su trabajo: charlas en vídeo, artículos, entrevistas y libros. Algunas fuentes eran texto completo de otras personas.

Esperábamos que la transcripción completa del vídeo de un tercero fuera un problema imposible de deshacer. Podríamos borrar el archivo más tarde, pero el commit seguiría ahí. Por eso escribimos la línea en la decisión antes de importar una sola fuente: **trasladar el resumen, los puntos clave y las citas cortas, y no trasladar la transcripción completa.** El motivo que consta es que el texto completo del vídeo de un tercero no debe entrar en un historial que no se puede editar. Un segundo motivo es que la regeneración del perfil solo lee el resumen inicial, así que el texto completo no hacía falta.

No hemos pagado por la elección contraria, así que no podemos decir cuánto habría costado. Esto es una expectativa, y por eso el nivel de evidencia es `anticipated`.

## Qué hicimos

Dejamos la línea en dos sitios, la decisión y el procedimiento para añadir una fuente, y le dimos una forma que se puede comprobar:

```yaml
# A source note for a video: summary, key points and quotes only
---
type: Source
title: A talk on how the prototype was built
description: Summary and key points of a conference talk. The transcript is not kept.
x-acme-source-kind: video
---
Full transcript not kept here. Fetch it again from the source URL if you need it.
```

Recontamos el resultado. La decisión nombraba 71 vídeos. El bundle tiene 71 notas con la observación «transcripción no conservada», así que las cifras coinciden. El bundle tiene 75 notas cuyo tipo de fuente es vídeo o televisión. Cuatro de ellas no llevan la observación, pero tienen la misma forma de resumen y citas. La mitad de las notas de vídeo ocupa menos de unos 0,8 KB. La mayor, de unos 11 KB, es un resumen largo con citas.

## Dónde no se trazó la línea

El mismo bundle conserva el texto completo de artículos. Nuestro procedimiento dice que, cuando la fuente es un artículo, se guarde el artículo mismo, y la mayor nota de artículo ocupa unos 21 KB, unas 26 veces la mediana de las notas de vídeo. Las notas de entrevistas, otro tipo que la decisión tampoco nombraba, llegan a unos 32 KB. La decisión daba un motivo para los vídeos y ninguno para los artículos. El procedimiento solo indica comprobar los términos de la fuente en un registro aparte. Nada de lo que escribimos dice si un artículo o una entrevista completos pueden quedarse en el historial.

Es decir, trazamos una línea para un solo tipo de fuente y los demás tipos quedaron como estaban. No dejamos escrito que aquello fuera una elección. Quien leyera la decisión podría pensar que se habían considerado todos los tipos. Al hacer la importación, conviene escribir la línea por tipo (vídeo, artículo, libro, otro) antes de empezar, y decir para cada uno qué se conserva y qué se vuelve a obtener de la fuente.

## Qué costó y cuándo no conviene hacerlo

- **Un resumen es menos que el original.** Se renuncia a la búsqueda de texto completo sobre la fuente y a su redacción exacta. Las citas se mantienen cortas, y todo lo más largo se vuelve a obtener de la URL de la fuente.
- **La línea puede moverse.** Una regla que dice «solo resúmenes» no puede aplicarse a un bundle que ya contiene texto completo, porque el historial ya lo tiene. Un cambio de la línea no deshace los commits pasados, y por eso conviene trazarla antes.
- **No sustituye a preguntar.** Que una fuente concreta pueda conservarse de alguna forma depende de sus términos y de la ley del lugar donde se esté. No examinamos ninguna de las dos cosas.

## Cómo lo sabemos

Nivel de evidencia: `anticipated`. La decisión se tomó antes de la importación, a partir de una preocupación razonada y no de un incidente. Recontamos el resultado: 71 notas con la observación, 75 notas del tipo vídeo y los tamaños de las notas de vídeo, de artículo y de entrevista. Una versión anterior de esta página daba unos 1,3 KB para la mayor nota de vídeo y unas 16 veces para la proporción con los artículos; el recuento da unos 11 KB y, frente a la mediana de las notas de vídeo, unas 26 veces.

También contamos, sin hacerlo, lo que tocaría deshacer la importación. La importación fue un solo commit, y ningún commit posterior cambió las notas de fuente. Pero en las dos semanas y media siguientes se hicieron encima unos 4400 commits, y quitar un archivo del historial cambia el ID de todos ellos. Cuando contamos, solo en una máquina había 58 copias de trabajo del repositorio. No ejecutamos la reescritura, así que no tenemos cifras de tiempo ni de esfuerzo para ella. No encontramos, ni buscamos, ningún caso en que conservar más nos hubiera perjudicado. No examinamos si los artículos que conservamos pueden quedarse en el historial.
