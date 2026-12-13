---
type: Pitfall
title: Los saltos de línea dentro de una oración ocultan frases a la búsqueda por líneas
description: grep, ripgrep y las herramientas de búsqueda que llaman los agentes de programación comparan una línea cada vez, así que una frase partida por un salto de línea dentro de una oración no coincide, y nada avisa del fallo. En copias de nuestras páginas con las líneas ajustadas a 80 columnas, dejaron de coincidir alrededor del 28 % de las frases de 5 palabras. Conviene escribir un párrafo o una oración por línea, y desactivar el ajuste de líneas en los serializadores de YAML.
tags: [agents, search, markdown, frontmatter, measurement]
x-okfbp-nav-title: "Ajustar líneas oculta frases al buscar"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/wrapped-lines-hide-phrases-from-search.md
x-okfbp-source-sha256: "79bff581a2cc7b2e46b7d7390dfc5d497390fb8c86c5338080ddacf70d8f2ef5"
---

# Los saltos de línea dentro de una oración ocultan frases a la búsqueda por líneas

La búsqueda de una frase exacta falla cuando el archivo fuente tiene un salto de línea entre dos de sus palabras. La página renderizada se ve igual, la búsqueda no devuelve nada, y un resultado vacío tiene el mismo aspecto que el de una frase que no está.

## Qué ocurrió

Escribimos cada párrafo de esta guía en una sola línea. Muchas guías de estilo y formateadores de Markdown, en cambio, ajustan la prosa a un ancho fijo, a menudo de 72 u 80 columnas, y las bibliotecas de YAML ajustan los valores largos al escribirlos. Para ver cuánto valía nuestra elección, hicimos copias de las cerca de 170 páginas en inglés de esta guía, ajustamos sus líneas con tres herramientas habituales y buscamos en ellas frases que contenían las páginas originales.

A 80 columnas, entre el 27 % y el 29 % de las frases de 5 palabras, y entre el 46 % y el 49 % de las de 8 palabras, ya no coincidían en la página de la que salieron. Las tres herramientas dieron tasas casi iguales. Cuando volvimos a escribir el frontmatter con la configuración por defecto de tres bibliotecas de YAML, o con Prettier configurado para ajustar la prosa, las 155 descripciones quedaron repartidas en varias líneas.

Un agente de programación que trabajaba sobre la copia ajustada solo notó el problema algunas veces. Cuando una búsqueda simple no devolvía nada, el agente lo volvía a intentar con un patrón que admitía cualquier espacio en blanco entre las palabras, y encontraba las páginas. Cuando una búsqueda simple encontraba la frase en una página mientras en otra estaba partida, el agente solía informar solo de la página que había encontrado.

## Por qué ocurre

**grep y ripgrep comparan una línea cada vez.** Dividen la entrada en los caracteres de nueva línea y prueban cada línea por separado. Un patrón con un espacio entre dos palabras no puede coincidir donde la primera palabra termina una línea y la segunda empieza la siguiente. ripgrep solo busca coincidencias que abarquen varias líneas con `-U` (`--multiline`). GNU grep solo puede hacerlo con `-z`, que trata el archivo entero como una sola línea.

```text
$ cat deploy.md
Run the export job before the
nightly backup starts.

$ grep -F 'before the nightly backup' deploy.md; echo "exit $?"
exit 1

$ rg -U 'before\s+the\s+nightly\s+backup' deploy.md
Run the export job before the
nightly backup starts.
```

**Markdown oculta el salto al renderizar.** El cuerpo de una página OKF es CommonMark (OKF v0.3 §4.2). En CommonMark, un final de línea dentro de un párrafo es un salto de línea suave (soft line break), y un renderizador puede mostrarlo como un espacio (CommonMark 0.31.2 §6.8). La página renderizada dice «before the nightly backup», así que nada en la pantalla muestra que el archivo fuente parte la frase. Solo dos espacios al final de la línea o una barra invertida producen un salto de línea forzado visible (§6.7).

