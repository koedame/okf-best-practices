---
type: Practice
title: "Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle"
description: "Una herramienta de documentación de la que dependemos a veces publica varias versiones en un día. Un trabajo automatizado instala una versión nueva solo después de que pasen las pruebas de la propia herramienta y de que su checker no dé errores sobre nuestros documentos; las versiones que cambian cómo se calculan las huellas digitales esperan a una migración."
tags: [versions, tools, automation]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/gate-upgrades-on-your-own-bundle.md
x-okfbp-source-sha256: "06323836d4fdc5feacb1eaa9d1536b1eb374c723f7f3099c57e988a45ac9373e"
---

# Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle

Cuando una herramienta que lee y escribe la documentación publica con frecuencia, conviene probar cada versión nueva contra los documentos propios antes de que sustituya a la anterior. Su propio conjunto de pruebas dice que funciona con sus ejemplos. Solo el propio bundle dice que funciona con el propio bundle.

## Qué pasó

Nuestra herramienta de trazabilidad lee y escribe el frontmatter de nuestra documentación y lo comprueba. A veces publica varias versiones en un día; un día hubo tres. Copiar cada versión a mano nos dejaba atrasados. Tomar automáticamente cada versión tenía su propio riesgo: la rama principal de la herramienta tenía al menos un commit al que se había hecho push con una prueba fallida.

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

Esto nos pasó de verdad. El trabajo actualizaba los bundles de una parte de nuestro repositorio, pero los bundles guardados en otro sitio no estaban en su lista. Uno de ellos se quedó en una versión con muchas versiones de antigüedad antes de que alguien lo notara.

Ahora encontramos los bundles en una sola función, que usan tanto el actualizador como nuestro informe de trazabilidad, de modo que ambos no puedan discrepar sobre qué existe. Cuando sube la versión de la herramienta, el trabajo ejecuta la actualización de la herramienta sobre cada bundle y pone el resultado en el mismo commit.

### La misma barrera para la especificación

La misma idea vale cuando se sube `okf_version` en el índice de la raíz del bundle (OKF v0.3 §8.1): ejecutar un validador de la versión nueva sobre el bundle, y corregir lo que informe en el mismo cambio. Antes de la 1.0, una versión menor puede contener cambios importantes (OKF v0.3 §12), así que subir la versión puede cambiar lo que significan las páginas existentes.

## Qué cuesta y cuándo no conviene

El trabajo cuesta tiempo de CI en cada versión. También puede retener una versión que se desea: si una versión nueva añade una comprobación que falla en una página antigua, no hay actualización hasta que se corrija la página o cambie la herramienta. Alguien tiene que leer el registro cuando dejan de llegar versiones.

Si la herramienta publica pocas veces, conviene leer las notas de cada versión y actualizar a mano. Si la herramienta no escribe en los documentos y su checker es consultivo, una actualización fallida cuesta poco, y la barrera puede ser más maquinaria de la necesaria.

## Cómo lo sabemos

La barrera es `reasoned`: la diseñamos a partir del ritmo de publicación y del commit con una prueba fallida que vimos en el repositorio de la herramienta, y no hemos contado cuántas versiones retuvo. El bundle que dejó atrás el actualizador es `experienced`: ocurrió una vez, y la lista única de bundles es nuestra corrección.
