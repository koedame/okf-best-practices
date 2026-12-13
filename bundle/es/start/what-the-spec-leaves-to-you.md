---
type: Concept
title: La conformidad exige solo dos condiciones; las convenciones las pone cada productor
description: Un bundle es conforme con OKF v0.3 cuando su frontmatter se interpreta correctamente y sus archivos index.md y log.md están bien formados. Los nombres de tipo, las claves obligatorias, la cobertura del índice, el contenido desactualizado y los tipos de relación quedan a criterio de cada productor, y esas decisiones determinan si un bundle resulta útil.
tags: [specification, conformance, conventions]
x-okfbp-nav-title: "Lo que la especificación deja abierto"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-the-spec-leaves-to-you.md
x-okfbp-source-sha256: "7ae82d8371cf5226ffd3dfe4e765623963091fa768eb7a19b7001f862aaf09b4"
---

# La conformidad exige solo dos condiciones; las convenciones las pone cada productor

Un [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) es conforme con OKF v0.3 cuando se cumplen dos condiciones. Todo lo que hace que un bundle sea fácil de leer, como qué tipos existen, qué claves lleva cada página y si cada página aparece en un índice, queda en manos del productor.

Nivel de evidencia: `measured`. Incumplimos uno a uno cada punto que decide la especificación y ejecutamos el validador oficial. Solo las dos condiciones de conformidad produjeron errores. El resto de la guía trata de lo que la especificación deja abierto.

## Lo que decide la especificación

La especificación fija la forma de los archivos y lo que un consumidor debe tolerar:

- **Conformidad.** Un bundle es conforme cuando (1) el frontmatter de cada archivo `.md` se interpreta como un mapeo de YAML y (2) `index.md` y `log.md` cumplen sus secciones (OKF v0.3 §11).
- **Qué es un concepto.** Un archivo `.md` que no tiene un nombre reservado y cuyo frontmatter tiene un `type` no vacío (OKF v0.3 §3.2).
- **Nombres reservados.** `index.md` y `log.md` nunca son conceptos (OKF v0.3 §3.1).
- **Sintaxis del frontmatter.** Un mapeo de YAML 1.2 entre líneas `---` exactas; los productores deben conservar las claves desconocidas cuando editan un archivo (OKF v0.3 §4, §4.1).
- **Una sola clave obligatoria.** `type` es la única clave siempre obligatoria (OKF v0.3 §4.1).
- **Resolución de rutas.** Las rutas con `/` se resuelven desde la raíz del bundle y las demás, desde el directorio del archivo (OKF v0.3 §6).
- **Valores de estado.** `draft`, `stable` o `deprecated`; un valor desconocido no se trata como estable (OKF v0.3 §5.4).
- **Niveles de confianza.** Se calculan solo a partir de eventos `verified` vigentes: sin verificar, confirmado por una máquina o revisado por una persona (OKF v0.3 §5.3). Un actor `team:` nunca llega al nivel de revisado por una persona (OKF v0.3 §7).
- **Encabezados del registro de cambios.** `## YYYY-MM-DD`, con el más reciente primero (OKF v0.3 §9).
- **Tolerancia.** Los consumidores no deben rechazar un bundle por campos opcionales ausentes, tipos desconocidos, claves de extensión desconocidas, enlaces rotos o la falta de un `index.md` (OKF v0.3 §11).

![La especificación fija la forma de los archivos y la tolerancia de los consumidores; las convenciones que hacen legible un bundle quedan en manos del productor.](spec-decides-vs-leaves.svg)

## Lo que deja abierto

