---
type: Concept
title: Lo que el cuerpo en Markdown no pudo hacer por sí solo
description: Seis problemas que la prosa y la estructura de Markdown no pudieron resolver sin frontmatter o sin una comprobación - saber qué existe, una lista de verificación que no puede detener un cambio, enlaces sin tipo, tablas que deben estar completas, dependencias deducidas de rutas y un estado que queda fuera de toda página. En cada uno, qué se intentó, qué faltaba y qué se añadió.
tags: [markdown, limits, checks]
x-okfbp-nav-title: "Límites del cuerpo en Markdown"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/what-markdown-alone-cannot-do.md
x-okfbp-source-sha256: "e690e8abd3d9819323cd539018fa4812640c1f7355f0386f0042808a10223c29"
---

# Lo que el cuerpo en Markdown no pudo hacer por sí solo

Una página bien escrita le dice a un lector atento lo que necesita. No puede decirle a una herramienta de qué tipo es la página, demostrar que una lista está completa ni impedir un cambio que la deje incorrecta. En seis ocasiones, la prosa y la estructura de Markdown no bastaron, y añadimos frontmatter, un índice o una comprobación.

La evidencia es mixta: algunos casos están medidos, otros nos ocurrieron y otros son decisiones de diseño. Cada sección indica de cuál se trata.

## Saber qué existe

**Qué probamos.** Directorios de páginas en Markdown sin más, cada una con un buen primer párrafo.

**Qué faltaba.** Para responder a «¿hay una página sobre esto?», una persona o un agente tenía que abrir las páginas una a una o buscar palabras que debía adivinar. Nada enumeraba las páginas con una línea sobre cada una.

**Qué añadimos.** Cada página recibió `type`, `title` y `description` en el frontmatter (OKF v0.3 §4.1), y cada directorio pasó a ser un bundle con un `index.md` que lista cada página como `* [Título](ruta) - descripción` (OKF v0.3 §8). Un checker que escribimos hace fallar cualquier página que no se pueda alcanzar desde un índice e imprime la línea exacta que hay que añadir. Un índice lista unas 1000 fichas de referencia en unas 1000 líneas, y cada descripción lleva las palabras que un lector buscaría, así que leer el índice suele bastar para encontrar la ficha. Evidencia: así trabajamos hoy, y los recuentos de líneas de los índices están medidos. Véanse [todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md) y [las descripciones convierten el índice en una tabla de consulta](../index-and-log/descriptions-make-the-index-a-lookup.md).

## Una lista de verificación no puede detener un cambio

**Qué ocurrió.** En un solo día de traslado de servicios entre máquinas, se omitieron tres pasos seguidos: un servicio no pudo leer un archivo marcador que escribió otra máquina, un trabajo leyó un registro antiguo que había quedado en la máquina anterior y una lista de permitidos no incluyó una entrada nueva.

**Qué escribimos y qué no pudo hacer.** Escribimos una lista de verificación para los cambios de configuración y convertimos en ejemplo de cada punto uno de esos errores reales. Una lista de verificación solo funciona si alguien la abre en el momento oportuno. En otras partes de nuestro trabajo ya habíamos visto que nadie leía las reglas en prosa justo cuando hacían falta, así que no esperábamos que esta fuera distinta.

**Qué añadimos.** Las páginas de diseño que describen la configuración guardan un hash de cada archivo de configuración que cubren, y la ejecución de las pruebas falla cuando un archivo cambia y su página no. La lista de verificación es ahora el lugar al que se acude cuando la prueba detiene el cambio. Nuestro orden para cualquier regla es: cambiar el diseño para que el error no pueda ocurrir, después una comprobación automática que bloquee el cambio, después una prueba y, al final, la prosa. Evidencia: las omisiones nos ocurrieron; emparejar la lista de verificación con una comprobación fue una decisión, así que no podemos mostrar qué habría detectado la lista por sí sola. Véase [hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md).

## Un enlace Markdown no puede decir qué tipo de relación es

**Qué probamos.** Enlaces en el cuerpo entre requisitos, diseños y pruebas.

**Qué faltaba.** La especificación define un enlace como una relación dirigida y sin tipo (OKF v0.3 §2). `[REQ-0012](../requirements/REQ-0012.md)` no puede decir si la página deriva de REQ-0012, lo verifica o lo menciona de pasada.

**Qué añadimos.** La herramienta de trazabilidad guarda la relación con tipo en una clave de extensión y genera enlaces Markdown corrientes en un bloque marcado al final del cuerpo, de modo que las herramientas genéricas siguen viendo las conexiones. Ninguna de las dos mitades funciona sola: el cuerpo no puede contener el tipo, y las herramientas genéricas no leen la clave de extensión. Evidencia: una decisión de diseño; la segunda mitad se midió (cinco herramientas, ninguna leyó las relaciones de la clave de extensión). Véase [las herramientas genéricas ignoran las claves de extensión](generic-tools-ignore-your-extensions.md).

## Una tabla en la que debe estar llena cada celda

