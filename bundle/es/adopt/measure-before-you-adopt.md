---
type: Practice
title: Decidir qué se espera de OKF y después medirlo
description: Medimos OKF frente a las dos cosas que esperábamos, una mejor detección de contenido desactualizado y mejores respuestas de los agentes, no encontramos ninguna mejora y lo descartamos. Cinco días después lo adoptamos por otro motivo, una forma uniforme y un índice legible, con un remedio para cada uno de los tres costos que había dejado al descubierto la medición.
tags: [adoption, measurement, costs]
x-okfbp-nav-title: "Medir antes de adoptar"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/measure-before-you-adopt.md
x-okfbp-source-sha256: "8224d2cc1c28bd5cf5c16be1af391832b0d5ef5ac3f08349dfdf1fd546d6bb81"
---

# Decidir qué se espera de OKF y después medirlo

Antes de adoptar OKF, conviene anotar qué se espera que mejore y comprobarlo con los propios documentos. Nuestra prueba echó por tierra los motivos con los que empezamos, pero, gracias a los costos que sacó a la luz, adoptarlo más tarde resultó viable.

## Qué ocurrió

Teníamos un directorio de documentación y un conjunto de archivos de reglas para un agente de programación, unas 220 páginas en total. Cada vez que cambiaban los scripts o la configuración que describían, las páginas se quedaban desactualizadas. Esperábamos dos cosas de OKF: que su estructura nos ayudara a detectar páginas desactualizadas, y que un agente respondiera con más exactitud a preguntas sobre nuestro sistema a partir de un bundle con tipos e índice.

La especificación estaba entonces en la v0.2. Comparamos tres versiones del mismo repositorio y fijamos los umbrales antes de la ejecución: al menos 10 puntos más de recuperación (recall) en la detección de contenido desactualizado, o al menos 3 respuestas correctas más.

| Condición | Qué añadimos | Páginas tocadas |
|---|---|---|
| 0 | Nada | 0 |
| 1 | Una lista `sources` con un hash del contenido en cada página | unas 220 |
| 2 | La condición 1, más `type`, `title`, `description`, las menciones de otras páginas reescritas como enlaces y dos archivos `index.md` | unas 220, más 2 índices |

## Qué medimos

**Contenido desactualizado.** Reprodujimos unos 150 días de historial, unos 2200 commits. Un par se consideraba «desactualizado» cuando cambiaba un archivo nombrado en una página y, en un plazo de 14 días, se editaba la página para quitar ese nombre. Había unos 1400 pares así.

- Recuperación (recall): 54,2 % en la condición 1, 56,8 % en la condición 2 (+2,6 puntos).
- Advertencias: unas 1900 en la condición 1. La condición 2 añadió unas 26 000 más, unas 14 veces más, porque un cambio se propagaba por los enlaces a través de páginas centrales.
- Precisión: en una muestra aleatoria de 40 advertencias de la condición 1, 4 (10 %) apuntaban a una página que se había quedado incorrecta o incompleta.

**Respuestas.** 24 preguntas de un solo dato, con las respuestas correctas fijadas leyendo los scripts y la configuración vigentes. El mismo modelo, una ejecución por condición.

| | Condición 0 | Condición 1 | Condición 2 |
|---|---|---|---|
| Correctas | 23/24 | 23/24 | 23/24 |
| Llamadas a herramientas | 16 | 20 | 20 |
| Tokens | 117,1 K | 110,7 K | 122,2 K |

La única pregunta que fallaron todas las condiciones tenía su respuesta solo en el código.

**Costo.** El texto que el agente carga en cada llamada pasó de unos 65 KB a unos 73 KB en la condición 1 y a unos 90 KB en la condición 2, porque un índice estaba en un directorio que el agente carga siempre.

## Por qué lo descartamos

No se alcanzó ninguno de los dos umbrales. Anotamos tres costos de la adopción:

1. Las advertencias se multiplicaron por unas 14 cuando los enlaces entre páginas se trataban como dependencias.
2. Un archivo de índice en el directorio de reglas del agente pasó a formar parte de su contexto siempre cargado.
3. La especificación tuvo cambios importantes entre versiones menores: dos de la v0.1 a la v0.2 ([OKF v0.3 Appendix B.1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)) y dos de la v0.2 a la v0.3 (OKF v0.3 §13.1). Antes de la 1.0, una versión menor puede romper la compatibilidad (OKF v0.3 §12).

## Por qué lo adoptamos cinco días después

El día anterior a la reversión habíamos convertido en bundle una especificación de diseño, y al trabajar con ella cambiaron nuestras expectativas. Los nuevos motivos ya no tenían que ver con la detección ni con la exactitud:

- Todos los directorios tienen la misma forma: frontmatter con `type`, `title` y `description`.
- El `index.md` del bundle muestra qué existe, cada entrada con una descripción de una frase.
- Las herramientas escritas por otras personas pueden leer el bundle sin código a medida.

De la decisión anterior solo sustituimos el «no adoptar»; lo demás se mantuvo: el contenido desactualizado se sigue detectando a partir del historial de versiones, fuera de OKF (véase [El contenido desactualizado según el historial](../staleness/staleness-from-history.md)), y las advertencias siguen sin bloquear a nadie.

![Separar los motivos nos permitió descartar OKF por la detección y la exactitud, y luego adoptarlo por su forma, con cada costo medido atendido.](measure-before-you-adopt.svg)

A cada costo le pusimos un remedio:

| Costo | Remedio |
|---|---|
| Unas 14 veces más advertencias | Los enlaces son para leer; las dependencias se declaran aparte. Véase [Los enlaces no son dependencias](../links/links-are-not-dependencies.md). |
| Índice en el contexto siempre cargado | El directorio de reglas del agente queda fuera de todo bundle. Véase [Decidir qué queda fuera](decide-what-stays-outside.md). |
| Cambios importantes entre versiones | Se exigen solo `type`, `title` y `description`, claves que no habían cambiado entre las versiones que vimos. Véase [Exigir tres claves](../frontmatter/require-three-keys.md). |

## Qué costó y cuándo no conviene hacerlo

El experimento necesitó un entorno de reproducción y un script que aplicaba cada condición y la deshacía después. Tras deshacerla, el árbol quedaba idéntico byte a byte, así que la prueba no dejaba rastro. Conviene prever esa reversibilidad desde el principio: así se puede probar en el repositorio real y no en una copia que con el tiempo se va apartando de él.

Medir compensa cuando la expectativa se puede contar: detección, exactitud de las respuestas, tokens. Un motivo como «un índice legible» no se zanja midiendo. Nosotros no lo medimos, y esta página no da ninguna cifra sobre él. Si el motivo principal es la exactitud de las respuestas a preguntas que una búsqueda de texto ya alcanza, nuestro resultado sugiere que la estructura no ayudará; véase [La estructura no mejoró la exactitud](../agents/structure-did-not-raise-accuracy.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`, una sola vez, por un equipo pequeño en un repositorio de unas 220 páginas, frente a la v0.2 de la especificación. Cada pregunta pedía un dato y casi todas podían responderse buscando una palabra distintiva, lo que deja poco margen para que la estructura ayude. Cada pregunta se ejecutó una vez por condición. Las cifras de otros equipos pueden diferir. Los motivos por los que lo adoptamos son un juicio que nos formamos trabajando con un bundle convertido, no una medición.
