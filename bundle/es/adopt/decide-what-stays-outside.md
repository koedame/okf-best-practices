---
type: Practice
title: Dejar fuera del bundle los archivos que otra herramienta lee en su propio formato
description: Los archivos de reglas de agentes, los archivos de instrucciones y otro Markdown que una herramienta lee en una forma fija deben conservar esa forma y quedar fuera de todo bundle. En una prueba, el frontmatter de OKF y un índice sobre los archivos de reglas de nuestro agente hicieron pasar su contexto siempre cargado de unos 65 KB a unos 90 KB.
tags: [adoption, scope, agents]
x-okfbp-nav-title: "Qué archivos quedan fuera del bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/decide-what-stays-outside.md
x-okfbp-source-sha256: "52f2d9faceb44c1b5198472e9b826218861caac516788fa3b3d50f16797da163"
---

# Dejar fuera del bundle los archivos que otra herramienta lee en su propio formato

Antes de migrar, conviene listar los archivos Markdown que alguna herramienta ya lee en una forma fija y dejarlos fuera de todo bundle. Si una herramienta lee un archivo en su propio formato, lo que se añade para OKF también le llega a esa herramienta. El frontmatter de OKF añade texto a cada llamada que carga el archivo. Un `index.md` junto a los archivos se carga como un archivo más, y lo que diga de los demás archivos llega a todas las llamadas, incluidas las reglas pensadas solo para algunas rutas.

## Qué ocurrió

Nuestro repositorio contenía tres tipos de Markdown además de la documentación:

- **Archivos de reglas para un agente de programación**, en un directorio cuyo nombre empieza por un punto. Cada uno tenía una clave de frontmatter propia que indicaba al agente a qué rutas del código se aplicaba la regla. El agente cargaba algunos de ellos en cada llamada.
- **Un archivo de instrucciones de nivel superior** que el agente leía al comienzo de cada sesión.
- **Archivos de skills** del agente, con sus propias claves de frontmatter obligatorias.

En un experimento anterior habíamos puesto un `index.md` en el directorio de reglas y habíamos añadido frontmatter de OKF a las reglas. El texto que el agente carga en cada llamada pasó de unos 65 KB a unos 90 KB, medido sobre los archivos completos. Aun sin el frontmatter eran unos 75 KB; el índice por sí solo añadió unos 8,7 KB. Una prueba existente que limitaba ese contexto a 65 000 bytes falló, incluso cuando solo se añadía una lista de hashes a cada página.

## Qué hicimos

Dejamos los tres tipos fuera de OKF. Su frontmatter conservó la forma que espera el agente, y no pusimos ningún `index.md` en el directorio de reglas.

La especificación ya excluye el directorio que empieza por punto: los archivos y directorios cuyo nombre empieza por `.` no forman parte de un bundle ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). El archivo de instrucciones de nivel superior quedaba fuera de los directorios de documentación que convertimos en bundles. El límite quedó, por tanto, donde lo marcaban la especificación y la organización de nuestros archivos, y lo dejamos por escrito para que nadie lo «arreglara» más tarde.

```
.agent/rules/          outside: dot directory (OKF v0.3 §3.2), own frontmatter keys
.agent/skills/         outside: dot directory, own frontmatter keys
AGENT.md               outside: read on every session, not under a bundle
docs/how-to/           bundle
docs/decisions/        bundle
```

Para decidir sobre un archivo, se pregunta quién lo lee y en qué forma:

| Pregunta | Si la respuesta es sí |
|---|---|
| ¿Una herramienta interpreta su frontmatter con claves propias? | Dejarlo fuera, o mantenerlo en el bundle sin frontmatter (véase más abajo). |
| ¿Se carga en el contexto de un agente en cada llamada? | Mantener cualquier `index.md` alejado de él. |
| ¿Se copia o se envía a otro sitio como texto plano? | Véase [El frontmatter rompe las exportaciones](frontmatter-breaks-exports.md). |

Un archivo que debe permanecer dentro del directorio de un bundle pero no puede llevar frontmatter de OKF puede quedarse ahí sin ser un concepto: los consumidores omiten un archivo `.md` sin `type` (OKF v0.3 §3.2). Conviene anotar el motivo en una tabla, para que quien venga después sepa que se hizo a propósito; véase [Las exclusiones necesitan motivos](exclusions-need-reasons.md).

## Dos tipos de archivo más: uno que otro bundle dejó fuera y otro que no

Los formatos de herramienta no son el único motivo para dejar archivos fuera. Más tarde examinamos unos 20 bundles de proyecto, y dos de ellos muestran otros dos motivos.