**YAML vuelve a convertir el salto en un espacio al analizar el valor.** Un salto de línea dentro de un escalar plano, entre comillas simples o entre comillas dobles, o dentro de un escalar de bloque plegado (`>`), se convierte en un espacio cuando se carga el valor (YAML 1.2.2 §6.5, Line Folding). Un programa que lee el frontmatter recupera la oración entera, así que las comprobaciones sobre el valor analizado pasan mientras falla una búsqueda de texto en el archivo. En nuestra prueba, todos los valores ajustados se cargaron iguales al original.

**Los serializadores de YAML ajustan a 80 columnas por defecto.** PyYAML 6.0.4 ajusta las líneas a un ancho preferido de 80 si no se le pasa `width`. js-yaml 5.5.0 y la biblioteca `yaml` 2.9.1 tienen las dos `lineWidth` en 80 por defecto. Una herramienta que carga el frontmatter, cambia una clave y vuelve a escribir el bloque puede ajustar de paso todas las descripciones largas.

**El fallo es silencioso.** grep termina con el código de salida 1 cuando nada coincide, tanto si la frase no está como si está partida. La herramienta de búsqueda que usó nuestro agente de prueba respondió «No files found» en los dos casos. Nada en la salida indica que el archivo contiene las palabras con un salto de línea entre ellas.

La probabilidad de que una frase quede partida crece con su longitud. A 80 columnas, alrededor del 6,4 % de los huecos entre palabras de nuestra prosa eran saltos de línea. Una frase de k palabras tiene k − 1 huecos, así que (k − 1) × 6,4 % se acercó a lo que medimos: por ejemplo, alrededor del 45 % para 8 palabras, frente a entre el 46 % y el 49 % medidos. Encontramos esta regla práctica después de la medición, no antes.

## Qué medimos

Tomamos de las páginas originales hasta 2000 frases de cada longitud y contamos cuántas ya no coincidían en su propia página después del ajuste.

| Copia | Frases de 5 palabras perdidas | Frases de 8 palabras perdidas |
|---|---|---|
| Ajustada a 72 columnas | 32 % | 53–57 % |
| Ajustada a 80 columnas | 27–29 % | 46–49 % |
| Ajustada a 100 columnas | 21–23 % | 36–37 % |
| Una oración por línea | 18 % | 33 % |
| Pasada por Prettier sin ajuste de líneas (control) | 0,1 % | 0,1 % |

Los intervalos abarcan Prettier 3.4.2 con `proseWrap: "always"`, `textwrap` de Python y GNU `fmt`. Con una oración por línea, todas las frases perdidas cruzaban el final de una oración. No se perdió ninguna frase contenida en una sola oración.

| Frontmatter escrito por | Descripciones en más de una línea (de 155) | Frases de 5 palabras perdidas en las descripciones |
|---|---|---|
| PyYAML, configuración por defecto | 155 | 25 % |
| js-yaml, configuración por defecto | 155 | 26 % |
| Biblioteca `yaml`, configuración por defecto | 155 | 30 % |
| Prettier con `proseWrap: "always"` | 155 | 26 % |
| Cualquiera de las tres bibliotecas con el ancho de línea desactivado | 0 | 0 % |

| Prueba con el agente | Ejecuciones | Apariciones partidas que pasó por alto |
|---|---|---|
| Cada conjunto de preguntas tenía una frase sin coincidencia en una búsqueda simple | 30 en la copia ajustada, 30 en la original | 0 en ambas |
| Cada frase tenía coincidencia en una búsqueda simple en al menos una página | 9 en la copia ajustada, 9 en la original | 21 de 27 en la copia ajustada, 0 en la original |

## Qué hicimos

**Mantener un párrafo, o una oración, por línea.** Con un párrafo por línea, la búsqueda no pierde nada. Con una oración por línea solo se pierden las frases que abarcan dos oraciones, y los diffs se mantienen pequeños, como se explica en la sección siguiente.

**Desactivar el ajuste de líneas en cualquier programa que escriba YAML o Markdown.** El valor por defecto de Prettier, `proseWrap: "preserve"`, deja intactos los saltos de línea existentes.

```python
yaml.safe_dump(data, sort_keys=False, allow_unicode=True, width=float("inf"))  # PyYAML
```

```js
jsyaml.dump(data, { lineWidth: -1 })        // js-yaml
YAML.stringify(data, { lineWidth: 0 })      // yaml package
```

