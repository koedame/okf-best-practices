---
type: Pitfall
title: "Los números de versión escritos en el texto quedan desactualizados al actualizar"
description: "Al pasar un bundle de OKF v0.2 a v0.3, una página seguía diciendo en su texto que los documentos usaban la v0.2. Conviene buscar en el texto las menciones de versión en el mismo cambio que sube okf_version."
tags: [versions, prose, upgrades]
x-okfbp-nav-title: "Versiones escritas en el texto"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/version-mentions-in-prose.md
x-okfbp-source-sha256: "757b0ffb3733d8e5840b7ff4fac8151360b1a68c468aee717eb78c529fcfa2d8"
---

# Los números de versión escritos en el texto quedan desactualizados al actualizar

Al subir `okf_version` cambia una sola clave. Las frases que nombran la versión en otros lugares no cambian con ella, así que hay que buscarlas en el mismo cambio.

## Qué ocurrió

Pasamos uno de nuestros bundles de OKF v0.2 a v0.3. La herramienta que lo mantiene también avanzó muchas versiones menores en el mismo paso. El frontmatter y el `okf_version` de la raíz del bundle los actualizó la migración.

Una página del bundle, una revisión de las licencias y condiciones de las que depende el proyecto, decía en texto corriente: «Documents use OKF (Open Knowledge Format v0.2).» La migración no la tocó en absoluto. Había que editarla aparte; si no, quien la leyera se habría quedado con la versión equivocada.

## Qué hicimos

En el commit que sube la versión, también cambiamos cada página que declara qué versión de OKF usan los documentos.

Para encontrarlas, conviene buscar en el Markdown del bundle la versión escrita en el texto antes de hacer el commit:

```text
$ grep -rniE 'OKF[^0-9]{0,40}v?0\.[0-9]+' --include='*.md' .
legal/license-review.md:14: Documents use OKF (Open Knowledge Format v0.2).
index.md:2: okf_version: "0.3"
```

La segunda coincidencia es la propia clave, y es lo esperado. Cada una de las demás coincidencias es una frase que hay que leer y, normalmente, cambiar.

Siempre que se pueda, conviene declarar la versión en un solo lugar y remitir a él. El `index.md` de la raíz del bundle la declara con `okf_version` (OKF v0.3 §8.1). Una frase como «Los documentos usan la versión de OKF declarada en el índice de la raíz del bundle» no queda desactualizada.

## Qué cuesta y cuándo no se aplica

La búsqueda lleva segundos. El patrón anterior detecta «OKF v0.2», «OKF 0.2» y «OKF (Open Knowledge Format v0.2)», sin distinguir mayúsculas de minúsculas. No detecta «Open Knowledge Format v0.2» escrito sin la abreviatura; conviene añadir un segundo patrón si las páginas usan solo el nombre completo. Tampoco detectará una versión declarada sin el nombre cerca, como «las reglas 0.2».

Si las páginas nunca declaran la versión en el texto, no hay nada que encontrar. El mismo error puede darse con cualquier número de versión escrito en un texto, como el de una herramienta o el de una API, siempre que el valor de referencia esté en otro sitio.

Para el proceso de actualización en general, véanse [Cuatro cambios importantes en dos actualizaciones](four-breaking-changes-in-two-upgrades.md) y [Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle](gate-upgrades-on-your-own-bundle.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Ocurrió una vez, en un bundle, durante una actualización de la v0.2 a la v0.3.

Una parte sí está medida: lo que encuentra la búsqueda. Ejecutamos una vez la búsqueda de arriba sobre la prosa de todos los bundles que mantenemos, unas 3950 páginas, dejando fuera el frontmatter y los bloques de código. Encontró 30 menciones en 22 páginas, y 26 de ellas nombraban la versión que declara el bundle. De las 4 que nombraban otra versión, 3 eran afirmaciones sobre el pasado que siguen siendo ciertas, como qué versión consideró una decisión anterior, y 1 era el número de versión de otra herramienta. Ninguna necesitó una edición. Por tanto, una coincidencia que difiere de `okf_version` es una frase que hay que leer, no una frase que se pueda cambiar automáticamente.