| Pregunta | Lo que dice la especificación | Dónde lo trata esta guía |
|---|---|---|
| ¿Qué nombres de `type` existen? | No hay un registro central; los consumidores deben aceptar tipos desconocidos (OKF v0.3 §4.1) | [Fijar el vocabulario de tipos](../frontmatter/fix-the-type-vocabulary.md), [El tipo de la plantilla que se queda atrás](../frontmatter/template-type-left-behind.md) |
| ¿Qué claves, además de `type`, son obligatorias? | `title`, `description`, `resource` y `tags` son opcionales (OKF v0.3 §4.1) | [Exigir tres claves](../frontmatter/require-three-keys.md) |
| ¿Debe cada concepto aparecer en un índice? | `index.md` es opcional en todos los niveles (OKF v0.3 §8), y la falta de uno no debe provocar rechazo (OKF v0.3 §11) | [Todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md) |
| ¿Cuándo una página está desactualizada? | `stale_after` es un instante absoluto opcional (OKF v0.3 §5.5). Ninguna de las claves de §4.1 o §5 contiene un hash del contenido | [El contenido desactualizado según el historial](../staleness/staleness-from-history.md), [stale_after o historial](../trust/stale-after-or-history.md) |
| ¿Qué tipo de relación es un enlace? | Los enlaces no tienen tipo (OKF v0.3 §2); los tipos de relación se consideraron y se aplazaron (OKF v0.3 §12.2) | [Escribir los enlaces en una sola dirección](../links/write-links-in-one-direction.md), [Las herramientas genéricas ignoran las claves de extensión](../limits/generic-tools-ignore-your-extensions.md) |
| ¿Cuál es el prefijo de extensión? | Los productores deberían nombrar las claves `x-<producer>-<name>` (OKF v0.3 §4.1); el nombre del productor lo elige cada uno | [Elegir el prefijo pronto](../extensions/choose-your-prefix-early.md) |
| ¿Quién cuenta como revisor humano? | `human:` debe usarse para el contenido que una persona escribió o comprobó (OKF v0.3 §7); los niveles de confianza son orientativos, no un control de acceso (OKF v0.3 §5.3) | [`team:` no es una persona](../trust/team-is-not-human.md), [Qué significa la confirmación humana](../people/what-human-confirmation-means.md) |
| ¿Qué archivos `.md` quedan fuera? | Los archivos sin `type` se omiten y no afectan a la conformidad (OKF v0.3 §3.2) | [Decidir qué queda fuera](../adopt/decide-what-stays-outside.md), [Las exclusiones necesitan motivos](../adopt/exclusions-need-reasons.md) |
| ¿Qué campos de confianza rellenar? | Todo §5 es opcional | [Campos de confianza donde compensan](../trust/trust-fields-where-they-pay.md) |
| ¿Cómo se hacen cumplir las reglas propias? | La especificación no define ningún mecanismo de cumplimiento más allá de la conformidad | [Hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md) |

## Un bundle conforme puede seguir siendo difícil de usar

La especificación dice que los consumidores deben aceptar tipos desconocidos, enlaces rotos y la falta de un `index.md` (OKF v0.3 §11). De ahí se desprende que un bundle puede ser conforme aunque la mitad de sus conceptos no aparezca en ningún índice, el mismo tipo se escriba de tres maneras y nada indique qué páginas están vigentes. La conformidad evita que un consumidor rechace el bundle, pero no garantiza que un lector encuentre en él lo que busca.

Lo que ayuda al lector, como un índice que se puede consultar como una tabla, sale de convenciones que el productor añade y comprueba. El validador oficial no informó de ningún error en nuestros bundles; todos los problemas que habíamos encontrado estaban en nuestras propias convenciones. Esa medición está en [El validador oficial es un mínimo](../checks/the-official-validator-is-a-floor.md).

También probamos directamente esta consecuencia, sobre una copia de nuestros bundles (11 bundles, unos 1700 conceptos). Rompimos las convenciones de una en una y ejecutamos el validador oficial y nuestro checker sobre cada copia:

| Cambio en la copia | Validador oficial: errores | Validador oficial: advertencias nuevas | Nuestro checker: problemas |
|---|---|---|---|
| Ninguno | 0 | ninguna | 0 |
| Eliminada la mitad de todas las líneas de índice | 0 | ninguna | unos 800 |
| Eliminados todos los `index.md` de nivel inferior | 0 | 4 (enlaces a los archivos eliminados) | unos 1100 |
| Dos tercios de los valores de `type` mal escritos de dos maneras | 0 | ninguna | unos 1250 |
| Eliminados `title` y `description` de todos los conceptos | 0 | ninguna | unos 1700 |
| Rotos todos los enlaces relativos entre páginas (unos 65 enlaces) | 0 | unas 40 | 0 (no comprueba los enlaces relativos) |
| Todo lo anterior a la vez | 0 | unas 40 | unos 4300 |

