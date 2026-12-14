---
type: Pitfall
title: En 2 de 15 subidas de versión, el número antiguo se quedó en el texto
description: "En 15 subidas de versión en las que el Markdown nombraba la versión vigente, 13 cambiaron todas esas frases en el mismo commit y 2 dejaron alguna con el número antiguo. Conviene buscar el número antiguo en el texto en el mismo cambio que sube la versión."
tags: [versions, prose, upgrades]
x-okfbp-nav-title: "Versiones escritas en el texto"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/version-mentions-in-prose.md
x-okfbp-source-sha256: "b8e1b3be661cd517b7e95f2fece6451e42ef636fb0bddae48ec5e54edccb4d80"
---

# En 2 de 15 subidas de versión, el número antiguo se quedó en el texto

Al subir una versión cambia una sola clave. Las frases que nombran la versión en otros lugares no cambian con ella. En 15 subidas de versión que contamos, el commit de la subida cambió todas esas frases 13 veces y se dejó alguna 2 veces. Hay que buscarlas en el mismo cambio.

## Qué ocurrió

Pasamos uno de nuestros bundles de OKF v0.2 a v0.3, a mano, en un solo commit. Ese commit cambió el `okf_version` de la raíz del bundle y también dos frases del mismo repositorio que decían que la carpeta era un bundle de OKF v0.2.

Una tercera frase estaba en otro bundle: nuestras notas sobre el mismo proyecto, en una revisión de las licencias y condiciones de las que depende. Decía en texto corriente: «Documents use OKF (Open Knowledge Format v0.2).» El commit de actualización no podía tocarla, porque está en otro repositorio. Había que editarla aparte; si no, quien la leyera se habría quedado con la versión equivocada.

Fue una sola actualización, así que contamos todas las subidas de versión de los historiales que podemos leer. Dos dejaron frases atrás, ambas en versiones publicadas de un mismo proyecto:

- Una versión subió una biblioteca de 0.5.0 a 0.6.0. Una tabla del README seguía diciendo que otros paquetes de software dependen de `^0.5.0`. Se corrigió 1,1 días después.
- Una versión posterior subió el mismo proyecto a 0.10.0. Los ejemplos de uso de dos páginas seguían fijando la etiqueta anterior, `@v0.9.1`, en cinco líneas. El mismo commit había actualizado otras dos líneas del mismo README. Las cinco líneas seguían sin cambiar 2 días después, la última vez que leímos el historial.

## Qué hicimos

En el commit que sube la versión, también cambiamos cada frase que declara cuál es la versión vigente.

Para encontrarlas, conviene buscar en el Markdown la versión antigua antes de hacer el commit:

```text
$ grep -rniE 'OKF[^0-9]{0,40}v?0\.[0-9]+' --include='*.md' .
legal/license-review.md:14: Documents use OKF (Open Knowledge Format v0.2).
index.md:2: okf_version: "0.3"
```

La segunda coincidencia es la propia clave, y es lo esperado. Cada una de las demás coincidencias es una frase que hay que leer y, normalmente, cambiar. Para la versión de una herramienta o de un paquete de software, conviene buscar el propio número antiguo, como `grep -rnF '0.9.1' --include='*.md' .`, y dejar fuera los registros de cambios.

Siempre que se pueda, conviene declarar la versión en un solo lugar y remitir a él. El `index.md` de la raíz del bundle la declara con `okf_version` (OKF v0.3 §8.1). Una frase como «Los documentos usan la versión de OKF declarada en el índice de la raíz del bundle» no queda desactualizada.

## Qué cuesta y cuándo no se aplica

La búsqueda lleva segundos. Leer las coincidencias lleva más. En nuestro recuento, unas 410 líneas nombraban una versión antigua justo antes de una subida, y solo 42 la nombraban como la vigente. La mayoría de las demás eran afirmaciones ciertas sobre el pasado, en registros de decisión, notas de la versión y guías de migración. Así que hay que leer cada coincidencia, no reemplazarlas todas.

El patrón de OKF anterior detecta «OKF v0.2», «OKF 0.2» y «OKF (Open Knowledge Format v0.2)», sin distinguir mayúsculas de minúsculas. No detecta «Open Knowledge Format v0.2» escrito sin la abreviatura; conviene añadir un segundo patrón si las páginas usan solo el nombre completo. Tampoco detectará una versión declarada sin el nombre cerca, como «las reglas 0.2».

Si las páginas nunca declaran la versión en el texto, no hay nada que encontrar. El mismo error puede darse con cualquier número de versión escrito en un texto, como el de una herramienta o el de una API, siempre que el valor de referencia esté en otro sitio.

Para el proceso de actualización en general, véanse [Cambios importantes en dos actualizaciones](four-breaking-changes-in-two-upgrades.md) y [Actualizar según el propio bundle](gate-upgrades-on-your-own-bundle.md).

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Leímos el historial completo de todos los repositorios que podemos leer, 39 historiales distintos. Encontramos unos 400 commits que cambiaban un valor de versión de referencia: la versión del manifiesto de un paquete de software o de un crate, la constante de versión de una herramienta o el `okf_version` de un bundle. Siete repositorios tenían al menos uno.

Antes de cada subida, buscamos cada línea de Markdown que nombraba la versión antigua, dejando fuera los registros de cambios. Después seguimos cada línea hacia delante: cambiada en el commit de la subida, cambiada más tarde o todavía presente hoy. Leímos cada línea y la clasificamos a mano: una afirmación de la versión vigente, un ejemplo, una afirmación sobre el pasado o el número de otro paquete de software.

En 15 subidas había al menos una línea que afirmaba la versión vigente, 42 líneas en total. En 13 de ellas, todas esas líneas cambiaron en el commit de la subida. En 2, no cambiaron 7 líneas; los dos casos se describen arriba. Las 15 subidas proceden de solo tres proyectos, 9 de ellas de uno, así que 2 de 15 debe tomarse como una tasa aproximada. Con otros proyectos y otras costumbres de publicación, las cifras pueden ser distintas.

Dos decisiones afectan al recuento. Una línea de un README que decía `from: "0.2.0"  // replace with the latest release tag` se mantuvo durante tres subidas y 155 días. La contamos como ejemplo, porque indica al lector que la reemplace. Contada como afirmación de la versión vigente, el resultado sería 4 de 15. La frase del otro bundle tras nuestra actualización de OKF no se cuenta, porque está fuera del repositorio en el que se subió la versión.

Lo que sigue siendo experiencia es la propia actualización de OKF, el único cambio de `okf_version` en todos los historiales. El consejo de declarar la versión en un solo lugar es un razonamiento nuestro, no algo que contáramos.

También ejecutamos una vez la búsqueda de OKF de arriba sobre la prosa de todos los bundles que mantenemos, unas 3950 páginas, dejando fuera el frontmatter y los bloques de código. Encontró 30 menciones en 22 páginas, y 26 de ellas nombraban la versión que declara el bundle. De las 4 que nombraban otra versión, 3 eran afirmaciones sobre el pasado que siguen siendo ciertas, y 1 era el número de versión de otra herramienta. Ninguna necesitó una edición.
