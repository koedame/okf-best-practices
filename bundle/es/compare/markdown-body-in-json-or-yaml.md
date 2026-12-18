---
type: Comparison
title: "En una cadena JSON, el cuerpo en Markdown es una sola línea para grep y diff; un escalar de bloque de YAML conserva sus líneas"
description: "Guardamos unas 170 páginas como JSON y en tres formas de YAML, con el cuerpo en Markdown en un solo campo. En JSON, cada cuerpo se convirtió en una sola línea escapada. Las búsquedas ancladas al principio de línea, o que contenían una comilla doble o una barra invertida, no encontraron ninguna de las páginas, y una edición de una palabra metió unos 12 000 bytes en el diff. Un escalar de bloque de YAML conservó todas las líneas. Un agente LLM con herramientas de búsqueda respondió casi igual de bien en todas las formas."
tags: [json, yaml, search, diffs, agents, comparison]
x-okfbp-nav-title: "Cuerpo Markdown en JSON o YAML"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/markdown-body-in-json-or-yaml.md
x-okfbp-source-sha256: "a5179cfd0a7fd68ac33619d6460515b6754f548e073f21f16561c95b2e530f39"
---

# En una cadena JSON, el cuerpo en Markdown es una sola línea para grep y diff; un escalar de bloque de YAML conserva sus líneas

Una página de OKF es un archivo Markdown con frontmatter YAML al principio (OKF v0.3 §4). El mismo contenido cabe en un documento JSON o YAML: las claves del frontmatter pasan a ser campos, y el cuerpo pasa a ser un campo más, por ejemplo `markdown`. No se pierde nada, y un solo analizador lee la página entera.

La objeción habitual es que los saltos de línea del cuerpo quedan escapados, así que las herramientas de búsqueda como grep, y los agentes de programación que las usan, funcionan peor. Pusimos a prueba esa objeción con las propias páginas en inglés de esta guía. Se cumple para JSON y para un cuerpo escrito como una sola cadena de YAML entre comillas. No se cumple para un escalar de bloque de YAML. Y a un agente LLM con herramientas de búsqueda apenas lo frenó ninguna de ellas.

**Esta página es `measured`.** Convertimos unas 170 páginas, ejecutamos 42 búsquedas y 30 ediciones sobre cada forma y dimos a un agente LLM 24 conjuntos de cuatro tareas. Es un solo bundle, un solo modelo y una sola herramienta de búsqueda. En otros casos, las cifras pueden ser distintas.

## Las formas que comparamos

Esta es una misma página ficticia en cada forma. El archivo OKF:

```markdown
---
type: Practice
title: Rotate the signing key
x-acme-owner: platform
---

## Steps

Run `rotate --key "primary"` on the first day of each month.
```

La misma página como JSON. Todo el cuerpo es una cadena en una sola línea, con `\n` en cada salto de línea y `\"` en cada comilla doble:

```json
{
  "type": "Practice",
  "title": "Rotate the signing key",
  "x-acme-owner": "platform",
  "markdown": "## Steps\n\nRun `rotate --key \"primary\"` on the first day of each month.\n"
}
```

Un documento YAML puede guardar el cuerpo del mismo modo, como una sola cadena entre comillas. También puede guardarlo como un escalar de bloque literal, que conserva cada línea tal como se escribió, con una sangría de dos espacios:

```yaml
type: Practice
title: Rotate the signing key
x-acme-owner: platform
markdown: |
  ## Steps

  Run `rotate --key "primary"` on the first day of each month.