Todas las copias siguieron siendo conformes. Cuando, en cambio, incumplimos una de las dos condiciones en un solo archivo (frontmatter que no se puede analizar, una clave repetida, frontmatter en un `index.md` de nivel inferior, un encabezado del registro de cambios que no es una fecha, frontmatter en `log.md`), el validador informó de exactamente un error cada vez.

## Incumplir cada regla que decide la especificación

La tabla anterior dañaba nuestras propias convenciones. Después recorrimos la lista de «Lo que decide la especificación» e incumplimos cada punto una vez, sobre un bundle pequeño e inventado de cinco archivos. Cada caso partía de una copia nueva y cambiaba una sola cosa. Ejecutamos el validador oficial dos veces por caso y obtuvimos la misma salida las dos veces.

| Grupo | Casos | Ejemplos | Errores |
|---|---|---|---|
| Fuera de las dos condiciones, o cubierto por las reglas de tolerancia | 23 (con el bundle sin cambios) | `type` desconocido, `type` ausente o vacío, claves desconocidas a cualquier profundidad, `status` desconocido, `tags` como escalar, un `stale_after` que no se puede analizar, un revisor `team:`, una entrada de `verified` sin su clave obligatoria, un enlace roto, sin `index.md` raíz, sin `okf_version`, un índice al que le falta un concepto | 0 en los 23 |
| Incumple una de las dos condiciones | 8 | frontmatter que no se puede analizar, frontmatter que es una lista o una cadena simple, una clave repetida, frontmatter en un `index.md` de nivel inferior o en `log.md`, un encabezado del registro de cambios que no es `YYYY-MM-DD` | 1 en cada uno de los 8 |

En 12 de los 23 casos tolerados, el validador mostró una advertencia, por ejemplo por el valor desconocido de `status` o por el enlace roto. Una advertencia no cambia la conformidad. Otros tres casos no quedan claros en el texto, así que no los contamos en ningún grupo. Un registro de cambios con la fecha más antigua primero dio una advertencia y ningún error. Un `index.md` de nivel inferior sin encabezado, o solo con prosa, no dio ni lo uno ni lo otro.

## Lo que cuesta añadir convenciones

Cada convención necesita una comprobación; sin ella, se va incumpliendo a medida que se añaden páginas. Por eso conviene tener pocas. Antes de la 1.0, una versión menor puede contener cambios importantes (OKF v0.3 §12), así que las convenciones basadas en claves que se han mantenido estables, como `type`, `title` y `description`, resultan más baratas de mantener que las basadas en campos más recientes. Los cambios de versión que nos afectaron están en [Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](../versions/four-breaking-changes-in-two-upgrades.md).

Si las convenciones no hacen falta, puede que OKF tampoco. Véase [Cuándo no usar OKF](when-not-to-use-okf.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`. Lo que contamos: 31 casos sobre un bundle inventado, uno por cada regla que decide la especificación, y 12 copias de nuestros propios bundles (11 bundles, unos 1700 conceptos). Los errores salieron solo de los casos que incumplían una de las dos condiciones, 13 de 13. Los otros 30 casos no dieron ninguno. Todo se hizo con una sola versión del validador oficial. No encontramos un segundo validador para la v0.3, así que otra herramienta podría trazar la línea en otro sitio.

Lo que no medimos: los números de sección y la lectura de cada afirmación salen del texto de OKF v0.3, y esa parte es un argumento, no un recuento. No hemos estudiado cómo resuelven otros equipos estos huecos. La columna derecha de la tabla remite a páginas basadas en nuestro propio uso, y cada una indica su nivel de evidencia.
