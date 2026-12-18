---
type: Policy
title: El inglés es la fuente, las traducciones indican cuándo se quedan atrás y la especificación prevalece en cualquier discrepancia
description: Esta guía no oficial es un bundle de OKF v0.3 escrito en inglés y traducido al japonés, al chino simplificado, al español y al coreano. Cada traducción registra la versión en inglés de la que procede e indica cuándo el inglés es más reciente; el texto es CC BY 4.0, el código es Apache-2.0 no se aceptan incidencias ni pull requests, y las preguntas y correcciones van a Discussions.
tags: [meta, translation, license]
x-okfbp-nav-title: "Cómo se mantiene esta guía"
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/how-this-guide-is-maintained.md
x-okfbp-source-sha256: "c2e7b9183e8d68157193d3d6f02bd9ea5cdac958135472044099a3daa292876e"
---

# El inglés es la fuente, las traducciones indican cuándo se quedan atrás y la especificación prevalece en cualquier discrepancia

Esta guía se escribe en inglés y se traduce a cuatro idiomas. Una página traducida indica cuándo la página en inglés ha cambiado desde que se tradujo. La guía no es oficial: cuando discrepa de la especificación de OKF, prevalece la especificación.

## Quién la publica y por qué

Publica esta guía Koedame, una comunidad de desarrolladores. Adoptamos OKF para que las herramientas pudieran rastrear nuestros documentos y buscar en ellos. Antes lo gestionábamos todo en YAML, con un formato propio y comprobaciones propias. Después vimos que OKF permitía hacer lo que queríamos, y pasamos a OKF.

Publicamos lo que aprendemos por una segunda razón. Si más equipos usan OKF, más equipos dejarán escrito qué funcionó y qué falló. Esperamos que ese conocimiento, nacido de casos de todo el mundo, nos llegue también a nosotros.

## La guía no es oficial

La guía no tiene ninguna relación con quienes mantienen la [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). No habla en su nombre. Cuando una página dice qué exige la especificación, cita la sección, y la afirmación se puede contrastar con el texto. Si una página y la especificación discrepan, prevalece la especificación y la página está equivocada.

Cada página registra en `x-okfbp-okf-version` la versión de OKF con la que se escribió. Las páginas de esta edición están escritas para OKF v0.3.

## El inglés es la fuente

Todas las páginas se escriben primero en inglés. Las traducciones son:

- japonés
- chino simplificado
- español
- coreano

Una traducción recoge las mismas afirmaciones con la misma firmeza que la página en inglés, con el mismo [nivel de evidencia](evidence-levels.md). Las claves, los nombres de tipo, las rutas de archivo y el código se quedan en inglés en todos los idiomas. Las reglas para el texto traducido están en el [tono de voz](tone-of-voice.md).

## Cada página traducida registra de qué versión en inglés procede

Cada página traducida guarda un hash de la página en inglés tal como estaba cuando se tradujo. Si la página en inglés cambia, el hash deja de coincidir y la traducción muestra un aviso de que hay una versión en inglés más reciente, con un enlace a ella. Una página desactualizada que parece vigente induce a error; una que admite su antigüedad, no.

![Una página traducida compara el hash del inglés a partir del cual se hizo con el actual e indica cuándo el inglés es más reciente.](translation-tracking.svg)

## La guía es en sí misma un bundle de OKF

La guía es un bundle de OKF v0.3, guardado en el directorio `bundle/` del repositorio. Cada página es un concepto con `type`, `title` y `description`, y cada sección tiene un `index.md` que lista sus páginas con sus descripciones. Las páginas se pueden leer como archivos del repositorio y también en el sitio web.

## Licencias

- **Texto**: CC BY 4.0.
- **Código**: Apache-2.0.

La especificación de OKF tiene su propia licencia, Apache-2.0, en su propio repositorio.

## Contribuciones y avisos

No se aceptan incidencias ni pull requests. Las preguntas, las correcciones de una página y lo que se descubra al usar OKF van a Discussions, en el repositorio. Solo añadimos un hallazgo a la guía después de comprobarlo nosotros y de asignarle su nivel de evidencia, y no copiamos el texto de una publicación en la guía. Una vulnerabilidad de seguridad es la excepción: se comunica mediante el sistema de comunicación privada de vulnerabilidades del repositorio, no en Discussions ni en ningún otro lugar público.

## Cómo cambian las páginas

Seguimos usando OKF, y lo que aprendemos con ese uso lo añadimos como páginas nuevas o como revisiones. Cuando cambia la evidencia de una página, la página se reescribe para contarlo y su nivel de evidencia se actualiza.

## Dónde encontrarla

- Repositorio: https://github.com/koedame/okf-best-practices
- Sitio web: https://okf-best-practices.koeda.me
