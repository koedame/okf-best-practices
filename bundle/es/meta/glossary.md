---
type: Reference
title: Glosario de términos de OKF y de las palabras que usa esta guía
description: Definiciones de los términos de OKF v0.3 que usa esta guía, cada uno con la sección de la especificación que lo define, y de las palabras que la guía usa con un sentido fijo, como bundle, concepto, índice, productor y consumidor.
tags: [meta, glossary, specification]
x-okfbp-nav-title: "Glosario"
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/glossary.md
x-okfbp-source-sha256: "36695b905a4ba2cd876fb76a2cb90d6338f22b8741562a9283bf4e5eecb8ebd0"
---

# Glosario de términos de OKF y de las palabras que usa esta guía

Cada término de OKF de la tabla siguiente indica la sección de la [especificación de OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) que lo define. Cuando las palabras de la propia especificación son lo bastante breves, se citan. La segunda tabla enumera las palabras que esta guía usa siempre con un solo sentido.

## Términos de la especificación

| Término | Significado | Sección |
|---|---|---|
| bundle | "A self-contained, hierarchical collection of knowledge documents. The unit of distribution." (una colección jerárquica y autocontenida de documentos de conocimiento; la unidad de distribución). Se distribuye como un repositorio git (lo recomendado), un archivo comprimido o un subdirectorio de un repositorio mayor. | OKF v0.3 §2, §3 |
| raíz del bundle | El directorio superior de un bundle. Las rutas que empiezan por `/` se resuelven desde aquí. Un `index.md` de la raíz con frontmatter marca la raíz cuando el bundle está dentro de un repositorio mayor. | OKF v0.3 §2, §6 |
| concepto | Un archivo cuyo nombre termina en `.md`, que no es un nombre reservado y cuyo frontmatter tiene un `type` no vacío. Los demás archivos `.md` se omiten. | OKF v0.3 §3.2 |
| ID de concepto | "The path of the concept's file within the bundle, with the `.md` suffix removed." (la ruta del archivo del concepto dentro del bundle, sin el sufijo `.md`). | OKF v0.3 §2 |
| asset | Un archivo cuyo nombre no termina en `.md`. Puede ser destino de un enlace o valor de un campo de ruta, y no es un concepto. | OKF v0.3 §3.2 |
| nombres reservados | `index.md` y `log.md`. Nunca son conceptos, cualquiera que sea el frontmatter que contengan. | OKF v0.3 §3.1 |
| frontmatter | El bloque YAML entre una primera línea que sea exactamente `---` y la siguiente que sea exactamente `---`. Debe analizarse como un mapa YAML 1.2 con el esquema core. | OKF v0.3 §4 |
| `type` | La única clave que siempre es obligatoria. Una cadena corta como `Playbook` o `Reference`. No se registra de forma central, y los consumidores deben aceptar valores desconocidos. | OKF v0.3 §4.1 |
| `title`, `description`, `resource`, `tags` | Claves opcionales del frontmatter. `description` es una frase. `resource` es el URI del asset subyacente. `tags` es una lista YAML. | OKF v0.3 §4.1 |
| clave de extensión | Una clave definida por quien produce, con el nombre `x-<productor>-<nombre>`. Las versiones futuras de OKF no definirán claves `x-`, y los productores que editen un archivo deben conservar las claves que no conocen. | OKF v0.3 §4.1 |
| `index.md` | Un archivo opcional, en cualquier nivel, que lista lo que contiene un directorio como líneas `* [Título](url) - descripción` bajo encabezados. Solo el índice de la raíz del bundle tiene frontmatter. | OKF v0.3 §8 |
| frontmatter del índice de la raíz del bundle | `okf_version`, `title`, `description` y `license`, todos opcionales. La `description` permite que un agente elija entre muchos bundles. | OKF v0.3 §8.1 |
| `okf_version` | La versión de OKF que declara un bundle, como una cadena entre comillas en el índice de la raíz. Los consumidores deben leer las versiones desconocidas en la medida de lo posible. | OKF v0.3 §8.1, §12 |
| `log.md` | Un registro de cambios opcional con encabezados `## YYYY-MM-DD`, lo más reciente primero, entradas en prosa y sin frontmatter. | OKF v0.3 §9 |
| enlace | Un enlace Markdown, en línea o de estilo referencia. "A link asserts an untyped, directed relationship." (un enlace afirma una relación dirigida y sin tipo). Un `[[wikilink]]` no es un enlace. Los consumidores deben aceptar los enlaces rotos. | OKF v0.3 §2, §6.1 |
| campo de ruta | Una clave de frontmatter cuyo valor es una ruta: `resource`, `sources[].resource`, `computation`, `executor.resource`, `attester.resource`, `superseded_by`. | OKF v0.3 §6.2 |
| grafo del bundle | Los enlaces a conceptos dentro del bundle más las conexiones que dan los campos de ruta. | OKF v0.3 §6.4 |
| productor / consumidor | Quien escribe un bundle / quien lo lee. La especificación formula sus reglas como obligaciones de cada uno, por ejemplo en sus reglas de nombres reservados y de conformidad. | OKF v0.3 §3.1, §11 |
| `sources` | Una lista opcional de dónde procede el contenido. Cada elemento necesita `resource`. Una afirmación cita una fuente usando el `id` de la fuente como etiqueta de nota al pie. | OKF v0.3 §5.1, §4.2 |
| `generated` | `{ by, at }`: quién produjo el contenido y cuándo cambió por última vez su significado. `by` es obligatorio. | OKF v0.3 §5.2 |
| `verified` | Una lista de eventos `{ by, at }`, con ambos campos obligatorios. Un evento se puede escribir como un solo mapa. | OKF v0.3 §5.2 |
| vigente | Un evento de `verified` cuyo `at` es igual o posterior a `generated.at`, o cualquier evento cuando no hay `generated`. | OKF v0.3 §5.3 |
| nivel de confianza | Se calcula solo a partir de los eventos vigentes: sin verificar (ninguno), confirmado por una máquina (solo actores que no son `human:`), revisado por una persona (al menos un actor `human:`). "Trust tiers are advisory signals, not access control." (los niveles de confianza son señales orientativas, no un control de acceso). | OKF v0.3 §5.3 |
| campos de confianza | No es un término que defina la especificación. Esta guía lo usa para las claves opcionales de procedencia y ciclo de vida: `sources`, `generated`, `verified`, `status`, `stale_after`. | OKF v0.3 §5 |
| `status` | `draft`, `stable` o `deprecated`. Si se omite, equivale a `stable`. Un valor desconocido no se trata como estable. | OKF v0.3 §5.4 |
| `superseded_by` | Una ruta al concepto que lo sustituye. Solo tiene sentido cuando `status` es `deprecated`. | OKF v0.3 §5.4 |
| `stale_after` | Un instante absoluto. En ese instante o después, el contenido está desactualizado: "a person or a process must check the content again. It does not mean that the content is false." (una persona o un proceso debe volver a comprobar el contenido; no significa que el contenido sea falso). Un valor que no se pueda analizar no debe tratarse como vigente. | OKF v0.3 §5.5 |
| actor | Quien generó o verificó el contenido: `<productor>/<versión>` para un agente, o `<esquema>:<id>` con los esquemas `human:`, `team:` y `process:`. `human:` debe usarse para el contenido que una persona escribió o comprobó. Con `team:` nunca se alcanza el nivel de revisado por una persona. | OKF v0.3 §7 |
| Attested Computation | Un tipo de concepto cuyo contenido es un cálculo con un `runtime` obligatorio. Los consumidores no deben mostrar un valor como atestiguado sin un `runtime` y un `attester`. | OKF v0.3 §10 |
| conformidad | Un bundle es conforme cuando el frontmatter de cada archivo `.md` se analiza como un mapa YAML y `index.md` y `log.md` siguen sus secciones. | OKF v0.3 §11 |
| política de versiones | Las versiones son `<mayor>.<menor>`. Antes de la 1.0, una versión menor puede contener cambios importantes, cada uno enumerado en la sección Changes. Desde la 1.0, las versiones menores solo añaden cambios compatibles hacia atrás. | OKF v0.3 §12 |
| `references/` | Un directorio convencional, no obligatorio, para copias de material externo, instrucciones de ejecución y convenciones de código. | OKF v0.3 §6.3 |
| MUST, SHOULD, MAY | La especificación usa estas palabras, y esta guía las lee en su sentido habitual de requisito, recomendación y permiso. El texto actual de v0.3 no contiene ninguna frase que las defina. | OKF v0.3 (texto completo) |

