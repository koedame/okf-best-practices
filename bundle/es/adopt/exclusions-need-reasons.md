---
type: Practice
title: Guardar en una tabla de exclusiones, con motivos, el Markdown que no admite frontmatter
description: Algunos archivos Markdown se rompen si se les añade frontmatter de OKF. Conviene listar cada uno, o un patrón, con un motivo de una línea, y hacer que el checker avise de las entradas cuyos archivos ya no existen, para que la tabla no se llene de entradas muertas.
tags: [adoption, checks, exclusions]
x-okfbp-nav-title: "Tabla de exclusiones con motivos"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/exclusions-need-reasons.md
x-okfbp-source-sha256: "ac5e17dab8024e609d432d47f29c70aa9345d22d4dd5781aefbb540df756e7e5"
---

# Guardar en una tabla de exclusiones, con motivos, el Markdown que no admite frontmatter

Algunos archivos `.md` dentro de un bundle no deben recibir frontmatter de OKF. Cada uno, o un patrón que los cubra, se anota en una tabla con un motivo de una línea, y el checker señala toda entrada cuyo archivo haya desaparecido. Sin la tabla, un archivo deliberadamente sin frontmatter y uno olvidado se ven igual.

## Qué ocurrió

Al migrar unas 360 páginas encontramos cuatro tipos de archivo Markdown en los que añadir `type`, `title` y `description` habría roto algo:

| Tipo | Por qué el frontmatter lo rompe |
|---|---|
| Plantillas que se copian a otro sitio | La plantilla se copia en el prompt de un agente. El frontmatter acabaría dentro del prompt. |
| Informes que un script reescribe en cada ejecución | La siguiente ejecución sobrescribe el archivo, así que el frontmatter desaparece. El archivo es una salida, no conocimiento que consultar. |
| Entradas fijas de benchmarks | Los textos de las tareas y las hojas de puntuación están fijados por un hash de sus bytes. Añadir frontmatter cambia la entrada y crea en silencio una nueva versión del benchmark. |
| Copias literales de archivos de otro lugar | La copia ya lleva el frontmatter del original. Añadir `type` hace que deje de ser una copia exacta. |

La especificación permite que estos archivos se queden como están: un archivo `.md` sin un `type` no vacío no es un concepto, y los consumidores lo omiten ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Pero un validador DEBERÍA emitir una advertencia sobre esos archivos (OKF v0.3 §3.2). Al ejecutar el validador oficial obtuvimos unas 340 de estas advertencias. La mayoría procedía de los informes generados por scripts (unas 300), y el resto, de entradas y resultados de benchmarks (unas 40), plantillas (3) y copias literales (2). Entre cientos de advertencias esperadas se pierde la que importa: una página nueva que alguien olvidó migrar.

## Qué hicimos

Nuestro checker exige `type`, `title` y `description` en todas las páginas. Lee de su configuración una tabla de exclusiones, con las rutas exactas en un mapa y los patrones en otro, y el valor de cada entrada es el motivo:

```yaml
excluded_paths:
  team/templates/handoff-prompt.md: "Copied into agent prompts; frontmatter would end up in the prompt"
excluded_globs:
  "reports/*/generated/*.md": "Rewritten by the build script on every run"
  "benchmarks/*/task.md": "Benchmark input pinned by a content hash; frontmatter would change the input"
  "vendor/upstream/*.md": "Verbatim copy of an upstream file, including its own frontmatter"
```

Un archivo que coincide con una entrada se omite. Cualquier otro archivo `.md` sin las tres claves hace fallar la comprobación. El motivo es el valor de cada entrada, así que no hay forma de añadir una ruta sin escribir uno.

El checker también avisa de las entradas de ruta exacta cuyo archivo ya no existe:

```
exclusion table: team/templates/handoff-prompt.md no longer exists. Remove this line.
```

Del mismo modo avisa de un patrón que ya no coincide con ningún archivo:

```
exclusion table: reports/old/generated/*.md matches no page. Remove this line.
```

Sin estos avisos, la tabla va acumulando entradas de archivos borrados hace tiempo, y nadie sabe qué exclusiones siguen haciendo falta.

## Qué costó y cuándo no conviene hacerlo

- **Los archivos excluidos son invisibles para los consumidores de OKF.** No son conceptos, así que no aparecen en el índice ni los ven las herramientas que leen el bundle. Para los informes generados y las entradas de benchmarks era lo que queríamos.
- **Los patrones abarcan de más.** Un patrón como `reports/*/generated/*.md` también exime cualquier página escrita a mano que alguien ponga en ese directorio. Conviene limitar los patrones a directorios en los que solo escribe una herramienta.
- **Un archivo más que revisar.** Cada entrada nueva necesita un motivo con el que quien revisa pueda discrepar.

Si el bundle no tiene archivos de estos tipos, la tabla no hace falta. Quien esté dispuesto a convivir con las advertencias del validador puede prescindir de ella, pero pierde así la advertencia que señala una página olvidada. Los archivos que una herramienta lee en su propio formato y que no necesitan estar dentro de un bundle conviene dejarlos fuera; véase [Decidir qué queda fuera](decide-what-stays-outside.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`, sobre una copia de nuestra documentación: unos 3000 archivos Markdown repartidos en varios bundles, de los que unos 1700 son conceptos, con una tabla de exclusiones de 7 entradas (3 rutas exactas y 4 patrones).

- **La tabla separa la página olvidada de las esperadas.** Con la tabla tal como está, nuestro checker no informó de ningún problema y el validador oficial emitió unas 340 advertencias. Después quitamos el frontmatter a un concepto elegido al azar y volvimos a ejecutar ambos, 20 veces, con una página distinta cada vez. En todas, el validador mostró la página olvidada como 1 de unas 340 advertencias del mismo tipo, y nuestro checker informó de exactamente 1 problema que nombraba la página. Con la tabla vacía, nuestro checker también informó de unos 340 problemas, y la página olvidada volvió a ser 1 de ellos.
- **Se avisa de las entradas muertas.** Añadimos una ruta exacta de un archivo que no existe y un patrón que no coincide con nada. El checker avisó de las dos, cada una con la línea que había que quitar.
- **Cada entrada tiene un motivo.** En el historial de la tabla, las 7 entradas llevaban un motivo desde el día en que se añadieron: 3 el primer día de la migración y 4 patrones más tarde. Todavía no se ha quitado ninguna entrada, así que el aviso de entradas muertas nunca ha saltado sobre la tabla real; solo sabemos que funciona por la prueba anterior.

Las cifras dependen de cuántos archivos generados y fijos haya dentro de los bundles. Los cuatro tipos surgieron durante la migración.
