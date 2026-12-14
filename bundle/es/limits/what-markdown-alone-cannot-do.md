---
type: Concept
title: "En un pequeño repositorio de prueba, un agente LLM no omitió ninguna de 39 ediciones complementarias con solo una lista de verificación, ni ninguna de 39 al añadir una comprobación"
description: "En un repositorio de configuración inventado de unos diez archivos, un agente LLM hizo los mismos 12 cambios con solo una lista de verificación y con una comprobación añadida, y en ambos casos no omitió ninguna de 39 ediciones complementarias. Allí no se reprodujo que una lista de verificación por sí sola no pueda detener un cambio. De nuestro propio trabajo, seis problemas que la prosa y la estructura de Markdown no pudieron resolver sin frontmatter o sin una comprobación: saber qué existe, una lista de verificación que no puede detener un cambio, enlaces sin tipo, tablas que deben estar completas, dependencias deducidas de rutas y un estado que queda fuera de toda página."
tags: [markdown, limits, checks]
x-okfbp-nav-title: "Límites del cuerpo en Markdown"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/what-markdown-alone-cannot-do.md
x-okfbp-source-sha256: "a41c47e86aa83446376cba827420d28f0f43c58e2117546d32bb6c565eb94947"
---

# En un pequeño repositorio de prueba, un agente LLM no omitió ninguna de 39 ediciones complementarias con solo una lista de verificación, ni ninguna de 39 al añadir una comprobación

Medimos una afirmación de esta página con un agente LLM como editor: que una lista de verificación por sí sola no puede detener un cambio. En este entorno no se reprodujo. Con solo la lista de verificación, el agente hizo todas las ediciones complementarias que necesitaban cuatro tipos de cambio de configuración, 39 de 39. Con una comprobación añadida, también hizo 39 de 39. En este entorno, sin la comprobación no se omitió nada. El resto de la página es lo que nos ocurrió, y no está contado.

## Qué medimos: una lista de verificación sola, y una lista con una comprobación

Construimos un repositorio de configuración inventado de unos diez archivos: hosts, una lista de permitidos, dos servicios, un trabajo, una página que enumera dónde se guarda el estado y quién lo lee, y una lista de verificación de cuatro puntos para los cambios de configuración. Tres de los puntos son las omisiones reales que se describen más abajo, en «Una lista de verificación no puede detener un cambio», y el cuarto pide actualizar la página del estado.

El agente recibió cuatro tipos de cambio, uno por conversación: trasladar un servicio a un host nuevo, trasladar un trabajo a otro host, añadir en un host nuevo un servicio que lee un archivo de otro servicio, y renombrar un archivo que lee otro servicio. Cada cambio necesita entre una y seis ediciones complementarias, como añadir el host nuevo a la lista de permitidos o hacer que quien lee un archivo apunte a su nuevo lugar. Eso suma 13 ediciones complementarias por cada serie de cuatro cambios.

Ejecutamos cada cambio tres veces en dos copias del repositorio. En una, el README no mencionaba ninguna lista de verificación; la lista estaba en la carpeta de documentación. En la otra, el README además pedía al agente que ejecutara una comprobación antes de terminar, y la comprobación informaba de cada edición complementaria que faltaba. Un script comparó los archivos finales con las ediciones esperadas.

| Copia | Cambios | Ediciones complementarias necesarias | Omitidas |
|---|---|---|---|
| Solo la lista de verificación | 12 | 39 | 0 |
| Lista de verificación y comprobación | 12 | 39 | 0 |

Antes de las ejecuciones dejamos escrito que la afirmación no se reproduce si la copia con solo la lista de verificación no omitía más de 2 ediciones por encima de la copia con la comprobación. No omitió ninguna. En las ejecuciones de ensayo, el agente también hizo todas las ediciones cuando el README remitía a la lista de verificación. El repositorio era lo bastante pequeño para leerlo entero en dos a cuatro llamadas a herramientas, y el agente leyó la página del estado todas las veces. Así que esto no dice nada sobre las personas ni sobre un repositorio demasiado grande para leerlo de una vez.

## Lo que nos ocurrió