## Palabras que esta guía usa con un solo sentido

| Término | Para qué se usa | No |
|---|---|---|
| bundle | Un árbol de directorios de archivos OKF distribuido como una unidad | repo, vault, base de conocimiento |
| concepto | Un archivo Markdown con frontmatter que declara un `type` | nota, documento («página» vale en el texto corrido; se escribe «concepto» donde importa la definición de la especificación) |
| índice | Un `index.md` que lista lo que contiene un directorio | tabla de contenido, README |
| productor / consumidor | Quien escribe un bundle / quien lo lee, sea una persona o una herramienta | autor / usuario |
| la especificación | El texto de la especificación de OKF, en una versión indicada | «el estándar», «OKF dice» |
| nosotros | Quienes mantienen esta guía | el proyecto OKF |
| LLM Wiki | El patrón que describe [el gist «LLM Wiki» de Andrej Karpathy](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f): un LLM escribe y mantiene una wiki en Markdown a partir de las fuentes en bruto que reúne una persona, guiado por un documento de esquema, con un `index.md` y un `log.md`. La publicación que anunció OKF describe OKF como una formalización de este patrón; la especificación no usa el término. Véase [OKF y el patrón LLM Wiki](../compare/okf-and-the-llm-wiki-pattern.md). | el propio OKF, o cualquier wiki que pueda leer un LLM |
| nivel de evidencia | Medido (`measured`), vivido (`experienced`), previsto (`anticipated`) o razonado (`reasoned`), indicado en cada práctica y cada trampa. Véase [nivel de evidencia](evidence-levels.md). | - |

Quién mantiene esta guía y cómo se relaciona con la especificación está en [cómo se mantiene esta guía](how-this-guide-is-maintained.md).