```

De todas estas formas, `grep -F 'rotate --key "primary"'` solo encuentra el archivo OKF y el escalar de bloque. `grep '^## Steps'` solo encuentra el archivo OKF.

Escribimos cada forma con las bibliotecas habituales y volvimos a leer cada archivo. Todas las formas devolvieron las mismas claves y el mismo cuerpo, byte a byte, en todas las páginas.

## En qué son mejores JSON y YAML

- **Un solo analizador lee la página.** Un documento JSON o YAML no necesita ninguna regla sobre dónde termina el frontmatter. OKF sí necesita una: el bloque empieza con una primera línea `---` y termina en la siguiente línea que sea exactamente `---` (OKF v0.3 §4). Un separador que cortara el archivo en cada línea `---` rompería 37 de nuestras páginas, que tienen líneas así en ejemplos de código o como líneas horizontales. Contamos esas líneas; no ejecutamos un separador de ese tipo.
- **Los esquemas y las herramientas de consulta se aplican tal cual.** Un campo de JSON puede comprobarse con un esquema JSON o leerse con una herramienta de consulta sin un paso previo para el frontmatter. Esto no lo medimos.
- **Un agente se las arregló.** En nuestra prueba, descrita más abajo, un agente LLM con herramientas de búsqueda acertó 23 de 24 respuestas con JSON, frente a 24 con archivos OKF.

Si el lector principal es un programa, y no una persona ni una herramienta de búsqueda, son ventajas reales.

## Qué medimos: 42 búsquedas en cada forma

Convertimos las páginas en inglés de esta guía a cada forma, con las claves del frontmatter como campos de primer nivel y el cuerpo en `markdown`. Ejecutamos GNU grep y ripgrep con 42 términos de búsqueda que aparecen en los cuerpos: frases, frases con caracteres no ASCII, sintaxis de Markdown, términos anclados con `^` o `$` y términos con comillas o barras invertidas. La respuesta correcta para cada término era el conjunto de páginas cuyo cuerpo lo contiene. Las dos herramientas coincidieron siempre.

| Forma | Términos que dejaron páginas sin encontrar, sin contar los anclados | Términos anclados que no encontraron ninguna de las páginas (de 10) | Tamaño de la salida frente a OKF, mediana | Líneas del cuerpo conservadas enteras |
|---|---|---|---|---|
| Archivo OKF | 0 de 32 | 0 | 1,00× | 100 % |
| JSON | 5 de 32: todos los términos con `"` o `\` | 10 | 8,62× | 0,23 % |
| YAML, cuerpo como una sola línea entre comillas | 5 de 32: todos los términos con `"` o `\` | 10 | 8,61× | 0,01 % |
| YAML, escalar de bloque literal | 0 de 32 | 9 (el que termina en `$` siguió encontrando coincidencias) | 1,01× | 100 % |

- **Lo de los escapes es cierto para JSON y para el YAML entre comillas.** Cada cuerpo es una sola línea. Una búsqueda de `okf_version: "0.3"` o de `State \ Event` tiene que reescribirse con el texto escapado, o no encuentra ninguna página. Una búsqueda de `^## ` no encuentra ni una sola página.
- **La salida crece.** Una «línea» que coincide es el cuerpo entero: unos 6300 bytes en la mediana, y hasta unos 16 000. Con `-C 2`, que muestra las líneas alrededor de cada coincidencia, la salida fue, en la mediana, 3,65 veces mayor que con los archivos OKF.
- **Los números de línea dejan de señalar nada.** En JSON, `grep -c` contó 0,181 líneas coincidentes por cada línea que de verdad coincidía, porque una sola línea contiene el cuerpo entero. Un número de línea de grep señala la página entera, no una línea dentro de ella.
- **El escalar de bloque no está escapado.** Solo falló en las búsquedas ancladas al principio de línea, porque cada línea tiene sangría. `^  ## ` encontró los mismos 779 encabezados en las mismas páginas que `^## ` en los archivos OKF.

Las herramientas de búsqueda de los agentes añaden un paso más. La herramienta que usó nuestro agente sustituía cada línea coincidente de más de unos 500 caracteres por un aviso breve, en lugar de mostrar la línea. En JSON, el 96,0 % de las líneas coincidentes eran así de largas. En los archivos OKF y en el escalar de bloque lo eran entre el 10 y el 12 %, sobre todo párrafos largos y descripciones.

## Qué medimos: ediciones de una palabra en un diff

Cambiamos una palabra en 30 lugares elegidos al azar, volvimos a escribir cada archivo en su forma y lo comparamos con el original usando `git diff`.

| Forma | Líneas cambiadas (quitadas y añadidas), mediana | Bytes en esas líneas, mediana |
|---|---|---|
| Archivo OKF | 2 | unos 670 |
| JSON | 2 | unos 12 200 |
| YAML, escalar de bloque literal | 2 | unos 680 |

