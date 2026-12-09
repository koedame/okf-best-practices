---
type: Pitfall
title: Una fusión puede dejar un par de registros que nadie comprobó juntos
description: "Una rama relee una página ascendente y registra que lo hizo. Otra edita el cuerpo de la descendente. Tras la fusión sobreviven ambos registros y el checker calla, aunque nadie leyó el cuerpo nuevo frente a la ascendente. Lo anticipamos y añadimos al registro del enlace un hash del par para detectarlo."
tags: [links, staleness, merging, fingerprints]
x-okfbp-nav-title: "Una fusión puede dejar un par sin leer"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/a-merge-can-leave-a-pair-nobody-checked.md
x-okfbp-source-sha256: "22ca760d6b54f07d4bbe1d8ff7fb7448297941d6ce10f69089bc5f3db797f11e"
---

# Una fusión puede dejar un par de registros que nadie comprobó juntos

Si un enlace registra qué versión de la página ascendente se leyó por última vez y la página registra su propia huella digital, la fusión de dos ramas puede conservar un registro de cada una. Cada registro es correcto en su propia rama. Juntos describen un estado que nadie ha revisado. Un checker que compara cada registro con su propio lado se mantiene en silencio.

## Qué esperábamos

Nuestra herramienta de trazabilidad registra un enlace de una página descendente a una página ascendente. El enlace guarda `seen`, la huella digital de la ascendente en el momento en que alguien la releyó. La página descendente tiene su propia huella digital del cuerpo, que actualiza quien edita el cuerpo. Son dos registros distintos, escritos por dos actos distintos.

Cabe considerar dos ramas que parten del mismo estado:

- La rama A relee la página ascendente, que había cambiado, y registra el nuevo `seen` en el enlace. No toca el cuerpo de la descendente.
- La rama B edita el cuerpo de la descendente y actualiza la huella digital del cuerpo. No toca `seen`.

Al fusionarlas en cualquier orden, el enlace muestra la ascendente nueva y el cuerpo muestra el cuerpo nuevo. Ambos parecen al día, y el checker no dice nada. Nadie ha leído el cuerpo editado frente a la ascendente nueva.

El historial de la propia herramienta describe este caso. Antes de la corrección, una fusión así pasaba en cualquier orden. Nunca vimos que nos afectara en una fusión real. Lo vimos por cómo están construidos los registros, y lo cerramos antes de que nos costara algo.

## Qué hicimos

Añadimos un `seal` al enlace. Es un hash del par: el cuerpo tal como estaba cuando se confirmó el enlace por última vez, y `seen`. El checker lo recalcula a partir del cuerpo actual y del `seen` actual. Si no coincide, el checker informa de que el enlace se registró para un cuerpo distinto.

```yaml
x-acme-links:
  - rel: derives
    to: REQ-12
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
    x-acme-seal: "sha256:90b3e7a1c6d24f58"   # hash of (body fingerprint, seen)
```

En el flujo normal no aparece nada nuevo. Confirmar un enlace, o crearlo, escribe el `seal`. Cuando se edita un cuerpo y luego se sella, el sello mueve el `seal` al cuerpo nuevo, de modo que las ediciones ordinarias no añaden advertencias. Solo una fusión que combina una relectura de una rama con una edición del cuerpo de otra deja el par desajustado.

Cuando el checker informa de una discrepancia, conviene leer el cuerpo actual frente a la ascendente actual y después confirmar de nuevo. No se debe confirmar sin leer.

No hicimos obligatorio el `seal`. Un enlace sin `seal` se comprueba como antes, solo con `seen`, y sigue expuesto a este hueco. Tampoco volvimos atrás para añadir `seal` a los enlaces antiguos. El comando de actualización de la herramienta solo avisa de ellos.

## Qué cuesta y cuándo no conviene hacerlo

- **Un campo más en cada enlace.** Lo escribe la herramienta y nadie lo teclea.
- **Algunas relecturas adicionales.** Tras una fusión que mezcla los dos tipos de cambio, se pedirá leer una vez más. Ese es el propósito.
- **No hace falta si los enlaces y los cuerpos cambian en un solo paso.** Si no hay ramas paralelas sobre las mismas páginas, los dos registros no pueden separarse.
- **Solo protege los enlaces con `seal`.** Los enlaces antiguos siguen igual de expuestos.

## Cómo lo sabemos

Esto es `anticipated`. El diseño procede de leer cómo se escriben los registros. Construimos el `seal` antes de encontrarnos con el problema. Las pruebas añadidas son cuatro, y una de ellas reproduce el caso de la fusión.

Los enlaces con `seal` son ahora habituales: unas 370 páginas de los documentos de la propia herramienta y unas 400 de nuestros otros bundles llevan uno. No encontramos, ni en el historial ni en los registros, una fusión real en la que el `seal` informara de una discrepancia. Por eso no podemos decir con qué frecuencia se habría abierto el hueco ni cuántas discrepancias ha detectado el `seal`.

Para ver en qué se diferencian un enlace y una dependencia, véase [Los enlaces no son dependencias](links-are-not-dependencies.md).