**Secretos, binarios y operaciones en la máquina.** Un proyecto con un dispositivo físico necesitaba la ubicación de sus claves de firma, el origen de distribución del firmware, los pasos para grabarlo, certificados, una solución provisional para el bootloader y unos pocos scripts de medición. Todo eso fue a parar a una carpeta privada aparte, junto al bundle y no dentro de él. Como su bundle de 90 archivos no contiene secretos, binarios ni procedimientos de operación, se puede leer, copiar y comprobar sin exponer nada de eso. A cambio, aparece un segundo lugar que nada comprueba: la página de entrada de la carpeta lleva frontmatter de OKF pero no pertenece a ningún bundle, y los documentos del bundle no enlazan con ella; la relación solo aparece en los mensajes de commit.

**Registros y gráficos que una herramienta escribe cada día.** El bundle más grande (unos 1400 documentos) incorporó los resultados de una comprobación nocturna: los resultados anteriores se importaron una vez y, desde entonces, un script añade un documento al día, reescribe una página de resumen y añade gráficos SVG. Cuando contamos, alrededor de una semana después de la importación, el bundle tenía 30 documentos diarios y unos 2350 archivos de gráficos, 99 MB en total: seis veces el tamaño de todo su Markdown (15,9 MB) y más del 60 % de sus archivos. La página de resumen que reescribe la herramienta es el documento con más cambios del bundle, con 16. No se rompió nada, pero quien clona, busca o mide ese bundle se encuentra sobre todo con la salida de la herramienta. Si una herramienta escribe de forma programada, conviene decidir antes de la primera ejecución si su salida es documentación o son datos que corresponden a otro lugar.

## Qué costó y cuándo no conviene hacerlo

- **Las reglas del agente son invisibles para las herramientas de OKF.** Un consumidor que lea nuestros bundles no ve qué instrucciones de comportamiento recibe el agente. Lo aceptamos: el agente lee sus reglas directamente.
- **Dos convenciones conviven en un repositorio.** Quienes contribuyen necesitan saber qué archivos Markdown son de OKF y cuáles no. Gracias a la regla del directorio con punto, en la mayoría de los casos basta con mirar la ruta.

Si ninguna herramienta lee el Markdown en una forma fija, no hay nada que dejar fuera. Si se quiere que un consumidor de OKF vea las reglas del agente, conviene publicar una copia aparte dentro de un bundle en lugar de cambiar los archivos que carga el agente. En [Los índices en el contexto siempre cargado](../index-and-log/indexes-in-always-loaded-context.md) se explica por qué un índice en ese contexto es un problema en sí mismo.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en cuanto a lo que los archivos de OKF hacen con lo que ve el agente; en el uso diario nunca ejecutamos el agente con un índice en su directorio de reglas. Lo decidimos antes de migrar. Las cifras de bytes proceden de un experimento con mediciones: unos 65 KB antes, unos 73 KB con una lista de hashes añadida a cada página, unos 90 KB con el frontmatter completo de OKF, enlaces y dos archivos de índice. Las reglas de carga y los límites de otro agente serán distintos.

Esta parte la medimos de nuevo más tarde, sobre los archivos actuales: copiamos el conjunto que se carga siempre (28 archivos, unos 65 KB) y le aplicamos la misma regla con la que el agente decide qué carga en cada llamada. Añadir frontmatter de OKF a todos los archivos de reglas (unos 90) aumentó el texto siempre cargado un 11,0 % y no cambió qué archivos se cargaban, porque el agente decide según si una regla nombra las rutas del código a las que se aplica, y las claves de OKF no cambian eso. Un `index.md` con una línea por regla pasó a ser el archivo número 29 que se carga siempre y aumentó el texto un 35,3 %; los dos cambios juntos, un 46,3 %. Las descripciones de ese índice eran sustitutos breves de unos 70 caracteres, así que un índice escrito a mano probablemente sería más largo. Después ejecutamos el propio agente. En un proyecto desechable le dimos dos archivos de reglas: uno que se carga en cada llamada y otro limitado, mediante su propia clave de frontmatter, a rutas del código que no existían. Cada uno contenía una palabra clave, y pedimos al agente que listara todas las palabras clave que veía, 3 ejecuciones por disposición. Tal como estaba, solo vio la palabra clave de la regla de cada llamada, 3 de 3 veces. Con frontmatter de OKF añadido a los dos archivos ocurrió lo mismo, 3 de 3: las claves de OKF no rompieron la clave propia del agente. Con un `index.md` en el directorio de reglas cuya línea para la regla limitada la resumía, el agente vio la palabra clave de esa regla en 3 de 3 ejecuciones, con frontmatter o sin él. La prueba usó una sola versión del agente y dos reglas inventadas, y escribimos la palabra clave en la línea del índice a propósito, para representar una descripción de índice que resume su archivo.

Los otros dos casos proceden de contar archivos y tamaños en esos bundles y en su historial. La carpeta privada la listamos solo por nombres de archivo y no abrimos su contenido. En los registros diarios contamos archivos, bytes y commits por documento; no medimos si el tamaño ralentizaba alguna herramienta.
