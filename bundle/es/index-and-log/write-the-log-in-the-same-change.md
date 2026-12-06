---
type: Practice
title: Escribir la línea del registro de cambios en el mismo cambio que altera la estructura
description: Mantener log.md como una línea de prosa por cada cambio de estructura, bajo encabezados de fecha con la más reciente primero, y escribir la línea en el propio cambio. La pusimos al final de la lista de verificación del cambio, y una comprobación rechaza el frontmatter y los encabezados fuera de orden.
tags: [log, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/write-the-log-in-the-same-change.md
x-okfbp-source-sha256: "1f82d3108e50a9e593f45da8187a88798f5a581561e805bcfaf8314b7b74c398"
---

# Escribir la línea del registro de cambios en el mismo cambio que altera la estructura

Un `log.md` indica a quien lee qué cambió en un bundle y cuándo, sin tener que leer el historial del control de versiones. Escribimos una línea por cada cambio de estructura, en el mismo cambio que lo produce. Es una regla que fijamos y seguimos sin haber medido su efecto.

## Qué dice la especificación

`log.md` es un nombre reservado, como `index.md`: los productores NO DEBEN usarlo para un concepto, y los consumidores NO DEBEN tratarlo como tal (OKF v0.3 §3.1). Puede estar en cualquier nivel de un bundle. DEBE usar encabezados de fecha con la forma `## YYYY-MM-DD`, con la fecha más reciente arriba. Las entradas son prosa; empezar cada una con una palabra en negrita como `**Update**` es una convención. Un `log.md` no tiene frontmatter (OKF v0.3 §9).

## Qué hicimos

Llevamos un registro de cambios para el bundle de páginas de diseño, las que describen cómo está montado nuestro sistema. Cada entrada es una línea que empieza con `**Update**`, `**Fix**` o `**Remove**` y dice qué cambió y qué páginas afectó. El registro de cambios llegó a unas 270 entradas.

```markdown
## YYYY-MM-DD

* **Update** Moved session storage from the database to the cache; the session page now lists the cache as a dependency.
* **Fix** The backup page gave the wrong retention period; it is 14 days, not 30.

## YYYY-MM-DD

* **Remove** Deleted the legacy export job. Its page stays at the old path with status deprecated and points to its replacement.
```

La última entrada sigue otra regla de la [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md): cuando se elimina o se mueve un concepto, hay que dejar un concepto obsoleto breve en la ruta antigua (OKF v0.3 §5.4). La línea del registro de cambios explica por qué existe ese concepto obsoleto.

La línea del registro de cambios es el último punto de nuestra lista de verificación para los cambios de estructura: actualizar las páginas, renovar sus huellas digitales, añadir una línea al registro de cambios. La línea en sí no se comprueba. Va unida a la renovación de la huella digital, que es obligatoria porque una prueba falla cada vez que una página queda desfasada respecto a los archivos que describe; así, el paso obligatorio le recuerda a quien escribe el que no lo es.

Un checker que escribimos hace cumplir el formato:

```text
design/log.md: log.md cannot have frontmatter (OKF v0.3 §9)
design/log.md: headings must be YYYY-MM-DD dates, newest first (OKF v0.3 §9)
```

Esa comprobación solo mira los encabezados. No detecta las entradas escritas por encima del primer encabezado, que no tienen fecha alguna. Encontramos 17 líneas así; véase [ruido en el registro de cambios](log-noise.md).

## Por qué en el mismo cambio

El razonamiento es sencillo. Quien hace el cambio es la única persona que sabe, en ese momento, qué cambió y por qué. Una línea escrita más tarde se escribe de memoria o a partir de una diferencia (diff), y un diff dice qué cambió, no por qué. Además, al escribirla en el mismo cambio, queda bajo la fecha en que el cambio se integró, y así los encabezados siguen siendo fiables.

## Qué cuesta y cuándo no conviene hacerlo

Una línea por cada cambio de estructura. El costo aumenta cuando muchos cambios son mecánicos. En nuestro registro de cambios, aproximadamente una de cada cinco líneas anotaba una renovación de huella digital sin ningún cambio de contenido; véase [ruido en el registro de cambios](log-noise.md).

Puede que no haga falta un registro de cambios si todos los lectores del bundle tienen también el historial de control de versiones y lo leen. La especificación permite que un bundle se distribuya como archivo tar o zip, o como subdirectorio de un repositorio mayor (OKF v0.3 §3). En esos casos puede que el historial no lo acompañe, y el registro de cambios es lo que le queda al lector.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. Fijamos la regla, construimos la comprobación de formato y escribimos unas 270 entradas con ella. No medimos con qué frecuencia los lectores leen el registro de cambios, ni si las entradas escritas en el mismo cambio son más exactas que las escritas después.