**Qué probamos.** Tablas de transición de estados, tablas de decisión, tablas de valores límite y tablas de permisos, escritas como tablas GFM (OKF v0.3 §4.2).

**Qué faltaba.** Markdown no tiene forma de decir «cada celda de esta tabla debe estar llena». Una celda vacía, un `-` y un `?` se muestran igual, como contenido ordinario.

**Qué añadimos.** Un comentario marcador en la línea anterior a la tabla. El linter de nuestra herramienta de trazabilidad informa de las celdas vacías solo en las tablas marcadas, con el número de línea de la marca, el número de celdas vacías y los nombres de fila y de columna de las cinco primeras celdas vacías. Las tablas sin la marca y las que están dentro de bloques de código se ignoran.

```markdown
<!-- acme-require-all-cells -->
| State \ Event | submit | approve | reject |
|---|---|---|---|
| draft | review | - | ? |
| review | - | approved | draft |
```

```text
acme-lint warning: design/order-states.md, table at line 12 has 3 unfilled cells
  draft/approve, draft/reject, review/submit
```

Evidencia: una decisión de diseño. La carencia de Markdown se midió: dimos una tabla con una celda vacía, un `-` y un `?` a tres renderizadores de Markdown. Dos mostraron las tres como celdas ordinarias, sin ninguna advertencia, y conservaron la marca como un comentario HTML invisible. El tercero, un renderizador de CommonMark con la configuración predeterminada, ni siquiera mostró la tabla como tabla. En una segunda ronda comprobamos con nuestro linter la mitad que añadimos, sobre cuatro tablas. Informó de la tabla marcada con sus 3 celdas vacías, por fila y columna. No dijo nada de la misma tabla sin la marca, de la tabla marcada dentro de un bloque de código ni de una tabla marcada con todas las celdas llenas.

## Dependencias deducidas de las rutas del cuerpo

**Qué probamos.** Un detector de contenido desactualizado que no necesita frontmatter. Trata como dependencia cualquier ruta existente del repositorio escrita en el cuerpo de una página, y marca la página cuando uno de esos archivos cambia después de la última edición de la página.

**Qué faltaba.** Reprodujimos unos cinco meses de historial, unos 2200 commits, frente a unos 1400 casos conocidos en los que se corrigió una página después de que cambiara un archivo que mencionaba. El detector señaló el 54,2 % de ellos en el momento del cambio, y el 89,1 % cuando excluimos las páginas que se habían editado en el mismo commit que el archivo. Dos lagunas venían del propio cuerpo. Se pasaba por alto una página que nombra un archivo solo por su nombre base, sin la ruta: unos 120 casos de este tipo en la muestra. Y una página que menciona un archivo que cambia a diario se marca a diario, incluso después de que alguien la compruebe y decida que está bien.

**Qué añadimos.** Ningún hash en el frontmatter: enumerar fuentes y hashes en cada página producía los mismos candidatos que leer el cuerpo, así que no tocamos unas 220 páginas para añadirlos. En su lugar aceptamos las lagunas, enviamos las advertencias a una revisión semanal en lugar de bloquear, e hicimos de «quitar la ruta del cuerpo» una de las correcciones permitidas para una página que se marca con demasiada frecuencia. Evidencia: `measured`, una sola vez, sobre nuestro propio historial. Véase [el contenido desactualizado según el historial](../staleness/staleness-from-history.md).

## Un estado que queda fuera de toda página

**Qué probamos.** Una página por servicio, cada una describiendo bien su servicio.

**Qué faltaba.** Los tres pasos omitidos descritos en «Una lista de verificación no puede detener un cambio» tenían una sola raíz: ninguna página decía qué máquina guarda un determinado estado ni quién lo lee. Cada página acertaba sobre su propio servicio, pero el hecho que abarcaba varias páginas no estaba escrito en ningún sitio.

**Qué añadimos.** Una página que enumera todos los lugares donde se guarda estado y quién lo lee, y un primer punto de la lista de verificación que pide enumerar los archivos que un cambio va a leer o escribir antes de empezar. La página está sujeta a la misma comprobación del hash de configuración, así que no puede quedar desactualizada sin que nadie lo note. Evidencia: nos ocurrió.

## Cómo lo sabemos, para la página en conjunto

La página sigue en `experienced`. Cuatro de los seis casos tienen una parte medida, indicada en su sección. La lista de verificación y el estado que quedaba fuera de toda página ocurrieron una sola vez cada uno, y la lista de verificación llegó junto con su comprobación, así que nunca hubo un periodo con la lista sola que se pudiera contar. Esos dos no los podemos medir, y por eso tampoco podemos medir la lista en conjunto.

## Qué tienen en común

El cuerpo es para que lo lean las personas. Cuando una herramienta necesita saber de qué tipo es una página, de qué tipo es un enlace o si algo está completo, el cuerpo no puede decirlo, y una regla escrita en prosa no puede hacerla cumplir. Hay que añadir el dato al frontmatter o añadir una comprobación que lea una marca colocada en el cuerpo. La página complementaria es [lo que el frontmatter no pudo hacer por sí solo](what-yaml-alone-cannot-do.md).
