---
type: Practice
title: Dejar fuera del bundle los archivos que otra herramienta lee en su propio formato
description: Los archivos de reglas de agentes, los archivos de instrucciones y otro Markdown que una herramienta lee en una forma fija deben conservar esa forma y quedar fuera de todo bundle. En una prueba, el frontmatter de OKF y un índice sobre los archivos de reglas de nuestro agente hicieron pasar su contexto siempre cargado de unos 65 KB a unos 90 KB.
tags: [adoption, scope, agents]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/decide-what-stays-outside.md
x-okfbp-source-sha256: "62a888bd6d964a9e0641f10d2232e4c82ec54787bee054c512a973258df71330"
---

# Dejar fuera del bundle los archivos que otra herramienta lee en su propio formato

Antes de migrar, conviene listar los archivos Markdown que alguna herramienta ya lee en una forma fija y dejarlos fuera de todo bundle. Si una herramienta lee un archivo en su propio formato, el frontmatter de OKF y un `index.md` a su lado cambian lo que esa herramienta ve.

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

## Qué costó y cuándo no conviene hacerlo

- **Las reglas del agente son invisibles para las herramientas de OKF.** Un consumidor que lea nuestros bundles no ve qué instrucciones de comportamiento recibe el agente. Lo aceptamos: el agente lee sus reglas directamente.
- **Dos convenciones conviven en un repositorio.** Quienes contribuyen necesitan saber qué archivos Markdown son de OKF y cuáles no. Gracias a la regla del directorio con punto, en la mayoría de los casos basta con mirar la ruta.

Si ninguna herramienta lee el Markdown en una forma fija, no hay nada que dejar fuera. Si se quiere que un consumidor de OKF vea las reglas del agente, conviene publicar una copia aparte dentro de un bundle en lugar de cambiar los archivos que carga el agente. En [Los índices en el contexto siempre cargado](../index-and-log/indexes-in-always-loaded-context.md) se explica por qué un índice en ese contexto es un problema en sí mismo.

## Cómo lo sabemos

Nivel de evidencia: `anticipated`. Lo decidimos antes de migrar, y en el uso diario nunca ejecutamos el agente con un índice en su directorio de reglas. Las cifras de bytes proceden de un experimento con mediciones: unos 65 KB antes, unos 73 KB con una lista de hashes añadida a cada página, unos 90 KB con el frontmatter completo de OKF, enlaces y dos archivos de índice. Las reglas de carga y los límites de otro agente serán distintos.

Esta parte la medimos de nuevo más tarde, sobre los archivos actuales: copiamos el conjunto que se carga siempre (28 archivos, unos 65 KB) y le aplicamos la misma regla con la que el agente decide qué carga en cada llamada. Añadir frontmatter de OKF a todos los archivos de reglas (unos 90) aumentó el texto siempre cargado un 11,0 % y no cambió qué archivos se cargaban, porque el agente decide según si una regla nombra las rutas del código a las que se aplica, y las claves de OKF no cambian eso. Un `index.md` con una línea por regla pasó a ser el archivo número 29 que se carga siempre y aumentó el texto un 35,3 %; los dos cambios juntos, un 46,3 %. Las descripciones de ese índice eran sustitutos breves de unos 70 caracteres, así que un índice escrito a mano probablemente sería más largo. La afirmación central sigue siendo `anticipated`: no ejecutamos el agente con estos archivos en el uso diario, y no probamos qué hacen sus propias claves de frontmatter cuando se añaden las de OKF.
