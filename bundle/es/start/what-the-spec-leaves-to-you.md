---
type: Concept
title: La conformidad son dos condiciones; las convenciones las añade cada productor
description: Un bundle es conforme con OKF v0.3 cuando su frontmatter se interpreta correctamente y sus archivos index.md y log.md están bien formados. Los nombres de tipo, las claves obligatorias, la cobertura del índice, el contenido desactualizado y los tipos de relación quedan a criterio de cada productor, y esas decisiones determinan si un bundle resulta útil.
tags: [specification, conformance, conventions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-the-spec-leaves-to-you.md
x-okfbp-source-sha256: "d22ea1a0f582cf133eaa0e9a729f4c81e49fedf77df5060d888f6e0855c60373"
---

# La conformidad son dos condiciones; las convenciones las añade cada productor

Un [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) es conforme con OKF v0.3 cuando se cumplen dos condiciones. Todo lo que hace que un bundle sea fácil de leer, como qué tipos existen, qué claves lleva cada página y si cada página aparece en un índice, queda en manos del productor.

Esta página es `reasoned`: se deduce del texto de la especificación. Recoge lo que dice la especificación y lo que se desprende de ello. El resto de las páginas de esta guía trata de la parte que la especificación deja abierta.

## Lo que decide la especificación

La especificación fija la forma de los archivos y lo que un consumidor debe tolerar:

- **Conformidad.** Un bundle es conforme cuando (1) el frontmatter de cada archivo `.md` se interpreta como un mapeo de YAML y (2) `index.md` y `log.md` cumplen sus secciones (OKF v0.3 §11).
- **Qué es un concepto.** Un archivo `.md` que no tiene un nombre reservado y cuyo frontmatter tiene un `type` no vacío (OKF v0.3 §3.2).
- **Nombres reservados.** `index.md` y `log.md` nunca son conceptos (OKF v0.3 §3.1).
- **Sintaxis del frontmatter.** Un mapeo de YAML 1.2 entre líneas `---` exactas; los productores deben conservar las claves desconocidas cuando editan un archivo (OKF v0.3 §4, §4.1).
- **Una clave obligatoria.** `type` es la única clave siempre obligatoria (OKF v0.3 §4.1).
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
| ¿Quién cuenta como revisor humano? | `human:` debe usarse para el contenido que una persona escribió o comprobó (OKF v0.3 §7); los niveles de confianza son orientativos, no un control de acceso (OKF v0.3 §5.3) | [team: no es una persona](../trust/team-is-not-human.md), [Qué significa la confirmación humana](../people/what-human-confirmation-means.md) |
| ¿Qué archivos `.md` quedan fuera? | Los archivos sin `type` se omiten y no afectan a la conformidad (OKF v0.3 §3.2) | [Decidir qué queda fuera](../adopt/decide-what-stays-outside.md), [Las exclusiones necesitan motivos](../adopt/exclusions-need-reasons.md) |
| ¿Qué campos de confianza rellenar? | Todo §5 es opcional | [Campos de confianza donde compensan](../trust/trust-fields-where-they-pay.md) |
| ¿Cómo se hacen cumplir las reglas propias? | La especificación no define ningún mecanismo de cumplimiento más allá de la conformidad | [Hacer cumplir con comprobaciones, no con prosa](../checks/enforce-with-checks-not-prose.md) |

## Un bundle conforme puede seguir siendo difícil de usar

La especificación dice que los consumidores deben aceptar tipos desconocidos, enlaces rotos y la falta de un `index.md` (OKF v0.3 §11). De ahí se desprende que un bundle puede ser conforme aunque la mitad de sus conceptos no aparezca en ningún índice, el mismo tipo se escriba de tres maneras y nada indique qué páginas están vigentes. La conformidad protege a un consumidor de rechazar un bundle. No garantiza que un lector encuentre algo en él.

La parte de un bundle que ayuda al lector, un índice que puede leerse como una tabla de consulta, procede de convenciones que el productor añade y comprueba. Cuando pasamos el validador oficial por nuestros propios bundles, no informó de ningún error, y los problemas que habíamos encontrado estaban todos en nuestras propias convenciones. Esa medición está en [El validador oficial es un mínimo](../checks/the-official-validator-is-a-floor.md).

## Lo que cuesta añadir convenciones

Cada convención añadida necesita una comprobación, o se erosiona a medida que se añaden páginas. Conviene mantener el conjunto pequeño. Antes de la 1.0, una versión menor puede contener cambios importantes (OKF v0.3 §12), así que las convenciones basadas en claves que se han mantenido estables, como `type`, `title` y `description`, resultan más baratas de mantener que las basadas en campos más recientes. Nuestro registro de cambios de versión está en [Cuatro cambios importantes en dos actualizaciones](../versions/four-breaking-changes-in-two-upgrades.md).

Si las convenciones no hacen falta, puede que OKF tampoco. Véase [Cuándo no usar OKF](when-not-to-use-okf.md).

## Cómo lo sabemos

Esta página es `reasoned`: un argumento a partir del texto de OKF v0.3, con el número de sección de cada afirmación sobre la especificación. No hemos estudiado cómo rellenan otros equipos estos huecos. La columna derecha de la tabla remite a páginas cuya evidencia procede de nuestro propio uso, y cada una indica su propio nivel.
