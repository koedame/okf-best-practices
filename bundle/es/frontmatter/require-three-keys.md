---
type: Practice
title: "Exigir title y description: con nombres de archivo numerados, un lector LLM encontró la página correcta desde el índice 95 veces de 100 con títulos y 6 sin ellos"
description: La especificación exige solo type, pero una línea de índice se construye con un título y una descripción. Las tres claves se hacen obligatorias en el propio bundle y se rechazan las páginas que carecen de ellas, con un mensaje distinto para cada manera en que una página puede fallar. En una prueba de búsqueda sobre esta guía, con los archivos renombrados a números, los títulos marcaron la diferencia; las descripciones no añadieron nada más cuando los títulos eran frases completas.
tags: [frontmatter, index, checks]
x-okfbp-nav-title: "Exigir title, description y type"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/require-three-keys.md
x-okfbp-source-sha256: "73c3ffd360bf11f71305c1d4519fef6d54d42236deb4362334a13aeededd1a83"
---

# Exigir title y description: con nombres de archivo numerados, un lector LLM encontró la página correcta desde el índice 95 veces de 100 con títulos y 6 sin ellos

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) exige una clave de frontmatter, `type`. Exigimos tres, `type`, `title` y `description`, porque el índice que queríamos leer se compone de títulos y descripciones. Es una regla que elegimos y hacemos cumplir. En una prueba de búsqueda importó poco cuando los nombres de archivo ya decían qué era cada página. Cuando los nombres de archivo eran solo números, un índice sin títulos dejó a un lector LLM adivinando.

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

Probamos qué pierde quien lee cuando faltan las claves. Construimos el índice de esta guía, de unas 150 páginas, en varias versiones. Otro redactor, que no vio ninguno de los índices, escribió 25 preguntas a partir del cuerpo de las páginas; 5 de esas páginas quedaron fuera de todos los índices. Un lector LLM nombraba una página por pregunta, solo a partir del índice.

Primero conservamos nuestros propios nombres de archivo. Un índice tenía el título, la ruta y la descripción de cada página. El otro tenía aquello a lo que recurre un lector ante una página que solo lleva `type`: el nombre del archivo como título, la ruta y ninguna descripción. Cada versión se ejecutó tres veces.

| Línea de índice, nuestros nombres de archivo | Página correcta (60 respuestas) |
|---|---|
| Título, ruta y descripción | 60 (100 %) |
| Solo nombre de archivo y ruta | 56 (93 %) |

La diferencia podría deberse al azar (p = 0,12). Nuestros nombres de archivo son títulos abreviados, así que el respaldo era bueno.

Muchos bundles nombran los archivos por identificador, como `REQ-0012.md`. En un repositorio que contamos, más de la mitad de las páginas que escribe una herramienta de trazabilidad tienen nombres así. Por eso renombramos cada página de la misma guía a un archivo numerado dentro del directorio de su sección, como `checks/DOC-0042.md`, y mantuvimos las mismas preguntas. Cada versión se ejecutó cinco veces.

| Línea de índice, nombres de archivo numerados | Página correcta (100 respuestas) |
|---|---|
| Título, ruta y descripción | 95 (95 %) |
| Título y ruta, sin descripción | 95 (95 %) |
| Solo nombre de archivo y ruta | 6 (6 %) |

Sin títulos, no hubo ninguna de las 20 preguntas para la que el lector encontrara la página correcta en todas las ejecuciones. Con títulos, la encontró en todas para 19 de las 20. Las líneas completas superaron al respaldo en 19 preguntas y no perdieron en ninguna (p < 0,001).

Las descripciones no añadieron nada en esta prueba, porque nuestros títulos son frases completas. Donde los títulos decían poco, las descripciones sí importaron. En un índice de bundles de proyecto cuyos títulos eran nombres en clave, un lector LLM eligió el bundle correcto el 65 % de las veces sin descripciones y el 89 % con ellas; véase [escribir las descripciones después de leer](write-descriptions-by-reading.md).

Conviene prescindir de la regla si nadie lee el índice, o si un generador escribe las páginas y sus metadatos a la vez a partir de una fuente que ya contiene un título y un resumen. En ambos casos, las claves adicionales dan trabajo sin que nadie las vaya a leer.

Un bundle que mantiene una herramienta lleva mucho más que estas tres claves; qué pasa a su frontmatter y qué se queda en el cuerpo está en [Poner en el frontmatter lo que compara una herramienta y en el cuerpo lo que sopesa quien lee](what-moves-to-frontmatter-and-what-stays-in-the-body.md).

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. La prueba usó un solo modelo LLM, una guía de unas 150 páginas renombradas a archivos numerados, 25 preguntas y cinco ejecuciones por versión, con puntuación por un script por coincidencia exacta. Antes de las ejecuciones dejamos escrito que una mejora de menos de 10 puntos porcentuales, o una p de 0,05 o más, no respaldaría la afirmación; la mejora fue de 89 puntos. Las ejecuciones con títulos dieron las mismas respuestas, palabra por palabra, todas las veces, así que el resultado debe leerse como 20 preguntas, no como 100 respuestas. No probamos lectores humanos, ni si exigir las claves hace que quien escribe redacte mejores descripciones.

El resto es `reasoned` o sale de recuentos. Dedujimos la regla del formato de índice de la especificación (OKF v0.3 §8) y la hicimos cumplir con una comprobación. Que las descripciones ayudan cuando los títulos son cortos sale de la prueba aparte con bundles de proyecto, no de esta. En una prueba relacionada, dar a las páginas la forma de OKF no cambió el número de preguntas que un agente LLM respondía correctamente; véase [la estructura no mejoró la exactitud](../agents/structure-did-not-raise-accuracy.md).

En los bundles que comprobamos hay unas 1700 páginas de concepto y todas tienen título y descripción; también llevan descripción todas las líneas de índice que apuntan a ellas, que son otras 1700 aproximadamente. El 96 % de esas líneas repite palabra por palabra la descripción de la página; el otro 4 % se acortó o se reformuló al escribir la línea, así que, incluso con la clave obligatoria, una línea de índice puede desfasarse respecto a su página. No encontramos ningún bundle grande sin la regla con el que comparar: la herramienta de trazabilidad que usamos también exige las dos claves, así que sus páginas también las tienen. Los cinco mensajes de fallo de arriba proceden de una sola ejecución sobre copias.
