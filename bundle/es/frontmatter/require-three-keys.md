---
type: Practice
title: Exigir title y description, no solo type
description: La especificación exige solo type, pero una línea de índice se construye con un título y una descripción. Las tres claves se hacen obligatorias en el propio bundle y se rechazan las páginas que carecen de ellas, con un mensaje distinto para cada manera en que una página puede fallar.
tags: [frontmatter, index, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/require-three-keys.md
x-okfbp-source-sha256: "5241477ac3ef07a477eb103caa5fa778822105eb7ecafd4aae6d3a7a31c4d609"
---

# Exigir title y description, no solo type

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) exige una clave de frontmatter, `type`. Exigimos tres, `type`, `title` y `description`, porque el índice que queríamos leer se compone de títulos y descripciones. Es una regla que elegimos y hacemos cumplir, no el resultado de una medición.

## Qué pide la especificación

La especificación dice explícitamente que `type` basta: «`type` is the only key that is always required. A concept that has only `type` is fully conformant» (`type` es la única clave siempre obligatoria; un concepto que solo tiene `type` es plenamente conforme) (OKF v0.3 §4.1). `title`, `description`, `resource` y `tags` son opcionales (OKF v0.3 §4.1).

La misma especificación describe un índice como una lista de líneas con la forma `* [Title](url) - description`, y dice que cada elemento DEBERÍA incluir la `description` del concepto (OKF v0.3 §8). Así que el índice que recomienda necesita dos claves que no exige. Si una página no tiene `description`, quien escribe su línea de índice tiene que inventarla, y una línea inventada es justo la que engaña a los lectores.

También elegimos estas tres porque los cambios importantes de la v0.1 a la v0.3 no las afectaron. Esos cambios tocaron las marcas de tiempo, las citas, la resolución de rutas y los niveles de confianza (OKF v0.3 §13.1, Appendix B.1).

## Qué hicimos

Cada concepto de nuestros bundles lleva este frontmatter como mínimo. `tags` sigue siendo opcional.

![La especificación exige solo type; cada línea de índice se construye con title y description.](require-three-keys.svg)

```markdown
---
type: Playbook
title: Rotate the signing key
description: Replace the signing key every 90 days and keep the old key valid for seven days so running clients can switch.
tags: [security, keys]
---
```

Escribimos un checker que rechaza toda página que incumpla la regla. Distingue las distintas maneras en que una página puede fallar, porque cada una tiene una solución distinta:

```text
how-to/rotate-keys.md: no frontmatter. Add type, title and description between --- lines at the top. type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/restore-backup.md: frontmatter has no type. Add a type line; type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/old-notes.md: frontmatter is not a YAML mapping (line 3: mapping values are not allowed here)
how-to/purge-cache.md: frontmatter is missing description
```

Una página sin frontmatter necesita el bloque entero. Una página con frontmatter pero sin `type` necesita una línea. Una página cuyo YAML no se puede interpretar necesita antes que nada una corrección de sintaxis: la especificación exige que el frontmatter se pueda interpretar como un mapeo de YAML 1.2 (OKF v0.3 §4). Un único mensaje genérico de «frontmatter no válido» mandaría a quien escribe a buscar en el lugar equivocado.

Rompimos una página de cinco maneras, cada una en su propia copia de un bundle, y ejecutamos tanto nuestro checker como el validador oficial:

| Qué rompimos | Validador oficial | Nuestro checker |
|---|---|---|
| Quitamos el frontmatter | advertencia: no es un concepto | no hay frontmatter; añadir type, title y description |
| Quitamos `type` | advertencia: no es un concepto (la misma) | el frontmatter no tiene type |
| Rompimos el YAML | error: el frontmatter no se puede interpretar | no es un mapeo de YAML, con línea y columna |
| Quitamos `description` | nada | al frontmatter le falta description |
| Quitamos `title` | nada | al frontmatter le falta title |

El validador tiene razón según la especificación: las dos últimas páginas son conformes. También da el mismo mensaje a los dos primeros casos, aunque uno necesita el bloque entero y el otro una línea. Las pruebas del checker llevan el nombre de estos casos, así que sirven también de especificación de la regla; véase [nombres de prueba como especificación](../checks/test-names-as-specification.md).

Algunos archivos Markdown no son conceptos y conviene que sigan sin serlo: un `README.md`, un archivo de instrucciones para un agente. La especificación permite que estén en un bundle sin `type` (OKF v0.3 §3.2). Los listamos en una tabla de exclusiones con un motivo para cada uno, de modo que el checker los omite a propósito y no por accidente; véase [las exclusiones necesitan motivos](../adopt/exclusions-need-reasons.md).

## Qué cuesta y cuándo no conviene hacerlo

El costo principal son las descripciones. Cada página necesita una frase que alguien haya escrito después de leerla, y cuando migramos unas 360 páginas existentes, escribimos esas frases página por página. Véase [escribir las descripciones después de leer](write-descriptions-by-reading.md).

La regla es para el productor. Se aplica a los bundles que se escriben, no a los que se leen, porque un consumidor NO DEBE rechazar un concepto porque le falte una clave opcional (OKF v0.3 §11). Una herramienta que lea el bundle de otra persona debería recurrir al nombre del archivo cuando falta `title` y a una descripción vacía cuando falta `description`.

Conviene prescindir de la regla si nadie lee el índice, o si un generador escribe las páginas y sus metadatos a la vez a partir de una fuente que ya contiene un título y un resumen. En ambos casos, las claves adicionales dan trabajo sin que nadie las vaya a leer.

Un bundle que mantiene una herramienta lleva mucho más que estas tres claves; qué pasa a su frontmatter y qué se queda en el cuerpo está en [Poner en el frontmatter lo que compara una herramienta y en el cuerpo lo que sopesa quien lee](what-moves-to-frontmatter-and-what-stays-in-the-body.md).

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. Dedujimos la regla del formato de índice de la especificación (OKF v0.3 §8) y la hicimos cumplir con una comprobación. No medimos si exigir descripciones cambió la rapidez con que las personas o los agentes encontraban páginas. En una prueba relacionada, dar a las páginas la forma de OKF no cambió el número de preguntas que un agente LLM respondía correctamente; véase [la estructura no mejoró la exactitud](../agents/structure-did-not-raise-accuracy.md). Lo que sí nos dio la regla fue un índice en el que aparecen todas las páginas, cada una con una frase que la describe.

Esa parte sí la contamos. En los bundles que comprobamos hay unas 1700 páginas de concepto y todas tienen título y descripción; también llevan descripción todas las líneas de índice que apuntan a ellas, que son otras 1700 aproximadamente. El 96 % de esas líneas repite palabra por palabra la descripción de la página; el otro 4 % se acortó o se reformuló al escribir la línea, así que, incluso con la clave obligatoria, una línea de índice puede desfasarse respecto a su página. No encontramos ningún bundle grande sin la regla con el que comparar: la herramienta de trazabilidad que usamos también exige las dos claves, así que sus páginas también las tienen. Los cinco mensajes de fallo de arriba proceden de una sola ejecución sobre copias.
