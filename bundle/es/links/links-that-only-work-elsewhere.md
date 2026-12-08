---
type: Pitfall
title: Los enlaces que solo funcionan dentro de otro sistema apuntan fuera del bundle
description: Un enlace escrito para una wiki o un gestor de incidencias, como /issues/42, se resuelve en OKF desde la raíz del bundle y apunta a un archivo que no existe. Conviene escribir esas referencias como texto simple o como URL completa con esquema.
tags: [links, paths, migration]
x-okfbp-nav-title: "Enlaces que solo funcionan fuera"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/links-that-only-work-elsewhere.md
x-okfbp-source-sha256: "4177def53849362fc2314a3694e731d332ea5d7152037bc72fe958bb5972304a"
---

# Los enlaces que solo funcionan dentro de otro sistema apuntan fuera del bundle

Un enlace que funciona porque lo resuelve una aplicación web, como `/issues/42` dentro de un gestor de incidencias, significa otra cosa en un bundle. En OKF, una `/` inicial indica la raíz del bundle, así que el enlace apunta a un archivo que no existe.

## Qué ocurrió

Una de nuestras guías prácticas se refería a una incidencia de nuestro gestor de tareas, con la forma de enlace que entiende la propia wiki del gestor:

```markdown
The retry limit was raised in [#42](/issues/42).
```

Dentro del gestor, `/issues/42` abre la incidencia. En un bundle, [la especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) resuelve desde la raíz del bundle un valor que empieza por `/` (OKF v0.3 §6). No hay ningún `issues/42` en el bundle, así que el validador oficial advirtió de que el destino del enlace no estaba en el bundle.

Fue una única advertencia, en una sola página, entre unos 2000 archivos Markdown repartidos por nuestros bundles. Era fácil pasarla por alto por dos razones:

- El enlace parecía correcto a quien lo escribió, porque la última vez que lo había visto funcionaba en el gestor.
- Un enlace roto no es un error. Los consumidores deben aceptar los enlaces rotos (OKF v0.3 §6.1, §11), así que nada falla. Un agente que sigue el enlace no encuentra nada y continúa.

## Qué hicimos

Sustituimos el enlace por texto simple:

```markdown
The retry limit was raised in issue #42 of the task tracker.
```

El texto simple encaja con un gestor privado: un lector ajeno a él no puede abrir la incidencia de todos modos, y un agente que lee el bundle no tiene sesión en el gestor.

Si el otro sistema tiene una dirección que funciona desde cualquier sitio, la alternativa es una URL completa. Un valor con esquema es una URL absoluta (OKF v0.3 §6), y una herramienta lo trata como externo en lugar de buscar un archivo:

```markdown
The retry limit was raised in [issue 42](https://tracker.example.com/acme/ops/issues/42).
```

Al pasar páginas de una wiki o de un gestor a un bundle, conviene buscar los enlaces que empiezan por `/` y no nombran ningún archivo del bundle. Una búsqueda de `](/` en las páginas movidas lista los candidatos. En nuestros bundles listó cuatro líneas, y solo una era un enlace real; las otras tres eran ejemplos dentro de código en línea, que el validador omite. Por eso conviene tomar la búsqueda como una lista corta que hay que leer, y además ejecutar el validador oficial tras el traslado y leer sus advertencias sobre destinos de enlace, no solo sus errores.

## Qué cuesta y cuándo no conviene hacerlo

Con el texto simple se pierde el clic. Los lectores que pueden abrir el gestor tienen ahora que buscar la incidencia por su número.

Con la URL completa se conserva el clic, pero el bundle pasa a contener un nombre de host. Eso es un problema cuando el bundle se publica y el host es privado.

Si el bundle nunca se lee fuera del sistema que lo muestra, estos enlaces funcionan donde se leen, y la advertencia es ruido. Pero un bundle se define como la unidad de distribución (OKF v0.3 §2), así que conviene prever que se lea en otro lugar.

También existe la trampa inversa. Las páginas con frontmatter que se devuelven a una wiki se rompen allí; véase [El frontmatter rompe las herramientas que leen las páginas como texto plano](../adopt/frontmatter-breaks-exports.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un solo conjunto de bundles. Volvimos a ejecutar el validador oficial de la v0.3 sobre el repositorio tal como estaba antes de la corrección: una advertencia sobre un destino de enlace fuera del bundle, debida a este enlace, en unos 2000 archivos Markdown. Después de la corrección no hubo ninguna. Luego añadimos las tres formas de esta página a una copia de un bundle, de una en una: el enlace `/issues/42` provocó una advertencia, y el texto simple y la URL completa no provocaron ninguna. Una búsqueda de texto de `](/` en los mismos archivos encontró cuatro líneas candidatas, una de ellas real. Son comprobaciones deterministas, ejecutadas una vez cada una. No hemos medido con qué frecuencia ocurre en un bundle migrado desde una wiki grande.
