---
type: Practice
title: "Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle"
description: "Una herramienta de documentación de la que dependemos a veces publica varias versiones en un día. Un trabajo automatizado instala una versión nueva solo después de que pasen las pruebas de la propia herramienta y de que su checker no dé errores sobre nuestros documentos; las versiones que cambian cómo se calculan las huellas digitales esperan a una migración."
tags: [versions, tools, automation]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/gate-upgrades-on-your-own-bundle.md
x-okfbp-source-sha256: "bba10c1b2e63dfd4d39211eb956a563d4cd6faad6dceb4172f49f343c6aaa89c"
---

# Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle

Cuando una herramienta que lee y escribe la documentación publica versiones con frecuencia, conviene probar cada versión nueva contra los documentos propios antes de que sustituya a la anterior. Su conjunto de pruebas demuestra que funciona con sus ejemplos. Que funciona con el propio bundle solo lo demuestra el propio bundle.

## Qué ocurrió

Nuestra herramienta de trazabilidad lee y escribe el frontmatter de nuestra documentación y lo comprueba. Cuando montamos la barrera, a veces publicaba varias versiones en un día; un día hubo tres. Después el ritmo aumentó. Cuando contamos más tarde su registro de cambios, había publicado unas 260 versiones en 16 días, con alguna publicación en cada uno de esos días: una mediana de 13 al día y un máximo de 50. Instalar cada versión a mano hacía que siempre fuéramos por detrás. Instalarlas todas automáticamente también tenía su riesgo: en la rama principal de la herramienta había al menos un commit subido con una prueba fallida.

## Qué hicimos

Un trabajo programado busca una versión nueva cada 15 minutos y la instala solo si pasa dos barreras:

```text
every 15 minutes:
    new = latest release of the tool
    if new == installed: stop

    run the tool's own test suite, with no secrets in the environment
        if any test fails: skip this release

    run the new release's checker on every bundle we own
        if it reports any error: skip this release

    if the release changes how fingerprints are computed:
        open a migration task; skip this release until the task is done

    install the release
    log how many tests were skipped
```

Importan dos detalles:

- **Las pruebas omitidas no son una barrera.** Algunas pruebas de la herramienta se omiten cuando falta algo que necesitan, como un navegador para las pruebas de extremo a extremo o un validador externo. En una versión se omitieron seis pruebas. Las omisiones pasan en silencio, así que el trabajo escribe su recuento en el registro, donde un aumento repentino se nota.
- **Un cambio de huellas digitales necesita a una persona o una tarea.** Si una versión calcula las huellas digitales de otra manera, todas las huellas digitales almacenadas parecerían desactualizadas a la vez. Esas versiones esperan hasta que alguien migre los documentos.

### Asegurarse de que el trabajo vea todos los bundles

Esto nos ocurrió de verdad. El trabajo actualizaba los bundles de una parte de nuestro repositorio, pero los bundles guardados en otro sitio no estaban en su lista. Uno de ellos se quedó muchas versiones por detrás antes de que alguien lo notara.

Ahora encontramos los bundles en una sola función, que usan tanto el actualizador como nuestro informe de trazabilidad, de modo que no puedan discrepar sobre qué bundles existen. Cuando sube la versión de la herramienta, el trabajo ejecuta la actualización de la herramienta sobre cada bundle y pone el resultado en el mismo commit.

### La misma barrera para la especificación

La misma idea vale cuando se sube `okf_version` en el índice de la raíz del bundle (OKF v0.3 §8.1): ejecutar un validador de la versión nueva sobre el bundle, y corregir lo que informe en el mismo cambio. Antes de la 1.0, una versión menor puede contener cambios importantes (OKF v0.3 §12), así que subir la versión puede cambiar lo que significan las páginas existentes.

## Qué cuesta y cuándo no conviene hacerlo

El trabajo cuesta tiempo de CI en cada versión. También puede retener una versión que sí se quiere: si una versión nueva añade una comprobación que falla en una página antigua, no hay actualización hasta que se corrija la página o cambie la herramienta. Alguien tiene que leer el registro cuando dejan de llegar versiones.

Si la herramienta publica pocas veces, conviene leer las notas de cada versión y actualizar a mano. Si la herramienta no escribe en los documentos y su checker solo informa, una actualización fallida cuesta poco, y la barrera puede ser más maquinaria de la necesaria.

## Cómo lo sabemos

La barrera tiene nivel `reasoned`: la diseñamos a partir del ritmo de publicación y del commit con una prueba fallida que vimos en el repositorio de la herramienta, y no hemos contado cuántas versiones retuvo. El caso del bundle que el actualizador dejó atrás tiene nivel `experienced`: ocurrió una vez, y la lista única de bundles es nuestra corrección.

Hay dos partes medidas, una vez cada una, a partir de registros. El ritmo de publicación de arriba es un recuento de los encabezados del registro de cambios de la herramienta. Cómo instalaba las versiones el trabajo sale de los commits que hizo: unas 170 instalaciones, todas el mismo día en que se publicó la versión salvo 4, que fueron al día siguiente. La mayoría de las instalaciones avanzaron una versión. Unas 40 avanzaron de dos a ocho versiones de golpe, y unas 90 de esas versiones nunca se instalaron por sí solas. El trabajo no guarda un registro de cada ejecución, así que no podemos saber cuántos de esos saltos se debieron a la barrera y cuántos a que varias versiones se publicaron dentro de un mismo intervalo de 15 minutos.