En JSON, quien revisa ve el cuerpo entero como línea quitada y otra vez como línea añadida. El diff dice que algo cambió en esta página, pero no dónde. La especificación pide a los productores que no vuelvan a serializar los valores que no han cambiado, para que los diffs sean pequeños (OKF v0.3 §4). Un cuerpo guardado como una sola cadena no puede mantener pequeño su diff.

## Qué producen los serializadores con su configuración predeterminada

Pocas personas escriben estos archivos a mano. Serializamos todas las páginas con la configuración predeterminada de bibliotecas comunes:

| Serializador, configuración predeterminada | Forma del cuerpo |
|---|---|
| `JSON.stringify` y `json.dumps` de Python | Una sola línea escapada en todas las páginas. La configuración predeterminada de Python también escribe `§` como `\u00a7`. |
| `safe_dump` de PyYAML | Una cadena entre comillas plegada a unas 80 columnas, en todas las páginas. También escribió `§` como `\xA7`. |
| `dump` de js-yaml | Un bloque plegado, con las líneas reajustadas a unas 80 columnas, en todas las páginas menos una |
| `stringify` de yaml | Un bloque literal en cerca de un tercio de las páginas y un bloque plegado en el resto |

Ninguno de los serializadores de YAML produjo la línea larga única, así que la objeción de los escapes se refiere a JSON. Pero el YAML plegado tiene su propio costo. El plegado corta las frases al final de las líneas. [Los saltos de línea dentro de una oración ocultan frases a la búsqueda por líneas](../agents/wrapped-lines-hide-phrases-from-search.md) explica por qué y lo mide. En la salida de PyYAML, que además escapa las comillas y los caracteres no ASCII, 15 de 32 términos dejaron páginas sin encontrar. En los bloques plegados de js-yaml, que no escapan nada, 9 términos dejaron páginas sin encontrar solo por el plegado. Al añadir dos palabras, el reajuste de líneas movió también las líneas siguientes: 25 líneas cambiadas en la mediana con PyYAML, y hasta 114. Si hace falta YAML, hay que encargarse de escribir el cuerpo como escalar de bloque literal.

## Qué medimos: un agente LLM con herramientas de búsqueda

Dimos a un agente LLM las mismas cuatro tareas en cuatro formas: archivos OKF, JSON, el escalar de bloque de YAML y la salida predeterminada de PyYAML. El agente tenía un lector de archivos, una herramienta de búsqueda, un buscador de archivos y un editor, y no tenía shell. En cada ejecución se le pedía:

1. encontrar las páginas que contienen una frase y nombrar el encabezado bajo el que aparece,
2. citar la primera oración bajo un encabezado dado,
3. contar las páginas que tienen una línea de encabezado dada,
4. cambiar unas pocas palabras de una página sin tocar nada más.

Hubo dos conjuntos de tareas, cada uno ejecutado tres veces por forma: 24 ejecuciones. Un script puntuó las respuestas y comprobó que el archivo editado se seguía pudiendo analizar y que solo tenía el cambio previsto.

| Forma | Correctas (de 24) | Llamadas a herramientas por ejecución, mediana | Caracteres de salida de herramientas por ejecución, mediana |
|---|---|---|---|
| Archivo OKF | 24 | 6,5 | unos 10 700 |
| JSON | 23 | 10 | unos 13 400 |
| YAML, escalar de bloque literal | 24 | 8,5 | unos 13 400 |
| YAML, configuración predeterminada de PyYAML | 21 | 14,5 | unos 28 600 |

JSON no le supuso dificultades al agente. Cuando su primera búsqueda solo devolvía el aviso de las líneas largas, volvía a buscar solo la coincidencia o ponía `\n` en el patrón. Hizo correctamente la edición que contenía `\"`, y el archivo se seguía pudiendo analizar. Su único fallo se debió a la línea única: al enumerar las coincidencias en orden, la frase quedaba entre dos encabezados, y el agente nombró el equivocado.

El YAML plegado costó más. Tres de los seis recuentos se quedaron cortos en 7 u 8 páginas. En 113 de las 144 páginas que tienen ese encabezado, el encabezado quedaba en medio de una línea plegada, detrás de un `\n` escapado, y el agente pasó por alto algunos. También leyó una parte mayor de los archivos.

