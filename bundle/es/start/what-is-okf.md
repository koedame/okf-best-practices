---
type: Overview
title: OKF es un directorio de archivos Markdown con frontmatter en YAML
description: Un bundle de OKF es un árbol de directorios de archivos Markdown, y un archivo pasa a ser un concepto cuando su frontmatter declara un tipo no vacío. La especificación exige poco más que eso, y su texto normativo es SPEC.md en el repositorio de la especificación.
tags: [okf, specification, bundle]
x-okfbp-nav-title: "Qué es OKF"
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "2a8d06ba094962eb6ddc2370d739b51890a07323eefe43811dff409b29ca0b26"
---

# OKF es un directorio de archivos Markdown con frontmatter en YAML

El Open Knowledge Format (OKF) guarda el conocimiento como un directorio de archivos Markdown, cada uno con un bloque de frontmatter en YAML al principio. Un archivo cuyo frontmatter declara un `type` no vacío es un concepto, y casi todo lo demás del formato es opcional.

OKF se presentó como una versión formal del patrón LLM Wiki, en el que un LLM escribe y mantiene una wiki de páginas Markdown: la [publicación que anunció OKF](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing) lo llama «an open specification that formalizes the LLM-wiki pattern into a portable, interoperable format.» (una especificación abierta que convierte el patrón LLM Wiki en un formato portable e interoperable). En qué se diferencian los dos está en [Una LLM Wiki arranca con un solo prompt, y OKF fija su forma para que otras herramientas puedan contar con ella](../compare/okf-and-the-llm-wiki-pattern.md).

Esta página describe la versión 0.3 de OKF. La [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) es el texto normativo. Esta guía no es oficial ni normativa.

## Un bundle es la unidad de distribución

La especificación define un [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) como «a self-contained, hierarchical collection of knowledge documents. The unit of distribution.» (una colección jerárquica y autónoma de documentos de conocimiento; la unidad de distribución) (OKF v0.3 §2). Un bundle puede distribuirse como un repositorio git, que es lo que recomienda la especificación, como un archivo tar o zip, o como un subdirectorio de un repositorio más grande (OKF v0.3 §3). En el último caso, un `index.md` en la raíz del bundle con frontmatter marca dónde empieza el bundle (OKF v0.3 §2).

![Solo los archivos Markdown con un type no vacío son conceptos; index.md y log.md están reservados, y los demás archivos son assets o se omiten.](bundle-anatomy.svg)

```text
acme-handbook/
├── index.md              # bundle-root index; frontmatter declares okf_version
├── log.md                # change log with dated headings, newest first
├── onboarding/
│   ├── index.md          # lower-level index, no frontmatter
│   └── first-week.md     # concept: frontmatter with type: Playbook
├── reference/
│   └── billing-api.md    # concept: type: Reference
├── README.md             # no type, so not a concept; consumers skip it
├── diagrams/flow.png     # not a .md file, so an asset
└── .drafts/              # starts with a dot, so not part of the bundle
```

Las reglas que clasifican estos archivos (OKF v0.3 §3.1, §3.2):

- Un archivo es un concepto cuando su nombre termina en `.md`, no es un nombre reservado y su frontmatter tiene un `type` no vacío.
- Un archivo sin frontmatter, o sin `type`, no es un concepto. Los consumidores lo omiten, no afecta a la conformidad y un validador debería emitir una advertencia. Por eso un `README.md` puede estar dentro de un bundle.
- Un archivo que no termina en `.md` es un asset. Puede ser el destino de un enlace o el valor de un campo de ruta.
- Los archivos y directorios cuyo nombre empieza por `.` no forman parte del bundle. Los enlaces simbólicos que salen de la raíz del bundle no se siguen.
- `index.md` y `log.md` están reservados. Los productores no deben usarlos para conceptos y los consumidores no deben tratarlos como conceptos, sea cual sea el frontmatter que contengan.

Un concepto se identifica por su ruta dentro del bundle sin el `.md` (OKF v0.3 §2). En el árbol anterior, `onboarding/first-week` es un ID de concepto.

