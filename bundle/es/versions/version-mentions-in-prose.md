---
type: Pitfall
title: "Los números de versión escritos en el texto quedan desactualizados al actualizar"
description: "Al pasar un bundle de OKF v0.2 a v0.3, una página seguía diciendo en su texto que los documentos usaban la v0.2. Conviene buscar en el texto las menciones de versión en el mismo cambio que sube okf_version."
tags: [versions, prose, upgrades]
x-okfbp-nav-title: "Versiones escritas en el texto"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/version-mentions-in-prose.md
x-okfbp-source-sha256: "ff8eea3059b75f55cdbc311883c688c92f5cb9a52c5bfa34b7fbb8a8a4b9fc2e"
---

# Los números de versión escritos en el texto quedan desactualizados al actualizar

Al subir `okf_version` cambia una sola clave. Las frases que nombran la versión en otros lugares no cambian con ella, así que hay que buscarlas en el mismo cambio.

## Qué ocurrió

Pasamos uno de nuestros bundles de OKF v0.2 a v0.3, a mano, en un solo commit. Ese commit cambió el `okf_version` de la raíz del bundle y también dos frases del mismo repositorio que decían que la carpeta era un bundle de OKF v0.2.

Una tercera frase estaba en otro bundle: nuestras notas sobre el mismo proyecto, en una revisión de las licencias y condiciones de las que depende. Decía en texto corriente: «Documents use OKF (Open Knowledge Format v0.2).» El commit de actualización no podía tocarla, porque está en otro repositorio. Había que editarla aparte; si no, quien la leyera se habría quedado con la versión equivocada.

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

Para el proceso de actualización en general, véanse [Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](four-breaking-changes-in-two-upgrades.md) y [Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle](gate-upgrades-on-your-own-bundle.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Ocurrió una vez, en un bundle, durante una actualización de la v0.2 a la v0.3.

También intentamos contarlo. Buscamos en el historial completo de todos los repositorios que podemos leer, unos 40, algún commit que cambiara `okf_version` en un índice. Hay exactamente uno, la actualización de arriba; todos los demás bundles se crearon ya con la v0.3. Justo antes, tres frases decían que el bundle usaba la v0.2. Dos estaban en el repositorio actualizado y se corrigieron a mano en el commit de actualización. Una estaba en otro bundle y se corrigió en un commit aparte. Con una sola actualización no podemos decir con qué frecuencia la prosa se queda atrás, así que el nivel sigue siendo `experienced`.

Una parte sí está medida: lo que encuentra la búsqueda. Ejecutamos una vez la búsqueda de arriba sobre la prosa de todos los bundles que mantenemos, unas 3950 páginas, dejando fuera el frontmatter y los bloques de código. Encontró 30 menciones en 22 páginas, y 26 de ellas nombraban la versión que declara el bundle. De las 4 que nombraban otra versión, 3 eran afirmaciones sobre el pasado que siguen siendo ciertas, como qué versión consideró una decisión anterior, y 1 era el número de versión de otra herramienta. Ninguna necesitó una edición. Por tanto, una coincidencia que difiere de `okf_version` es una frase que hay que leer, no una frase que se pueda cambiar automáticamente.
