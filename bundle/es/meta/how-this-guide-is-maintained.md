---
type: Policy
title: El inglés es la fuente, las traducciones indican cuándo se quedan atrás y la especificación prevalece en cualquier discrepancia
description: Esta guía no oficial es un bundle de OKF v0.3 escrito en inglés y traducido al japonés, al chino simplificado, al español y al coreano. Cada traducción registra la versión en inglés de la que procede e indica cuándo el inglés es más reciente; el texto es CC BY 4.0, el código es Apache-2.0 y no se aceptan incidencias ni pull requests.
tags: [meta, translation, license]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/how-this-guide-is-maintained.md
x-okfbp-source-sha256: "56c336b79de2ca1cccb3b5787977b2da350cbc4df27b96e5d07a58494c92cde7"
---

# El inglés es la fuente, las traducciones indican cuándo se quedan atrás y la especificación prevalece en cualquier discrepancia

Esta guía se escribe en inglés y se traduce a cuatro idiomas. Una página traducida indica cuándo la página en inglés ha cambiado desde que se tradujo. La guía no es oficial: cuando discrepa de la especificación de OKF, la que tiene razón es la especificación.

## Esta es una guía no oficial

La guía no tiene ninguna relación con quienes mantienen la [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). No habla en su nombre. Cuando una página dice qué exige la especificación, cita la sección, y la afirmación se puede contrastar con el texto. Si una página y la especificación discrepan, la especificación tiene razón y la página está equivocada.

Cada página registra en `x-okfbp-okf-version` la versión de OKF con la que se escribió. Las páginas de esta edición están escritas para OKF v0.3.

## El inglés es la fuente

Todas las páginas se escriben primero en inglés. Las traducciones son:

- japonés
- chino simplificado
- español
- coreano

Una traducción recoge las mismas afirmaciones con la misma firmeza que la página en inglés, con el mismo [nivel de evidencia](evidence-levels.md). Las claves, los nombres de tipo, las rutas de archivo y el código se quedan en inglés en todos los idiomas. Las reglas para el texto traducido están en el [tono de voz](tone-of-voice.md).

## Una página traducida sabe de qué versión en inglés procede

Cada página traducida guarda un hash de la página en inglés tal como estaba cuando se hizo la traducción. Cuando la página en inglés cambia, su hash deja de coincidir y la página traducida muestra un aviso de que la versión en inglés es más reciente, con un enlace a ella. Una página desactualizada que parece vigente induciría a error a quien lee. Una página que admite su antigüedad, no.

![Una página traducida compara el hash del inglés a partir del cual se hizo con el actual e indica cuándo el inglés es más reciente.](translation-tracking.svg)

## La guía es en sí misma un bundle de OKF

La guía es un bundle de OKF v0.3, guardado en el directorio `bundle/` del repositorio. Cada página es un concepto con `type`, `title` y `description`, y cada sección tiene un `index.md` que lista sus páginas con sus descripciones. Las páginas se pueden leer como archivos del repositorio y también en el sitio web.

## Licencias

- **Texto**: CC BY 4.0.
- **Código**: Apache-2.0.

La especificación de OKF tiene su propia licencia, Apache-2.0, en su propio repositorio.

## Contribuciones y avisos

No se aceptan incidencias ni pull requests. La única excepción es una vulnerabilidad de seguridad: se comunica mediante el sistema de comunicación privada de vulnerabilidades del repositorio, no en público.

## Cómo cambian las páginas

Seguimos usando OKF y añadimos lo que aprendemos de ese uso como páginas nuevas o como revisiones. Cuando cambia la evidencia de una página, la página se reescribe para comunicarlo, y su nivel de evidencia cambia con ella.

## Dónde encontrarla

- Repositorio: https://github.com/koedame/okf-best-practices
- Sitio web: https://okf-best-practices.koeda.me
