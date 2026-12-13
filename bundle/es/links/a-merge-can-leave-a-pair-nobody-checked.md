---
type: Pitfall
title: Una fusión puede dejar un par de registros que nadie comprobó juntos
description: "Una rama relee una página ascendente y lo registra, otra edita el cuerpo de la descendente, y la fusión conserva ambos registros aunque nadie leyó el cuerpo nuevo frente a la ascendente. En 20 fusiones de prueba en las que sobrevivieron ambos registros, un checker que lee cada registro por separado calló todas las veces. Con un hash del par, ninguna de las 20 pasó en silencio."
tags: [links, staleness, merging, fingerprints]
x-okfbp-nav-title: "Una fusión puede dejar un par sin leer"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/a-merge-can-leave-a-pair-nobody-checked.md
x-okfbp-source-sha256: "68516a5bf3743d4025fea79f63513f8a2137b95f38754858ceb60eac8cd70b9d"
---

# Una fusión puede dejar un par de registros que nadie comprobó juntos

Si un enlace registra qué versión de la página ascendente se leyó por última vez y la página registra su propia huella digital, la fusión de dos ramas puede conservar un registro de cada una. Cada registro es correcto en su propia rama. Juntos describen un estado que nadie ha revisado. Un checker que compara cada registro con su propio lado se mantiene en silencio.

Esta página es `measured`. Vimos el hueco primero por cómo están construidos los registros y lo cerramos antes de que nos costara algo. Más tarde reprodujimos la fusión 40 veces en bundles de prueba pequeños, con la corrección y sin ella. Nunca lo hemos visto ocurrir en una fusión real.

## Qué ocurre

Nuestra herramienta de trazabilidad registra un enlace de una página descendente a una página ascendente. El enlace guarda `seen`, la huella digital de la ascendente en el momento en que alguien la releyó. La página descendente tiene su propia huella digital del cuerpo, que actualiza quien edita el cuerpo. Son dos registros distintos, escritos por dos actos distintos.

Cabe considerar dos ramas que parten del mismo estado:

- La rama A relee la página ascendente, que había cambiado, y registra el nuevo `seen` en el enlace. No toca el cuerpo de la descendente.
- La rama B edita el cuerpo de la descendente y actualiza la huella digital del cuerpo. No toca `seen`.

Al fusionarlas, si sobreviven los dos cambios, el enlace muestra la ascendente nueva y el cuerpo muestra el cuerpo nuevo. Ambos parecen al día, y el checker no dice nada. Nadie ha leído el cuerpo editado frente a la ascendente nueva.

Que sobrevivan los dos cambios depende de dónde estén las líneas:

- **El enlace releído no está junto a la huella digital del cuerpo.** Git fusiona las dos ramas sin conflicto. En nuestros bundles de prueba ocurrió así todas las veces que la página tenía un segundo enlace después del releído.
- **El enlace releído es la línea justo encima de la huella digital del cuerpo.** Git informa de un conflicto en el frontmatter. Si quien lo resuelve conserva los dos cambios, que es lo natural, el par queda sin comprobar. Si toma las líneas de un solo lado, el checker informa de otra cosa: o bien la ascendente cambió desde la última relectura, o bien el cuerpo cambió sin una huella digital nueva.

El historial de la propia herramienta describe este caso. Antes de la corrección, una fusión así pasaba en cualquier orden.

## Qué hicimos

Añadimos un `seal` al enlace. Es un hash del par: el cuerpo tal como estaba cuando se confirmó el enlace por última vez, y `seen`. El checker lo recalcula a partir del cuerpo actual y del `seen` actual. Si no coincide, el checker informa de que el enlace se registró para un cuerpo distinto.

```yaml
x-acme-links:
  - rel: derives
    to: REQ-12
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
    x-acme-seal: "sha256:90b3e7a1c6d24f58"   # hash of (body fingerprint, seen)
```

