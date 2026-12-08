---
type: Pitfall
title: Escribir superseded_by relativo a la página, no al repositorio
description: Escribimos superseded_by como rutas desde la raíz del repositorio, así que las herramientas de OKF las resolvían desde el directorio de la propia página y no encontraban el sucesor. Conviene escribir la ruta relativa a la página, o desde la raíz del bundle con una barra inicial.
tags: [links, lifecycle, paths]
x-okfbp-nav-title: "superseded_by relativo a la página"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/superseded-by-needs-bundle-paths.md
x-okfbp-source-sha256: "1cbdbe4c178e7cb79837fa2efb41b66a00c27a44eb9658aaa35ad7112de0a9aa"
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

La especificación tiene un recurso alternativo para los bundles antiguos: si un bundle declara `okf_version` 0.2 o anterior, o no declara versión, un consumidor PUEDE probar ese valor desde la raíz del bundle (OKF v0.3 §6.2). No nos habría salvado. El recurso parte de la raíz del bundle, no de la raíz del repositorio, así que también busca `docs/decisions/docs/decisions/0042-cache-by-route.md`. Lo probamos: con el `okf_version` del bundle cambiado a `"0.2"`, el validador dio la misma advertencia. Resolver las rutas sin barra desde el directorio del archivo es uno de los dos cambios importantes de v0.2 a v0.3 (OKF v0.3 §13.1), pero el error es anterior a ese cambio.

Lo descubrimos al pasar el validador oficial por nuestros 14 bundles: ningún error y 10 advertencias de que el sucesor no existía, todas debidas a este error. El bundle de registros de decisión tenía unos 210 registros y 11 valores de `superseded_by`; 10 de los 11 estaban escritos desde la raíz del repositorio, y el único escrito relativo a la página era el único que una herramienta podía seguir. De los 10, nueve nombraban un archivo que sí existía al leerlo desde la raíz del repositorio, uno de ellos una página de un bundle vecino. El décimo ocultaba un segundo problema: el registro que nombraba nunca había existido con ese nombre de archivo. El sucesor tenía otro nombre, y nadie había notado el puntero roto.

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

Nivel de evidencia: `measured`, en un solo conjunto de bundles. Volvimos a ejecutar el validador oficial de la v0.3 sobre el repositorio tal como estaba antes y después de la corrección: 14 bundles y 0 errores las dos veces, 10 advertencias antes y ninguna después. Después leímos cada valor de `superseded_by` de los registros de decisión y lo resolvimos de las dos maneras, desde la página y desde la raíz del repositorio, lo que dio el reparto descrito arriba (11 valores, 10 escritos desde la raíz, 9 de ellos resolubles desde la raíz, 1 sin resolver de ninguna manera). Para comprobar la corrección y el recurso alternativo, volvimos a poner un valor escrito desde la raíz en una copia del bundle: nuestro checker falló e indicó la ruta relativa que había que escribir, el validador dio una advertencia, y declarar `okf_version` 0.2 no eliminó la advertencia. Son comprobaciones deterministas, ejecutadas una vez cada una. La proporción de valores escritos desde la raíz es la nuestra; un equipo que siempre escribe las rutas desde la página no verá ninguno.
