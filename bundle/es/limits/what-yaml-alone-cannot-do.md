---
type: Concept
title: Lo que el frontmatter no pudo hacer por sí solo
description: Cinco problemas que se intentó resolver en el frontmatter YAML y que no se pudieron resolver sin ayuda del cuerpo o de una herramienta - hashes de contenido, relaciones con tipo, valores que YAML interpreta como otro tipo, costo del análisis sintáctico y estilo escrito a mano. En cada uno, qué se intentó, qué faltaba y qué se añadió.
tags: [frontmatter, yaml, limits, tooling]
x-okfbp-nav-title: "Límites del frontmatter"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/what-yaml-alone-cannot-do.md
x-okfbp-source-sha256: "eada9d7300aaf44a15160b6d1bdfe8775b376822c9e19487b71678746bc626e8"
---

# Lo que el frontmatter no pudo hacer por sí solo

El frontmatter es un buen lugar para guardar datos sobre una página, pero no para guardar nada que deba calcularse, comprobarse o leerse con una herramienta que no conoce las claves propias. En cinco ocasiones intentamos resolver un problema solo con YAML y tuvimos que añadir una herramienta o poner además la información en el cuerpo.

Esta página es `measured`: para cada uno de los cinco problemas, medimos que el frontmatter por sí solo no lo resolvió. Lo que añadimos no siempre está medido. Algunas correcciones nos ocurrieron y dos son decisiones de diseño; cada sección indica de cuál se trata.

## Hashes de contenido: la especificación no tiene un campo para ellos

**Qué probamos.** Teníamos un pequeño conjunto de páginas de diseño, cada una describiendo unos cuantos archivos de configuración. Queríamos que una página hiciera fallar una comprobación cuando uno de sus archivos de configuración cambiara y la página no. La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define `sources`, `generated`, `verified`, `status` y `stale_after` (OKF v0.3 §5), pero ningún campo de hash. Así que cada página enumeraba sus archivos de configuración en `sources` y guardaba un hash en una clave de extensión, con la forma que da la especificación para las claves de los productores (OKF v0.3 §4.1):

```yaml
---
type: Design
title: Job runner layout
description: Which machine runs scheduled jobs, and which files it reads.
sources:
  - id: runner-config
    resource: ../../config/runner.yaml
x-acme-sha256:
  ../../config/runner.yaml: "9f2c41..."
---
```

**Qué faltaba.** YAML puede contener un hash, pero no compararlo: nada en el frontmatter detecta que el archivo cambió. Las demás herramientas de OKF tratan la entrada de `sources` como una referencia a material externo e ignoran la clave de extensión, como permite la especificación (OKF v0.3 §4.1).

**Qué añadimos.** Un checker que escribimos lee la clave de extensión, calcula el hash de los archivos y hace fallar la ejecución de las pruebas cuando no coinciden. Más tarde encontramos una segunda herramienta que hacía el mismo trabajo con sus propias huellas digitales y fusionamos las dos (véase [un único mecanismo de huella digital](../staleness/one-fingerprint-mechanism.md)). La clave siguió siendo una clave de extensión. Evidencia: la corrección es una decisión de diseño. La carencia se midió en una segunda ronda. Construimos un bundle de prueba con una página de diseño de esta forma y después cambiamos un byte de su archivo de configuración. El validador oficial dio la misma salida antes y después, sin ningún hallazgo. Leer el frontmatter como YAML dio los mismos valores, así que el hash guardado dejó de coincidir con el archivo sin que nada lo dijera. Nuestro checker, con la misma página en su propia forma, informó de 0 hallazgos antes del cambio y de 1 después.

## Relaciones con tipo: el frontmatter puede contenerlas, pero nadie las lee

**Qué probamos.** La herramienta de trazabilidad necesita saber que una prueba *verifica* un requisito y que un diseño *deriva de* él. La especificación dice que un enlace no tiene tipo (OKF v0.3 §2) y que las relaciones con tipo figuran como consideradas y aplazadas (OKF v0.3 §12.2). Así que la herramienta guardó los enlaces con tipo en una clave de extensión.

```yaml
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: verifies
    target: REQ-0014
```

**Qué faltaba.** Las herramientas genéricas de OKF construyen el grafo del bundle a partir de los enlaces del cuerpo y de los campos de ruta que nombra la especificación (OKF v0.3 §6.2, §6.4). Una clave de extensión no es ninguna de las dos cosas. Un visor o una herramienta de grafos muestra estas páginas como desconectadas.

**Qué añadimos.** La herramienta escribe las mismas relaciones en el cuerpo como enlaces Markdown ordinarios, entre dos marcas, y nunca pide a una persona que edite ese bloque. Los detalles están en [las herramientas genéricas ignoran las claves de extensión](generic-tools-ignore-your-extensions.md). Evidencia: una decisión de diseño; que las herramientas genéricas no leen la clave de extensión se midió en esa página (cinco herramientas, ninguna encontró las relaciones).

## Valores que YAML interpreta como otro tipo

**Qué probamos.** Añadimos una segunda implementación, más rápida, de un comando lento y queríamos que produjera exactamente los mismos bytes que la primera.