Antes de las ejecuciones decidimos que JSON contaría como un problema real para el agente si perdía al menos 4 de 24 respuestas o si leía al menos el triple que con los archivos OKF. Contaría como ningún problema si perdía como mucho 2 y leía menos de 1,5 veces esa cantidad. Perdió 1 y leyó 1,26 veces esa cantidad. Eso sí, hizo 1,5 veces más llamadas a herramientas.

## Qué cuesta conservar el cuerpo como Markdown

- **Hace falta la regla del frontmatter.** Todo lector tiene que separar el archivo en la línea `---` correcta (OKF v0.3 §4). La mayoría de los lenguajes tienen una biblioteca para ello, y la regla es corta.
- **El frontmatter sigue siendo YAML.** Los valores que YAML lee como otro tipo y los estilos escritos a mano que rompen las herramientas basadas en líneas también afectan a los archivos OKF. Véase [lo que el frontmatter no pudo hacer por sí solo](../limits/what-yaml-alone-cannot-do.md).
- **Un escalar de bloque también tiene un costo, si se elige YAML.** Las búsquedas ancladas al principio de línea necesitan la sangría, y los serializadores no producen el bloque con su configuración predeterminada. No probamos cuerpos que empiezan con espacios o que no terminan en un salto de línea, que en YAML necesitan marcadores adicionales.

## Cuándo elegir cada una

- **Mantener los archivos OKF como fuente** cuando personas, herramientas de búsqueda o agentes de programación leen y editan las páginas, y cuando las revisiones se hacen sobre diffs. Una página en JSON o YAML no es en absoluto un concepto de OKF: los conceptos son archivos `.md` (OKF v0.3 §3.2).
- **Generar JSON a partir del bundle** cuando un programa necesita las páginas, por ejemplo una API o un índice de búsqueda. No buscar ni revisar en el JSON generado, sino en los archivos de los que salió.
- **Tratar del mismo modo un bundle empaquetado en un solo archivo.** Una [propuesta en el repositorio de OKF](https://github.com/open-knowledge-format/open-knowledge-format/issues/41) describe cómo empaquetar un bundle entero en un solo archivo con un manifiesto JSON, para entregarlo o archivarlo. Llama a ese archivo «pack output», como un tarball, y mantiene como lo que se versiona el directorio de archivos `.md`. No lo probamos.
- **Si YAML es obligatorio, escribir el cuerpo como escalar de bloque literal** (`markdown: |`) de forma deliberada. Conservó todas las líneas y todas las búsquedas salvo las ancladas con `^`, y sus diffs fueron tan pequeños como los de un archivo OKF.
- **No juzgar solo por un agente.** Un agente que reescribe sus búsquedas oculta el costo que siguen pagando una persona que ejecuta grep o quien revisa el diff.

Para ver cómo lee un agente registros estructurados en bruto sin renderizador, véase [lo que queda cuando se detienen las herramientas](what-remains-when-the-tools-stop.md). Para lo que OKF añade sobre Markdown sin más, véase [OKF sobre Markdown sin más](okf-and-plain-markdown.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`, sobre unas 170 páginas del bundle en inglés de esta guía. Las convertimos con bibliotecas de Python y Node.js y comprobamos que cada página se volvía a leer exactamente igual. Los recuentos de búsqueda usaron GNU grep 3.11 y ripgrep 14.1.1, con las respuestas correctas calculadas a partir de los cuerpos originales. Los recuentos del diff usaron `git diff` sobre 30 ediciones pequeñas elegidas al azar, tanto sustituyendo una palabra por otra de la misma longitud como añadiendo dos palabras.

La prueba con el agente fueron 24 ejecuciones de un solo modelo con un nivel de razonamiento bajo, con las respuestas correctas escritas antes de las ejecuciones. Cubre cuatro tipos de tareas sobre un solo bundle. No probamos agentes con shell, bundles más grandes, personas que leen los archivos ni cómo muestran JSON los sitios de alojamiento. Otra herramienta de búsqueda, con otro límite para las líneas largas, podría cambiar las cifras del agente.