**Cuando no se pueden cambiar los archivos, buscar a propósito a través de las líneas.** Escapar la frase, unir sus palabras con `\s+` y ejecutar ripgrep con `-U`. Con las frases que el ajuste había ocultado, esto encontró 557 de 558 en la copia de Prettier y 531 de 544 en la copia de `textwrap`, y no coincidió con ningún archivo de más. Los fallos en la copia de `textwrap` eran palabras cortadas después de un guion.

```python
import re, subprocess
pattern = r"\s+".join(re.escape(w) for w in phrase.split())
subprocess.run(["rg", "-U", "-l", pattern, "docs/"])
```

Saltarse el escape provoca errores. Cerca de un tercio de las frases ocultas contenía caracteres como `.`, `(` o `*`, y el patrón sin escapar falló o coincidió con el texto equivocado en 65 de 558 casos. GNU `grep -z` encontró tantas como ripgrep, pero imprimía el archivo entero y daba todas las coincidencias como línea 1.

## Qué costó y cuándo no conviene hacerlo

Las líneas largas hacen que los diffs sean poco precisos. Al añadir una palabra, un diff por líneas muestra el párrafo entero: 729 bytes en la mediana de nuestras páginas, frente a entre 310 y 390 bytes en las copias a 80 columnas. `git diff --word-diff` muestra la palabra cambiada, y una oración por línea bajó la mediana a 212 bytes. Aun así, la prosa ajustada tiene su propio costo en el diff: tras editar una palabra, entre el 80 % y el 86 % de los párrafos a 80 columnas volvieron a repartir más de dos líneas, y hasta 43 líneas.

No todas las herramientas de ajuste de líneas son seguras para Markdown. A 80 columnas, `textwrap` de Python partió 331 líneas después de un guion dentro de una palabra y 284 líneas dentro de destinos de enlace, algo que CommonMark no permite (§6.3), así que esos enlaces se rompieron. Prettier no hizo ninguna de las dos cosas.

Las líneas de un párrafo entero necesitan el ajuste de línea automático activado en el editor, y son más difíciles de leer en un paginador de la terminal.

La prosa ajustada puede quedarse como está si los documentos solo se buscan después de renderizarlos, o solo a través de un índice que reduce los espacios en blanco a uno. Entonces los saltos de línea nunca llegan a la búsqueda. Si un conjunto grande ya está ajustado, deshacer el ajuste es un único diff grande en todos los párrafos. Buscar a través de las líneas puede costar menos que esa reescritura.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un solo bundle, las propias páginas en inglés de esta guía, con una ejecución por medición. Las frases salieron de unos 3400 párrafos y elementos de lista, con hasta 2000 frases por longitud y por copia, y una sola semilla aleatoria. Comprobamos 200 frases por copia con GNU grep 3.11 y no encontramos ninguna discrepancia. La prueba del frontmatter abarcó 155 páginas. La prueba del diff añadió una palabra en 500 lugares.

La prueba con el agente usó un solo modelo con esfuerzo bajo, solo con herramientas de lectura de archivos y de búsqueda. La primera prueba, con 15 ejecuciones por copia y los umbrales de aprobado y de fallo escritos antes de ejecutarla, no encontró ninguna diferencia, y otras 15 ejecuciones por copia con un prompt más sencillo tampoco. Diseñamos la segunda prueba, con 9 ejecuciones por copia sobre tres conjuntos de preguntas, después de ver ese resultado, así que hay que tomarla como exploratoria.

No probamos la función de búsqueda de los editores, la búsqueda sobre embeddings ni los idiomas que no separan las palabras con espacios. Versiones de las herramientas: GNU grep 3.11, ripgrep 14.1.1, GNU coreutils 9.4, Prettier 3.4.2, PyYAML 6.0.4, js-yaml 5.5.0, `yaml` 2.9.1.

Véase también [OKF y la búsqueda](../compare/okf-and-search.md), y [Añadir claves sin romper las existentes](../frontmatter/add-keys-without-breaking-existing-ones.md) sobre por qué una herramienta no debería volver a serializar el frontmatter que no cambió. [Un cuerpo en Markdown dentro de una cadena JSON](../compare/markdown-body-in-json-or-yaml.md) trata el caso opuesto, en el que un documento entero queda en una sola línea.