En el flujo normal no aparece nada nuevo. Confirmar un enlace escribe el `seal`. Crearlo no: en nuestra prueba, los enlaces creados con los dos comandos que los crean llevaban solo `seen`, así que un enlace nuevo queda sin `seal` hasta su primera confirmación. Cuando se edita un cuerpo y luego se sella, el sello mueve el `seal` al cuerpo nuevo, de modo que las ediciones ordinarias no añaden advertencias. Solo una fusión que combina una relectura de una rama con una edición del cuerpo de otra deja el par desajustado. Como el sello reescribe el `seal` en la propia línea del enlace, un enlace con `seal` convierte además la fusión limpia de arriba en un conflicto de Git.

Cuando el checker informa de una discrepancia, conviene leer el cuerpo actual frente a la ascendente actual y después confirmar de nuevo. No se debe confirmar sin leer.

No hicimos obligatorio el `seal`. Un enlace sin `seal` se comprueba como antes, solo con `seen`, y sigue expuesto a este hueco. Tampoco volvimos atrás para añadir `seal` a los enlaces antiguos. El comando de actualización de la herramienta solo avisa de ellos.

## Qué cuesta y cuándo no conviene hacerlo

- **Un campo más en cada enlace.** Lo escribe la herramienta y nadie lo teclea.
- **Algunas relecturas adicionales.** Tras una fusión que mezcla los dos tipos de cambio, se pedirá leer una vez más. Ese es el propósito.
- **No hace falta si los enlaces y los cuerpos cambian en un solo paso.** Si no hay ramas paralelas sobre las mismas páginas, los dos registros no pueden separarse.
- **Solo protege los enlaces con `seal`.** Los enlaces antiguos siguen igual de expuestos, y también un enlace nuevo hasta su primera confirmación.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en bundles de prueba. Construimos el `seal` antes de encontrarnos con el problema; el diseño procede de leer cómo se escriben los registros. Las pruebas de la propia herramienta son cuatro, y una de ellas reproduce el caso de la fusión.

Más tarde medimos el propio hueco. Construimos un bundle de dos páginas en un repositorio de Git desechable: una página ascendente que había cambiado y una página descendente con un enlace a ella. La rama A confirmó el enlace. La rama B hizo una de cinco clases de edición del cuerpo y selló la página. Fusionamos en los dos órdenes, con el `seal` de la herramienta y quitando todos los `seal`, y ejecutamos el checker sobre el resultado. Cada caso se ejecutó una vez; la herramienta es determinista.

| Disposición | Sin `seal` | Con `seal` |
|---|---|---|
| Enlace releído no contiguo a la huella digital (10 fusiones cada uno) | Git fusionó sin conflicto 10 de 10 veces; el checker calló 10 de 10 | Git informó de un conflicto 10 de 10 veces; el checker señaló las 30 resoluciones que probamos |
| Enlace releído contiguo a la huella digital, conflicto resuelto conservando los dos cambios (10 fusiones cada uno) | Silencio 10 de 10 | Señalado 10 de 10, como «confirmado frente a otro texto» |
| Igual, conflicto resuelto tomando un solo lado (20 resoluciones cada uno) | Señalado 20 de 20, por otro motivo | Señalado 20 de 20 |
| Sin fusión: confirmar y después editar y sellar en una sola rama (5 cada uno) | Ningún hallazgo, 5 de 5 | Ningún hallazgo, 5 de 5 |

Antes de ejecutar anotamos los umbrales: tres hallazgos de diez sin el `seal`, dos fallos de diez con él o cualquier hallazgo en el flujo sin fusión habrían contado en contra de la afirmación. No se alcanzó ninguno.

Los enlaces con `seal` son ahora habituales: unas 370 páginas de los documentos de la propia herramienta y unas 400 de nuestros otros bundles llevan uno. No hemos visto el hueco en el trabajo real. Nuestro historial tiene menos de diez commits de fusión, y ninguno tocó estos documentos por los dos lados; la mayor parte de nuestro trabajo entra por rebase, que no deja ninguna fusión que contar. Por eso no podemos decir con qué frecuencia se habría abierto el hueco ni cuántas discrepancias ha detectado el `seal`. Tampoco está medido cómo resuelve la gente el conflicto; probamos todas las resoluciones.

Para ver en qué se diferencian un enlace y una dependencia, véase [Los enlaces no son dependencias](links-are-not-dependencies.md).
