---
type: Pitfall
title: "La mayoría de las herramientas de OKF van por detrás de la versión actual de la especificación"
description: "Cuando examinamos unas 40 herramientas de OKF unos diez días después de que la v0.3 perdiera la etiqueta de borrador, la mayoría de los validadores, servidores y bibliotecas seguían apuntando a la v0.2. Antes de apuntar una herramienta a un bundle, conviene comprobar qué versión lee y escribe."
tags: [versions, tools, ecosystem]
x-okfbp-nav-title: "Herramientas que van por detrás"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/tools-lag-the-spec.md
x-okfbp-source-sha256: "dcd95e479f394d3ccb71c94ccc64de419c87b71a334a648c0b66ec5159a4936d"
---

# La mayoría de las herramientas de OKF van por detrás de la versión actual de la especificación

Una herramienta que dice admitir OKF puede admitir en realidad una versión anterior. Poco después de la v0.3, la mayoría de las herramientas que encontramos seguían escritas para la v0.2. Antes de ejecutar una herramienta sobre un bundle, conviene averiguar a qué versión apunta.

## Qué ocurrió

Unos diez días después de que la v0.3 perdiera la etiqueta de borrador, en noviembre de 2026, examinamos unas 40 herramientas de OKF, agrupadas por función: validadores, generadores y conversores, visores, servidores que exponen bundles a los agentes y bibliotecas.

- Solo unas pocas decían admitir la v0.3: las agent skills del propio repositorio de la especificación, su validador y un compilador.
- La mayoría de los validadores, servidores y bibliotecas seguían apuntando a la v0.2. De las 37 herramientas de nuestro registro del examen, 25 indicaban una versión: 21 decían v0.2 (84 %), 2 decían v0.1 y 2 decían v0.3. Entre los validadores que indicaban una versión, 7 de 8 decían v0.2.
- Al menos una herramienta seguía escribiendo `okf_version: "0.2"` en los bundles que producía.
- Un catálogo de herramientas de OKF de terceros decía que no había una agent skill oficial. El repositorio de la especificación tenía dos. Los catálogos también van por detrás.

Nada de esto es un fallo de ningún proyecto concreto. La especificación cambió dos veces antes de la 1.0, con cambios importantes en cada una (véase [Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](four-breaking-changes-in-two-upgrades.md)), y las herramientas la siguen a su propio ritmo.

## Por qué importa la versión

Una herramienta escrita para la v0.2 puede interpretar mal un bundle de la v0.3 sin informar de ningún error:

- **Campos de ruta.** En la v0.3, una ruta sin `/` inicial se resuelve desde el directorio del archivo que la contiene (OKF v0.3 §13.1). Una herramienta de la v0.2 puede resolverla desde la raíz del bundle, e informar de un enlace roto o seguirlo hasta la página equivocada.
- **Niveles de confianza.** En la v0.3, solo cuentan las verificaciones iguales o posteriores a `generated.at` (OKF v0.3 §5.3). Una herramienta de la v0.2 puede seguir mostrando una página como revisada por una persona después de reescribirla.
- **Claves nuevas.** `superseded_by` y los `title`, `description` y `license` de la raíz del bundle son nuevos en la v0.3 (OKF v0.3 §13.3). Un consumidor no debe rechazar claves desconocidas (OKF v0.3 §4.1), pero una herramienta más antigua no hará nada con ellas.

## Qué comprobar antes de usar una herramienta

1. **La versión que dice admitir.** Mirar el README, el registro de cambios y los datos de prueba. Comparar la fecha de su última versión con la fecha de la versión de la especificación que se usa.
2. **Qué escribe.** Si la herramienta produce o reescribe archivos, ver qué `okf_version` emite y si conserva las claves que no conoce. Un productor que modifica un archivo existente debe conservar las claves desconocidas (OKF v0.3 §4.1).
3. **Cómo se comporta ante los cambios importantes.** Ejecutarla sobre un bundle pequeño que contenga un campo de ruta sin `/` inicial y una página cuya hora de `verified` sea anterior a su `generated.at`, y mirar qué informa. Ese caso de prueba no lo hemos construido; se deduce de los dos cambios importantes de la v0.3.
4. **Qué puede tocar.** Leer qué necesita para ejecutarse: acceso a la red, acceso de escritura, dependencias.
5. **Afirmaciones de los catálogos.** Confirmarlas en el repositorio de la propia herramienta.

```text
tool:            <name>
claims version:  0.2          (README; last release before v0.3)
writes:          okf_version "0.2"; drops unknown keys: not checked
relative paths:  not checked
decision:        not now; recheck when it claims 0.3
```

## Qué hicimos

Adoptamos una herramienta: el validador del repositorio de la especificación. Antes de ejecutarlo, leímos todo su código fuente. Su única dependencia es un analizador de YAML; solo lee archivos, sin acceder a la red ni escribir en disco. Lo usamos como punto de partida, junto con nuestro propio checker (véase [Pasar el validador oficial es el punto de partida](../checks/the-official-validator-is-a-floor.md)).

Por ahora no adoptamos ninguna otra herramienta. Cuando necesitemos una, sobre todo si es una herramienta de búsqueda o un servidor, comprobaremos en ese momento su compatibilidad con la v0.3.

## Qué cuesta y cuándo importa menos

Comprobar cada herramienta lleva tiempo, y puede que hayamos descartado algunas que habrían funcionado. Si el bundle usa solo `type`, `title` y `description`, sin campos de ruta ni verificaciones, una herramienta de la v0.2 puede leerlo correctamente. Conviene probarla con el propio bundle en lugar de suponerlo.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un sentido estrecho. Examinamos unas 40 herramientas una sola vez, unos diez días después de que la v0.3 perdiera la etiqueta de borrador: leímos su documentación y, en el caso de la que adoptamos, todo su código fuente. Las cifras de arriba salen de la columna de versión de ese registro del examen: la versión que decía la propia documentación de cada herramienta, o un catálogo, en ese momento. No ejecutamos cada herramienta sobre un bundle de la v0.3, así que una herramienta que dice admitir la v0.2 puede manejar aun así algunos bundles de la v0.3, y una que dice admitir la v0.3 puede no manejarlos todos. Las herramientas cambian rápido; el estado actual de cada una puede ser distinto.
