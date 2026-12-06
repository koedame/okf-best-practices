---
type: Pitfall
title: Escribir superseded_by relativo a la página, no al repositorio
description: Escribimos superseded_by como rutas desde la raíz del repositorio, así que las herramientas de OKF las resolvían desde el directorio de la propia página y no encontraban el sucesor. Conviene escribir la ruta relativa a la página, o desde la raíz del bundle con una barra inicial.
tags: [links, lifecycle, paths]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/superseded-by-needs-bundle-paths.md
x-okfbp-source-sha256: "fff94dfef0a6a0f6887406a3fd091db7178d2d69b5ca789bfae4f2e1d78079ff"
---

# Escribir superseded_by relativo a la página, no al repositorio

`superseded_by` es una ruta, y la especificación la resuelve como cualquier otra ruta de un bundle. Una ruta escrita desde la raíz del repositorio parece correcta a quien navega por el repositorio, pero para una herramienta de OKF no apunta a ningún sitio.

## Qué ocurrió

Nuestros registros de decisión están en un directorio que es un bundle dentro de un repositorio mayor. Cuando una decisión se sustituía, marcábamos el registro antiguo con `status: deprecated` y apuntábamos `superseded_by` al nuevo. Escribíamos la ruta como la habríamos tecleado desde la raíz del repositorio:

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: docs/decisions/0042-cache-by-route.md   # from the repository root
---
```

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) lista `superseded_by` como campo de ruta (OKF v0.3 §6.2) y resuelve todas las rutas internas del bundle de la misma manera: un valor con esquema es una URL absoluta, un valor que empieza por `/` se resuelve desde la raíz del bundle, y cualquier otro se resuelve desde el directorio del archivo que lo contiene (OKF v0.3 §6). Nuestro valor no tenía barra inicial, así que una herramienta buscaba `docs/decisions/docs/decisions/0042-cache-by-route.md`.

La especificación sí permite recurrir a la raíz del bundle para esos valores, pero solo en bundles que declaran `okf_version` 0.2 o anterior, o que no declaran versión (OKF v0.3 §6.2). El nuestro declaraba `"0.3"`, así que ese recurso no se aplicaba. Resolver estas rutas desde el directorio del archivo es uno de los dos cambios importantes de v0.2 a v0.3 (OKF v0.3 §13.1).

Lo descubrimos al pasar el validador oficial por nuestros bundles: 14 bundles, ningún error y 10 advertencias de que el sucesor no existía. Las 10 se debían a este error. Una de ellas ocultaba un segundo problema: el registro que nombraba nunca había existido con ese nombre de archivo. El sucesor tenía otro nombre, y nadie había notado el puntero roto.

## Qué hicimos

Reescribimos cada valor como ruta relativa a la página:

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: 0042-cache-by-route.md
---
```

`/decisions/0042-cache-by-route.md` (desde la raíz del bundle) también es válido. Los consumidores deben resolver ambas formas (OKF v0.3 §6).

Después hicimos que nuestro propio checker fallara ante esto, con la corrección en el mensaje, en lugar de añadir una nota a la guía de redacción:

```text
decisions/0014-cache-everything.md: superseded_by docs/decisions/0042-cache-by-route.md does not exist.
Write it relative to this page: `0042-cache-by-route.md` (OKF v0.3 §6.2)
```

El checker prueba también el valor desde la raíz del repositorio. Si el archivo existe allí, imprime la ruta relativa que hay que escribir. Si no existe en ningún sitio, dice que se escriba la ruta del sucesor relativa a la página o desde la raíz del bundle. También corregimos el comentario de la plantilla de registros de decisión que había enseñado la forma equivocada.

### Cuando solo se sustituye una parte de una decisión

La especificación da a `superseded_by` una sola ruta y le da significado solo cuando `status` es `deprecated` (OKF v0.3 §5.4). Un registro cuyas decisiones se sustituyen solo en parte sigue vigente. Dejamos su estado como está y decimos en la descripción y en el cuerpo qué partes siguen en pie:

```yaml
description: Responses are cached per route. Decision 1 is replaced by 0058-cache-per-tenant.md; decisions 2 and 3 stand.
```

Un registro que se sustituye por completo recibe `status: deprecated` y `superseded_by`. No lo borramos, de modo que el historial de la decisión sigue siendo legible y las referencias antiguas siguen llegando a algún sitio.

## Qué cuesta y cuándo no conviene hacerlo

La reescritura se limitó a un puñado de líneas. La comprobación cuesta una consulta de ruta por cada página obsoleta.

Si el bundle es el repositorio entero, la raíz del repositorio y la raíz del bundle coinciden, y con una `/` inicial se obtienen rutas desde la raíz que las herramientas de OKF resuelven bien. El error es escribir una ruta desde la raíz sin la barra.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. El recuento sale de una ejecución del validador oficial sobre nuestros 14 bundles, que produjo 10 advertencias, todas de valores de `superseded_by` escritos desde la raíz del repositorio.
