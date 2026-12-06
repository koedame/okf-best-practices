---
type: Practice
title: Escribir cada descripción después de leer la página
description: No hay que rellenar las descripciones en bloque a partir de un texto que nadie ha leído. Una descripción es lo que usa quien lee un índice para decidir si abre una página, así que una descripción errónea lo lleva al lugar equivocado; escribimos unas 360, página por página. Tomar en su lugar la primera frase de cada página habría descrito 179 de nuestros 182 registros de decisión con su línea de estado.
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/write-descriptions-by-reading.md
x-okfbp-source-sha256: "f58033bb5fe7ea368bfc913d655917f42b9191f06851daccf3239b96c8931ea2"
---

# Escribir cada descripción después de leer la página

Una `description` es una promesa sobre lo que contiene una página. Decidimos no generar descripciones en bloque y escribimos cada una después de leer la página que describe. Es una regla que fijamos antes de migrar. Después contamos lo que habría escrito en su lugar un conversor, e hicimos una pequeña prueba de búsqueda; no hemos demostrado que se engañara a los lectores.

## Por qué hay que leer la página antes de escribir su descripción

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) da a `description` dos funciones. En un concepto, es un resumen de una frase (OKF v0.3 §4.1). En un índice, cada línea DEBERÍA incluirla (OKF v0.3 §8), y en la raíz del bundle es la frase que «an agent that has access to many bundles can read … to select a bundle» (un agente con acceso a muchos bundles puede leer… para elegir un bundle) (OKF v0.3 §8.1).

En ambas funciones el lector usa la descripción en lugar de abrir la página. Si la frase es errónea, el lector no lo descubre hasta que ha abierto la página equivocada, o nunca llega a abrir la correcta. Una frase producida a partir de un nombre de archivo o de un primer párrafo, sin que nadie la contraste con la página, puede ser verdadera y aun así no decir nada sobre la página. En nuestras páginas ocurrió a menudo, como muestran los recuentos de más abajo.

## Qué hicimos

Teníamos unas 360 páginas existentes que pasar a OKF. Una conversión en bloque las habría reescrito todas de una pasada y habría rellenado cada `description` de forma mecánica. No lo hicimos. Migramos un directorio cada vez y escribimos cada descripción mientras leíamos la página; véase [migrar un directorio cada vez](../adopt/migrate-one-directory-at-a-time.md). Las reglas de escritura del bundle ahora lo dicen sin rodeos: no generar descripciones en bloque.

El paso a OKF añadió frontmatter y no cambió el texto de ningún cuerpo. Las unas 360 descripciones son todas distintas entre sí, y ninguna es una frase copiada de su página.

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

## Qué habría escrito un conversor

Para cada una de las unas 360 páginas, tomamos lo que un conversor sencillo pondría en `description`: la primera frase de prosa de la página tal como estaba antes del paso a OKF, saltándose encabezados, listas, tablas y código.

| Páginas | Qué era la primera frase |
|---|---|
| 179 de 182 registros de decisión (98 %) | la línea de estado, como «Accepted» con una fecha |
| 38 páginas de procedimientos | la misma frase de plantilla, que dice que la página es una sección de una guía mayor |
| 217 de unas 360 (61 %) | o una línea de estado o una frase compartida con otra página |

Un conversor que sabe saltarse la sección de estado lo hace mejor. Las 38 frases idénticas siguen ahí, y unas pocas páginas empiezan con una remisión a otra página. En los registros de decisión, la primera frase después del estado es entonces el contexto, lo que iba mal. La descripción que necesita el lector dice qué se decidió. En los cinco registros que comparamos a mano, la primera frase daba el contexto y la descripción que escribimos daba la decisión.

También dimos a un LLM lector un índice de 90 de estas páginas y 15 preguntas, cada una escrita a partir del cuerpo de una página como un problema que alguien podría plantear. Respondió a cada pregunta con una página. Tres versiones del índice solo se diferenciaban en la descripción: la que escribimos, la primera frase después del estado o una frase hecha a partir del nombre del archivo. Cada versión se ejecutó tres veces:

| Línea de índice | Escrita después de leer | Primera frase | A partir del nombre del archivo |
|---|---|---|---|
| Título, ruta y descripción | 45/45 | 45/45 | 45/45 |
| Ruta y descripción, sin título | 45/45 | 42/45 (93 %) | 41/45 (91 %) |

Con títulos, el lector encontró todas las páginas dijera lo que dijera la descripción: nuestros títulos estaban escritos a mano y eran los que permitían la búsqueda. Sin títulos, las frases del conversor perdieron algunas respuestas. El índice de primeras frases falló la misma pregunta las tres veces. Esa página es una decisión de aislar una máquina que está en casa de otra persona, y su primera frase solo dice por qué se colocó allí la máquina. La prueba es pequeña, las preguntas las escribió alguien que había visto las descripciones y el lector era un modelo, así que las cifras muestran una dirección, no una magnitud.

## Qué cuesta y cuándo no conviene hacerlo

Es más lento. Hay que abrir y entender cada página antes de incorporarla al bundle, y una migración grande dura lo que se tarda en leer todas las páginas. No lo cronometramos.

No hemos tenido este caso, pero el mismo razonamiento permite relajar la regla cuando la fuente ya contiene un resumen que alguien escribió y revisó, por ejemplo un esquema cuyas columnas llevan comentarios cuidados. Copiar ese texto es leer en el sentido que importa aquí: una persona respaldaba cada frase. Lo que la regla excluye es una frase que nadie comprobó.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`, para la regla en sí. La fijamos antes de migrar, a partir del uso que la especificación da a `description` (OKF v0.3 §4.1, §8, §8.1).

Estas partes las medimos después. A partir del historial del paso a OKF, contamos las descripciones que escribimos y las comparamos con la primera frase de prosa de cada página tal como estaba antes del paso, en unas 360 páginas, con dos conversores: uno que toma la primera frase tal cual y otro que se salta la sección de estado; cinco registros se compararon a mano. La prueba de búsqueda se ejecutó 18 veces: tres versiones del índice, dos disposiciones, tres ejecuciones de cada una y 15 preguntas en cada ejecución. Otro conjunto de páginas, otros títulos o un lector humano podrían cambiar todas estas cifras.

La afirmación central, que las descripciones que nadie leyó engañan a los lectores lo bastante como para que el índice deje de ser fiable, sigue siendo razonada. Cuando nuestros títulos estaban presentes, las descripciones del conversor no engañaron al lector en nuestra prueba. No tenemos un recuento de lectores reales enviados a la página equivocada. Si se prueba esto con las propias páginas, conviene usar un índice cuyos títulos también sean débiles o generados, y juzgar por la frecuencia con que el índice lleva al lector a la página equivocada, no por lo fluidas que parezcan las frases.