## Un concepto necesita una sola clave

El frontmatter empieza en la primera línea con exactamente `---`, termina en el siguiente `---` exacto y debe interpretarse como un mapeo de YAML 1.2 con el esquema core (OKF v0.3 §4). Sobre el mínimo, la especificación es clara: «`type` is the only key that is always required. A concept that has only `type` is fully conformant.» (`type` es la única clave siempre obligatoria; un concepto que solo tiene `type` es plenamente conforme) (OKF v0.3 §4.1).

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
tags: [onboarding, support]
---

# First week for new support staff
```

No hay una lista central de valores de `type`, y los consumidores deben aceptar los tipos que no conocen (OKF v0.3 §4.1). `title`, `description` (una frase), `resource` y `tags` son opcionales. Las claves propias van bajo el prefijo `x-`, que las futuras versiones de OKF no usarán (OKF v0.3 §4.1). El cuerpo es CommonMark con las tablas y notas al pie de GitHub Flavored Markdown (OKF v0.3 §4.2).

## Los índices y los registros de cambios son archivos opcionales con forma fija

Un `index.md` puede estar en cualquier nivel. Su cuerpo se compone de encabezados seguidos de líneas `* [Title](url) - description`, y cada entrada debería llevar la `description` del concepto (OKF v0.3 §8). Solo el índice de la raíz del bundle tiene frontmatter: `okf_version`, `title`, `description` y `license`, todos opcionales, aunque la especificación dice que los productores deberían poner en cada bundle un índice raíz con `okf_version` (OKF v0.3 §8.1).

Un `log.md` registra los cambios bajo encabezados `## YYYY-MM-DD`, con la fecha más reciente primero, con entradas en prosa y sin frontmatter (OKF v0.3 §9).

## Los enlaces no tienen tipo, y los campos de confianza son opcionales

Los enlaces son enlaces Markdown corrientes. «A link asserts an untyped, directed relationship.» (un enlace afirma una relación dirigida y sin tipo) (OKF v0.3 §2). Un `[[wikilink]]` no es un enlace (OKF v0.3 §6.1). Una ruta que empieza por `/` se resuelve desde la raíz del bundle, y cualquier otra, desde el directorio del propio archivo; los consumidores deben resolver ambas (OKF v0.3 §6).

Las claves de procedencia y de ciclo de vida (`sources`, `generated`, `verified`, `status`, `stale_after`) son todas opcionales (OKF v0.3 §5). Los niveles de confianza que se calculan a partir de ellas «are advisory signals, not access control.» (son señales orientativas, no control de acceso) (OKF v0.3 §5.3).

## La conformidad exige dos cosas

Un bundle es conforme cuando el frontmatter de cada archivo `.md` se interpreta como un mapeo de YAML y los archivos reservados cumplen sus secciones (OKF v0.3 §11). Los consumidores no deben rechazar un bundle por campos opcionales ausentes, tipos desconocidos, claves de extensión desconocidas, enlaces rotos o la falta de un `index.md` (OKF v0.3 §11). Lo que la conformidad deja a criterio de cada productor se explica en [Qué deja abierto la especificación](what-the-spec-leaves-to-you.md).

## Dónde leer la especificación

El texto normativo es `SPEC.md` en el [repositorio de la especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), con licencia Apache-2.0. Los cambios propuestos a la especificación empiezan como incidencias en ese repositorio.

OKF no ha llegado a la versión 1.0. Antes de la 1.0, una versión menor puede contener cambios importantes, y cada uno debe figurar en la sección Changes de la especificación (OKF v0.3 §12). La especificación no dice cuándo llegará la 1.0.

Hay otros sitios que resumen OKF, y un resumen puede describir una versión anterior, así que conviene comprobar a qué versión se refiere. Cuando un resumen, incluida esta guía, no coincide con la especificación, prevalece la especificación.

Para decidir si OKF encaja con la documentación propia, véase [Beneficios y costos](benefits-and-costs.md). Para probarlo en un directorio, véase [Un primer bundle](your-first-bundle.md). Los términos están definidos en el [glosario](../meta/glossary.md).
