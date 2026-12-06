---
type: Practice
title: Escribir cada descripción después de leer la página
description: No hay que rellenar las descripciones en bloque a partir de un texto que nadie ha leído. Una descripción es lo que usa quien lee un índice para decidir si abre una página, así que una descripción errónea lo lleva al lugar equivocado; escribimos unas 360, página por página.
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/write-descriptions-by-reading.md
x-okfbp-source-sha256: "580f0b8629899b403d6e498695c9651a53a7e980a13e838adc67e4ec889d1060"
---

# Escribir cada descripción después de leer la página

Una `description` es una promesa sobre lo que contiene una página. Decidimos no generar descripciones en bloque y escribimos cada una después de leer la página que describe. Es una regla que fijamos antes de migrar, no el resultado de una medición.

## Por qué hay que leer la página antes de escribir su descripción

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) da a `description` dos funciones. En un concepto, es un resumen de una frase (OKF v0.3 §4.1). En un índice, cada línea DEBERÍA incluirla (OKF v0.3 §8), y en la raíz del bundle es la frase que «an agent that has access to many bundles can read … to select a bundle» (un agente con acceso a muchos bundles puede leer… para elegir un bundle) (OKF v0.3 §8.1).

En ambas funciones el lector usa la descripción en lugar de abrir la página. Si la frase es errónea, el lector no lo descubre hasta que ha abierto la página equivocada, o nunca llega a abrir la correcta. Una frase producida a partir de un nombre de archivo o de un primer párrafo, sin que nadie la contraste con la página, se equivoca con tanta frecuencia que el índice deja de ser fiable.

## Qué hicimos

Teníamos unas 360 páginas existentes que pasar a OKF. Una conversión en bloque las habría reescrito todas de una pasada y habría rellenado cada `description` de forma mecánica. No lo hicimos. Migramos un directorio cada vez y escribimos cada descripción mientras leíamos la página; véase [migrar un directorio cada vez](../adopt/migrate-one-directory-at-a-time.md). Las reglas de escritura del bundle ahora lo dicen sin rodeos: no generar descripciones en bloque.

Lo que exige la regla es leer; da igual quién teclee. Quien escribe, sea una persona o un agente, cumple la regla si abre la página y redacta la frase a partir de lo que dice. Un script que rellena cientos de descripciones a partir de los nombres de archivo, no.

La diferencia se ve en el índice:

```yaml
# written from the file name
description: Notes about the restore script.

# written after reading the page
description: Restores one database from last night's snapshot; refuses to run while the service is still accepting writes.
```

La primera frase es verdadera para casi cualquier página del directorio. La segunda dice al lector si esta página responde a su pregunta.

Para la biblioteca de fichas de referencia fuimos un paso más allá y pusimos en cada descripción las palabras que buscaría un lector, de modo que el índice pueda usarse como una tabla de consulta. Véase [las descripciones convierten el índice en una tabla de consulta](../index-and-log/descriptions-make-the-index-a-lookup.md).

## Qué cuesta y cuándo no conviene hacerlo

Es más lento. Hay que abrir y entender cada página antes de incorporarla al bundle, y una migración grande dura lo que se tarda en leer todas las páginas. No lo cronometramos.

No hemos tenido este caso, pero el mismo razonamiento permite relajar la regla cuando la fuente ya contiene un resumen que alguien escribió y revisó, por ejemplo un esquema cuyas columnas llevan comentarios cuidados. Copiar ese texto es leer en el sentido que importa aquí: una persona respaldaba cada frase. Lo que la regla excluye es una frase que nadie comprobó.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. Fijamos la regla antes de migrar, a partir del uso que la especificación da a `description` (OKF v0.3 §4.1, §8, §8.1). No comparamos las descripciones generadas en bloque con las escritas a mano, y no tenemos datos de cuántos lectores engañó una u otra. Si se prueban ambas con las propias páginas, conviene juzgar por la frecuencia con que el índice lleva al lector a la página equivocada, no por lo fluidas que parezcan las frases.
