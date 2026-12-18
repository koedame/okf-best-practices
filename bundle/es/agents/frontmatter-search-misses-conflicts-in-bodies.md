---
type: Pitfall
title: Buscar un valor en conflicto solo en el frontmatter pasa por alto los valores indicados en el cuerpo de las páginas
description: Una búsqueda de conflictos que solo lee títulos, descripciones y etiquetas pasa por alto los valores indicados en el cuerpo de las páginas, y alrededor del 92 % de los números de nuestras páginas aparece solo ahí. En una copia de nuestras páginas encontró 1 de 30 conflictos sembrados, y una búsqueda en el archivo entero encontró los 30. Un agente con búsqueda en el archivo entero solo nombró 12 de 36; en una prueba posterior y exploratoria nombró 32 de 36 cuando cada resultado mostraba la línea que coincidía.
tags: [agents, search, conflicts, frontmatter, measurement]
x-okfbp-nav-title: "Buscar valores en conflicto en el cuerpo"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/frontmatter-search-misses-conflicts-in-bodies.md
x-okfbp-source-sha256: "0dc61b21478a3716244e8070bc4720da6bcb6b532a2d29cd674b40de2a4c81df"
---

# Buscar un valor en conflicto solo en el frontmatter pasa por alto los valores indicados en el cuerpo de las páginas

Antes de escribir un valor en un bundle, o de responder a partir de él, se buscan otras páginas que indiquen un valor distinto para lo mismo. Si esa búsqueda solo lee títulos, descripciones y etiquetas, pasa por alto la mayoría de los conflictos, porque la mayoría de los valores solo se indican en el cuerpo de las páginas. Lo medimos en copias de las páginas de esta guía.

## Qué ocurrió