**Qué faltaba.** El mismo frontmatter puede significar cosas distintas para analizadores distintos. Un título como `Off` es una cadena en YAML 1.2 y un booleano en YAML 1.1, y algunos analizadores de uso muy extendido siguen usando 1.1 por defecto. Un `1.10` sin comillas es un número en ambas versiones, así que se pierde el cero final. La especificación exige YAML 1.2 con el esquema core y recomienda poner entre comillas los valores que parecen números o booleanos (OKF v0.3 §4), pero las páginas escritas a mano no siempre lo cumplen. Las claves duplicadas y el YAML roto añaden más casos en los que dos analizadores discrepan. Los productores no deben escribir claves duplicadas; los consumidores pueden rechazarlas (OKF v0.3 §4).

```yaml
title: Off          # a string to a YAML 1.2 parser, a boolean to a YAML 1.1 parser
version: 1.10       # a number to both: 1.1, not "1.10"
title: Off switch   # duplicate key: which one wins depends on the parser
```

**Qué añadimos.** La implementación rápida rechaza toda entrada que no pueda garantizar que lee igual, no imprime nada y devuelve la página a la implementación original. Cuando el frontmatter de una página no es un mapa YAML, el checker lo informa como un hallazgo en lugar de fallar. Evidencia: nos ocurrió.

Más tarde medimos hasta qué punto discrepan los analizadores. Dimos 15 bloques de frontmatter pequeños a cinco bibliotecas de YAML en cuatro lenguajes (una de ellas con dos backends), más un lector de un subconjunto de YAML. Entre los lectores de YAML completo, 10 de los 15 bloques se leyeron de forma distinta en al menos un lector. `Off`, `yes`, `NO` y `on` se convirtieron en booleanos en 2 de las 5 bibliotecas, las más usadas en Python y en Ruby, y en cadenas en las otras 3. `1.10` y un `0.3` sin comillas se convirtieron en números en todas. `0012` se leyó como 10, como 12 o como la cadena `"0012"`, y `12:30` como 750, como 45000 o como una cadena. Tres lectores se quedaron con la última de dos claves duplicadas sin avisar; tres rechazaron el bloque. Solo el bloque con los valores entre comillas se leyó igual en todos. Después leímos el frontmatter de nuestras propias páginas, unas 3100, con un analizador de 1.1 y otro de 1.2: ninguna página se leyó de forma distinta. Las comillas y nuestro checker habían dejado fuera estos casos; el propio YAML no lo impide.

## El análisis sintáctico era la mayor parte del costo

**Qué probamos.** El checker analizaba el frontmatter de todas las páginas en cada ejecución, unas 1700 páginas en total.

**Qué faltaba.** Una comprobación tardaba de 4,0 a 4,9 segundos, y un perfilador situaba unos 7 de 8,5 segundos en el análisis del YAML. Escribir frontmatter sale barato, pero leerlo a ese tamaño no es gratis.

**Qué añadimos.** Un analizador implementado en C redujo la comprobación a entre 1,4 y 1,9 segundos, con los mismos resultados en unas 1650 páginas. La herramienta de trazabilidad también guardó en caché los resultados del análisis, con una clave que es el hash del propio texto del frontmatter; en unos 250 documentos, una comprobación sin cambios pasó de 195 ms a 128 ms de tiempo de CPU. Como la clave es el texto, una página editada nunca puede devolver un valor antiguo. Los valores que el formato de la caché no puede contener con exactitud no se guardan en caché. Evidencia: `measured`, una sola vez, en nuestras propias máquinas. Véase [acelerar el checker](../checks/make-the-checker-fast.md).

## El estilo escrito a mano rompió la reescritura línea a línea

**Qué probamos.** Una herramienta que edita frontmatter no debe reformatear los valores que no cambió (OKF v0.3 §4) y debe conservar las claves que no conoce (OKF v0.3 §4.1). La herramienta de trazabilidad reescribía el frontmatter línea a línea para conservar byte a byte toda línea intacta, y decidía dónde terminaba cada clave por el aspecto de las líneas.

**Qué faltaba.** Las personas escriben YAML en muchas formas válidas. Cuatro de ellas rompieron la edición: un comentario en el margen izquierdo en mitad de una lista, una clave entre comillas, una lista en estilo de flujo que se cierra en el margen izquierdo y una cadena entre comillas que continúa en el margen izquierdo.

```yaml
tags: [design,
  storage
]                       # flow style closing at the left edge
"owner": platform       # quoted key
# a comment at the left edge
notes: "first line
continues here"         # quoted string continuing at the left edge
```

**Qué añadimos.** Ahora la herramienta toma los rangos de las claves del resultado del analizador, no del aspecto de las líneas. Hicimos una prueba de ida y vuelta con cada clave de cada documento de cuatro bundles reales, de entre 85 y 160 documentos cada uno, y comprobamos que no cambiaba ninguna otra línea, valor, orden ni el cuerpo. La prueba de ida y vuelta encontró tres defectos: listas anidadas escritas con la forma de cadena de un lenguaje de programación, los rangos de clave rotos descritos arriba y archivos CRLF convertidos a LF en cada escritura. Evidencia: `measured` en esos cuatro bundles. Véase [conservar lo que no se tocó](../extensions/preserve-what-you-did-not-touch.md).

## Qué tienen en común

El frontmatter enuncia hechos, pero no calcula, no compara ni hace que otra herramienta entienda las claves propias. Cuando un dato debe comprobarse, hay que añadir un checker. Cuando un dato debe verlo una herramienta que no conoce las claves propias, hay que ponerlo donde la especificación pone la estructura: en los enlaces del cuerpo y en los campos de ruta con nombre. La página complementaria es [lo que el cuerpo en Markdown no pudo hacer por sí solo](what-markdown-alone-cannot-do.md).