Una página bien escrita le dice a un lector atento lo que necesita. No puede decirle a una herramienta de qué tipo es la página, demostrar que una lista está completa ni impedir un cambio que la deje incorrecta. En seis ocasiones, la prosa y la estructura de Markdown no bastaron, y añadimos frontmatter, un índice o una comprobación.

La evidencia de estas seis secciones es mixta: algunos casos tienen una parte medida, otros nos ocurrieron y otros son decisiones de diseño. Cada sección indica de cuál se trata.

### Saber qué existe

**Qué probamos.** Directorios de páginas en Markdown sin más, cada una con un buen primer párrafo.

**Qué faltaba.** Para responder a «¿hay una página sobre esto?», una persona o un agente tenía que abrir las páginas una a una o buscar palabras que debía adivinar. Nada enumeraba las páginas con una línea sobre cada una.

**Qué añadimos.** Cada página recibió `type`, `title` y `description` en el frontmatter (OKF v0.3 §4.1), y cada directorio pasó a ser un bundle con un `index.md` que lista cada página como `* [Título](ruta) - descripción` (OKF v0.3 §8). Un checker que escribimos hace fallar cualquier página que no se pueda alcanzar desde un índice e imprime la línea exacta que hay que añadir. Un índice lista unas 1000 fichas de referencia en unas 1000 líneas, y cada descripción lleva las palabras que un lector buscaría, así que leer el índice suele bastar para encontrar la ficha. Evidencia: así trabajamos hoy, y los recuentos de líneas de los índices están medidos. Véanse [todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md) y [las descripciones convierten el índice en una tabla de consulta](../index-and-log/descriptions-make-the-index-a-lookup.md).

### Una lista de verificación no puede detener un cambio

**Qué ocurrió.** En un solo día de traslado de servicios entre máquinas, se omitieron tres pasos seguidos: un servicio no pudo leer un archivo marcador que escribió otra máquina, un trabajo leyó un registro antiguo que había quedado en la máquina anterior y una lista de permitidos no incluyó una entrada nueva.

**Qué escribimos y qué no pudo hacer.** Escribimos una lista de verificación para los cambios de configuración y convertimos en ejemplo de cada punto uno de esos errores reales. Una lista de verificación solo funciona si alguien la abre en el momento oportuno. En otras partes de nuestro trabajo ya habíamos visto que nadie leía las reglas en prosa justo cuando hacían falta, así que no esperábamos que esta fuera distinta.

**Qué añadimos.** Las páginas de diseño que describen la configuración guardan un hash de cada archivo de configuración que cubren, y la ejecución de las pruebas falla cuando un archivo cambia y su página no. La lista de verificación es ahora el lugar al que se acude cuando la prueba detiene el cambio. Nuestro orden para cualquier regla es: cambiar el diseño para que el error no pueda ocurrir, después una comprobación automática que bloquee el cambio, después una prueba y, al final, la prosa. Evidencia: las omisiones nos ocurrieron; emparejar la lista de verificación con una comprobación fue una decisión, así que no podemos mostrar qué habría detectado la lista por sí sola. Véase [hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md).

Nuestra prueba de esto con un agente, descrita al principio de la página, no encontró omisiones ni con la comprobación ni sin ella.

### Un enlace Markdown no puede decir qué tipo de relación es

**Qué probamos.** Enlaces en el cuerpo entre requisitos, diseños y pruebas.

**Qué faltaba.** La especificación define un enlace como una relación dirigida y sin tipo (OKF v0.3 §2). `[REQ-0012](../requirements/REQ-0012.md)` no puede decir si la página deriva de REQ-0012, lo verifica o lo menciona de pasada.

**Qué añadimos.** La herramienta de trazabilidad guarda la relación con tipo en una clave de extensión y genera enlaces Markdown corrientes en un bloque marcado al final del cuerpo, de modo que las herramientas genéricas siguen viendo las conexiones. Ninguna de las dos mitades funciona sola: el cuerpo no puede contener el tipo, y las herramientas genéricas no leen la clave de extensión. Evidencia: una decisión de diseño; la segunda mitad se midió (cinco herramientas, ninguna leyó las relaciones de la clave de extensión). Véase [las herramientas genéricas ignoran las claves de extensión](generic-tools-ignore-your-extensions.md).