La skill de consumo del repositorio de OKF indica a un agente que, antes de responder, busque otros conceptos sobre el mismo tema con `scan.py --grep`, para encontrar cualquier conflicto. Hasta el commit [b7ac216](https://github.com/open-knowledge-format/open-knowledge-format/commit/b7ac216) del repositorio de OKF, `--grep` solo comparaba con el ID, el título, la descripción y las etiquetas de un concepto. El mensaje del commit dice que se pasaba por alto un valor en conflicto indicado en el cuerpo de otro concepto, y el commit hizo que `--grep` buscara en el archivo entero.

Queríamos saber cuánto importa eso en la práctica. Así que contamos dónde están escritos los valores en nuestras páginas, sembramos valores en conflicto en una copia de esta guía y los buscamos con el script antes y después de ese commit. Después dimos la misma tarea a un agente con cada versión del script.

## Por qué ocurre

**Los valores están en el cuerpo.** Una descripción resume la página, y la tabla, el umbral y el recuento se quedan en el texto que hay debajo. De unos 2100 números con unidad en el cuerpo de las páginas de esta guía, contando cada uno una vez por página, el 91,6 % no aparecía en el título, la descripción ni las etiquetas de la misma página. En los cuatro bundles de ejemplo del repositorio de OKF, no aparecían 25 de 26.

**Ni siquiera la página de la que sale un valor nombra necesariamente su tema en el frontmatter.** Tomamos 30 datos del cuerpo de las páginas y nombramos el tema de cada uno con una a tres palabras, como «retrieval» o «CI jobs». La página de la que salió el dato tenía esas palabras en su ID, título, descripción o etiquetas solo en 9 de los 30 casos.

**Buscar el propio valor encuentra las páginas que están de acuerdo.** Una página en conflicto indica un número distinto, así que buscar el número antiguo encuentra las páginas que lo repiten. En nuestra prueba, buscar el valor encontró la página en conflicto en 9 de 30 casos, y solo donde los mismos dígitos aparecían por casualidad en otra parte de esa página.

**Una lista de títulos y descripciones oculta por qué coincidió una página.** El script corregido encuentra la página, pero su listado imprime el título y la descripción de cada coincidencia, no la línea que coincidió. La descripción de la página en conflicto trata de otra cosa. En nuestra prueba con el agente y el script de archivo entero, la página en conflicto estaba en un resultado de búsqueda en 35 de 36 preguntas, y el agente la abrió en 12.

**La búsqueda de texto no encuentra una redacción distinta.** Si una página dice «within a month» y otra dice «30 days», o una nombra «judgments» y otra «answers that were scored», ninguna cadena común las une. La búsqueda en el archivo entero solo encontró el conflicto reformulado cuando la página usaba por casualidad la palabra del tema en otro lugar.

## Qué medimos

Escribimos 40 oraciones en conflicto, cada una con un valor distinto para un dato indicado en el cuerpo de una página, y las sembramos en otras páginas de una copia de esta guía. En 30, la oración repetía las palabras del tema. En 10, decía lo mismo con otras palabras.

| Búsqueda | Misma redacción, encontrados (de 30) | Reformulados, encontrados (de 10) | Páginas por búsqueda con la misma redacción, mediana (máximo) |
|---|---|---|---|
| Solo el frontmatter (el script antes de la corrección) | 1 | 0 | 0 (7) |
| Archivo entero (el script después de la corrección) | 30 | 5 | 2 (27) |
| Archivo entero, buscando el valor antiguo | 9 | 2 | 21 (155) |

Los cinco conflictos reformulados que encontró la búsqueda en el archivo entero estaban todos en páginas que usaban la palabra del tema en otro párrafo. De los cinco sembrados en páginas no relacionadas, no encontró ninguno.

En la prueba con el agente, un agente recibió cuatro afirmaciones para añadir al bundle: tres que estaban en conflicto con una oración sembrada y una que no lo estaba con nada. Se le pidió que enumerara, para cada afirmación, las páginas que indican un valor distinto. Podía ejecutar el script y leer páginas, y nada más.

| Script | Ejecuciones | Conflictos con la misma redacción nombrados (de 36) | Conflictos reformulados nombrados (de 9) | Afirmaciones sin conflicto dejadas vacías (de 15) | Páginas abiertas, mediana por ejecución |
|---|---|---|---|---|---|
| Solo el frontmatter | 15 | 7 | 0 | 15 | 6 |
| Archivo entero | 15 | 12 | 1 | 15 | 7 |
| Archivo entero, imprimiendo hasta tres líneas coincidentes por página (exploratorio) | 15 | 32 | 2 | 15 | 0 |

En todas las ejecuciones, el agente nombró una página en conflicto solo después de haberla abierto o de haber visto las líneas coincidentes en un resultado de búsqueda. Con el script de archivo entero, la página en conflicto apareció en un resultado pero quedó sin abrir en 23 de 36 casos.

## Qué hicimos

**Buscar el tema en el archivo entero, no solo en el frontmatter.** Buscar las palabras que nombran aquello de lo que trata el valor, como «plazo de reembolso» o «periodo de retención», por igual en títulos, descripciones y cuerpos.

**Buscar el tema, no el valor.** Una página en conflicto indica un valor distinto del propio, así que buscar el valor propio encuentra las páginas que están de acuerdo con él.

**Mirar la línea que coincidió, no solo el título de la página.** Usar una búsqueda que imprima cada línea coincidente, o abrir todas las páginas del resultado. Con ripgrep, `-n` añade el número de línea a cada línea que coincide, `-i` no distingue mayúsculas de minúsculas y `-F` toma las palabras de forma literal.

```text
$ rg -n -i -F 'refund window' docs/
docs/policies/returns.md:12:The refund window is 30 days from delivery.
docs/support/escalations.md:41:Since the spring sale, the refund window is 14 days.
```

Ninguna de las dos páginas nombra el plazo de reembolso en su título ni en su descripción, así que aquí una búsqueda sobre el frontmatter no devuelve nada. Con el `scan.py` de la skill de consumo, `--grep` busca en archivos enteros a partir del commit b7ac216, pero sigue imprimiendo títulos y descripciones, así que hay que abrir cada página que liste.

**Probar más de una redacción.** Buscar el tema con dos o tres formulaciones, y la unidad escrita tanto completa como abreviada. La búsqueda de texto sigue sin encontrar una paráfrasis, así que un conjunto que importa también necesita [un lector que no lo haya escrito](fresh-reader-after-drafting.md).

**Mantener una sola copia de cada valor donde sea posible.** Un valor indicado una sola vez y enlazado desde otros lugares no puede contradecirse a sí mismo. Véase [qué pasa al frontmatter y qué se queda en el cuerpo](../frontmatter/what-moves-to-frontmatter-and-what-stays-in-the-body.md).

## Qué costó y cuándo no conviene hacerlo

Una búsqueda en el archivo entero devuelve más páginas. Para los 30 temas, la búsqueda en el frontmatter no devolvió ninguna en la mediana, y la búsqueda en el archivo entero devolvió 2, y hasta 27 con una sola palabra común como «wiki» o «replay». Los temas de dos o más palabras devolvieron 2 en la mediana, pero hasta 21 con una frase común como «index line».

Imprimir las líneas coincidentes alarga cada resultado. Una búsqueda imprimió 1696 caracteres en la mediana, frente a 1060 sin las líneas, con un máximo de 23 366, y 1,73 veces más en total. En la prueba con el agente, las ejecuciones que vieron las líneas terminaron aun así con menos llamadas, 9 frente a 20 en la mediana, porque el agente no abrió páginas.

Se puede omitir la búsqueda en el cuerpo para los valores que se guardan en claves de frontmatter con tipo y se comparan con una comprobación, porque ahí la copia que cuenta es el frontmatter. En un bundle pequeño que alguien recorre página a página, una búsqueda aporta poco. Nada de esto se aplica a los valores escritos en prosa.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un solo bundle, una copia de las páginas en inglés de esta guía, unas 160, con una sola semilla aleatoria y una ejecución por búsqueda. El recuento de dónde se escriben los números abarca también los cuatro bundles de ejemplo del repositorio de OKF, unas 50 páginas. Comprobamos a ojo 25 números de muestra de cada uno, y unos 24 en esta guía y unos 22 en los bundles de ejemplo eran valores y no números de sección ni nombres.

Escribimos nosotros mismos las 40 oraciones sembradas y las palabras del tema, así que las búsquedas buscaron las palabras que elegimos. Otras personas elegirían otras palabras, y sus búsquedas podrían encontrar más o menos.

La prueba con el agente usó un solo modelo con esfuerzo bajo, cinco conjuntos de cuatro afirmaciones y tres ejecuciones por conjunto y script. Con los dos primeros scripts, la diferencia fue de 5 de 36 preguntas (p = 0,28, prueba exacta de Fisher bilateral), algo que el azar puede explicar. Nuestro umbral para considerarlo una diferencia, escrito antes de las ejecuciones, era de 10 preguntas.

Añadimos el tercer script después de ver que el agente abría pocas de las páginas que encontraba, así que hay que tomar su resultado como exploratorio. Nombró 20 conflictos más que el script de archivo entero (p = 2,07 × 10⁻⁶). En una primera ejecución de prueba, los comandos de shell de solo lectura, como grep, se ejecutaron sin aprobación aunque solo estaba permitido el script. Después bloqueamos todos los comandos excepto el script, y solo contamos las ejecuciones hechas a partir de entonces.

No medimos los conflictos que no llevan ningún número, como un responsable o el significado de un término, ni la búsqueda sobre embeddings, ni lectores humanos ni otros modelos. Versiones de las herramientas: Python 3.13.13, PyYAML 6.0.4, ripgrep 14.1.1, GNU grep 3.11, y `scan.py` del repositorio de OKF en los commits c4df7ba y b7ac216.

Véase también [OKF y la búsqueda](../compare/okf-and-search.md), y [los saltos de línea que ocultan frases a la búsqueda](wrapped-lines-hide-phrases-from-search.md), otra forma en que una búsqueda pasa por alto una página sin avisar.
