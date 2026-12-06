---
type: Practice
title: Guardar en una tabla de exclusiones, con motivos, el Markdown que no admite frontmatter
description: Algunos archivos Markdown se rompen si se les añade frontmatter de OKF. Conviene listar cada uno, o un patrón, con un motivo de una línea, y hacer que el checker avise de las entradas cuyos archivos ya no existen para que la tabla no se pudra.
tags: [adoption, checks, exclusions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/exclusions-need-reasons.md
x-okfbp-source-sha256: "5a81bed5e4323423ae94da99587b92029b673a2a05a0261f8a06697e3fd81253"
---

# Guardar en una tabla de exclusiones, con motivos, el Markdown que no admite frontmatter

Algunos archivos `.md` dentro de un bundle no deben recibir frontmatter de OKF. Cada uno, o un patrón que los cubra, se anota en una tabla con un motivo de una línea, y el checker señala toda entrada cuyo archivo haya desaparecido. Sin la tabla, un archivo deliberadamente sin frontmatter y uno olvidado se ven igual.

## Qué ocurrió

Al migrar unas 360 páginas encontramos cuatro tipos de archivo Markdown en los que añadir `type`, `title` y `description` habría roto algo:

| Tipo | Por qué el frontmatter lo rompe |
|---|---|
| Plantillas que se copian a otro sitio | La plantilla se copia en un prompt de un agente. El frontmatter acabaría dentro del prompt. |
| Informes que un script reescribe en cada ejecución | La siguiente ejecución sobrescribe el archivo, así que el frontmatter desaparece. El archivo es una salida, no conocimiento que consultar. |
| Entradas fijas de benchmarks | Los textos de las tareas y las hojas de puntuación están fijados por un hash de sus bytes. Añadir frontmatter cambia la entrada y crea en silencio una nueva versión del benchmark. |
| Copias literales de archivos de otro lugar | La copia ya lleva el frontmatter del original. Añadir `type` hace que deje de ser una copia exacta. |

La especificación permite que estos archivos se queden como están: un archivo `.md` sin un `type` no vacío no es un concepto, y los consumidores lo omiten ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Pero un validador DEBERÍA emitir una advertencia sobre esos archivos (OKF v0.3 §3.2). Cuando ejecutamos el validador oficial, emitió unas 340 de estas advertencias, y todas procedían de los informes generados por scripts. Cientos de advertencias esperadas entierran la que importa: una página nueva que alguien olvidó migrar.

## Qué hicimos

Nuestro checker exige `type`, `title` y `description` en todas las páginas. Lee una tabla de exclusiones de su configuración, con las rutas exactas en un mapa y los patrones en otro, y el valor de cada entrada es el motivo:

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

Sin eso, la tabla acumula una cola de entradas de archivos borrados hace mucho, y nadie sabe qué exclusiones siguen haciendo falta. Nuestro checker hace esto solo con las rutas exactas; no se avisa de un patrón que no coincide con nada, lo que es una razón más para mantener pocos patrones.

## Qué costó, y cuándo no hacerlo

- **Los archivos excluidos son invisibles para los consumidores de OKF.** No son conceptos, así que no aparecen en el índice ni para las herramientas que leen el bundle. Para los informes generados y las entradas de benchmarks era lo que queríamos.
- **Los patrones abarcan de más.** Un patrón como `reports/*/generated/*.md` también eximirá una página escrita a mano que alguien ponga en esa carpeta. Conviene que los patrones se limiten a carpetas en las que solo escribe una herramienta.
- **Un archivo más que revisar.** Cada entrada nueva necesita un motivo con el que quien revisa pueda discrepar.

Si el bundle no tiene archivos de estos tipos, la tabla no hace falta. Quien esté dispuesto a convivir con las advertencias del validador puede prescindir de ella, pero entonces pierde la advertencia que avisa de que se olvidó una página. Los archivos que una herramienta lee en su propio formato y que no necesitan estar dentro de un bundle conviene dejarlos fuera; véase [Decidir qué queda fuera del bundle](decide-what-stays-outside.md).

## Cómo lo sabemos

`experienced`. Los cuatro tipos surgieron durante la migración, en un repositorio de unos 3000 archivos Markdown repartidos en varios bundles. La cifra de unas 340 advertencias del validador sale de una ejecución del validador oficial. No contamos cuántas veces se ha activado el aviso de entradas obsoletas.