### Una tabla en la que debe estar llena cada celda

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

### Dependencias deducidas de las rutas del cuerpo

**Qué probamos.** Un detector de contenido desactualizado que no necesita frontmatter. Trata como dependencia cualquier ruta existente del repositorio escrita en el cuerpo de una página, y marca la página cuando uno de esos archivos cambia después de la última edición de la página.

**Qué faltaba.** Reprodujimos unos cinco meses de historial, unos 2200 commits, frente a unos 1400 casos conocidos en los que se corrigió una página después de que cambiara un archivo que mencionaba. El detector señaló el 54,2 % de ellos en el momento del cambio, y el 89,1 % cuando excluimos las páginas que se habían editado en el mismo commit que el archivo. Dos lagunas venían del propio cuerpo. Se pasaba por alto una página que nombra un archivo solo por su nombre base, sin la ruta: unos 120 casos de este tipo en la muestra. Y una página que menciona un archivo que cambia a diario se marca a diario, incluso después de que alguien la compruebe y decida que está bien.

**Qué añadimos.** Ningún hash en el frontmatter: enumerar fuentes y hashes en cada página producía los mismos candidatos que leer el cuerpo, así que no tocamos unas 220 páginas para añadirlos. En su lugar aceptamos las lagunas, enviamos las advertencias a una revisión semanal en lugar de bloquear, e hicimos de «quitar la ruta del cuerpo» una de las correcciones permitidas para una página que se marca con demasiada frecuencia. Evidencia: `measured`, una sola vez, sobre nuestro propio historial. Véase [el contenido desactualizado según el historial](../staleness/staleness-from-history.md).

### Un estado que queda fuera de toda página

**Qué probamos.** Una página por servicio, cada una describiendo bien su servicio.

**Qué faltaba.** Los tres pasos omitidos descritos en «Una lista de verificación no puede detener un cambio» tenían una sola raíz: ninguna página decía qué máquina guarda un determinado estado ni quién lo lee. Cada página acertaba sobre su propio servicio, pero el hecho que abarcaba varias páginas no estaba escrito en ningún sitio.

**Qué añadimos.** Una página que enumera todos los lugares donde se guarda estado y quién lo lee, y un primer punto de la lista de verificación que pide enumerar los archivos que un cambio va a leer o escribir antes de empezar. La página está sujeta a la misma comprobación del hash de configuración, así que no puede quedar desactualizada sin que nadie lo note. Evidencia: nos ocurrió.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Usamos un repositorio inventado de unos diez archivos, un solo modelo como editor, cuatro tipos de cambio y tres ejecuciones de cada uno en dos copias, puntuadas por script frente a una línea escrita antes de las ejecuciones.

Las seis secciones son `experienced`. Cuatro de ellas tienen una parte medida, indicada en su sección. Las omisiones de la lista de verificación y el estado que quedaba fuera de toda página ocurrieron una sola vez cada uno, a personas. La lista de verificación llegó junto con su comprobación, así que nunca hubo un periodo con la lista sola que se pudiera contar. La prueba con el agente no alcanza esa afirmación sobre las personas.

Queda por medir: un equipo pequeño que haga unos 30 cambios de configuración con solo la lista de verificación y unos 30 con la comprobación, contando en cada periodo las ediciones complementarias omitidas. Para un agente, los mismos cambios en un repositorio de varios cientos de archivos, demasiado grande para leerlo de una vez, con al menos cinco ejecuciones de cada uno.

## Qué tienen en común

El cuerpo es para que lo lean las personas. Cuando una herramienta necesita saber de qué tipo es una página, de qué tipo es un enlace o si algo está completo, el cuerpo no puede decirlo, y una regla escrita en prosa no puede hacerla cumplir. Hay que añadir el dato al frontmatter o añadir una comprobación que lea una marca colocada en el cuerpo. La página complementaria es [lo que el frontmatter no pudo hacer por sí solo](what-yaml-alone-cannot-do.md).
