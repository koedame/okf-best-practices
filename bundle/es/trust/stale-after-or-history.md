---
type: Practice
title: Dejar stale_after vacío salvo que la fecha de revisión sea real, y detectar el contenido desactualizado a partir del historial
description: stale_after de OKF es una fecha fija a partir de la cual hay que volver a comprobar una página. Ninguna de nuestras páginas lleva uno; detectamos el contenido desactualizado a partir del historial de versiones y de las huellas digitales, y usaríamos stale_after solo cuando la revisión de una decisión caiga de verdad en una fecha.
tags: [trust, staleness, lifecycle]
x-okfbp-nav-title: "stale_after o historial"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/stale-after-or-history.md
x-okfbp-source-sha256: "fb7282b851cad3d1a37b26bc0bf0822ce17da2742c090326ba3983c6fdaa435d"
---

# Dejar stale_after vacío salvo que la fecha de revisión sea real, y detectar el contenido desactualizado a partir del historial

`stale_after` responde con una fecha a la pregunta «¿cuándo debería alguien volver a mirar esto?». La mayoría de las páginas se desactualizan porque cambió algo de lo que describen, no porque pasara una fecha. Nosotros detectamos ese cambio y dejamos `stale_after` fuera.

## Qué dice la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define `stale_after` como un instante absoluto. Una página está desactualizada cuando la hora actual es igual o posterior a él. «Stale means that a person or a process must check the content again. It does not mean that the content is false.» (Desactualizado significa que una persona o un proceso debe volver a comprobar el contenido. No significa que el contenido sea falso.) Un consumidor no debe tratar como actualizado un valor que no puede interpretar (OKF v0.3 §5.5).

El valor es un date-time RFC 3339 con desplazamiento horario, o una fecha completa, que significa la medianoche UTC de ese día (OKF v0.3 §5). Como el resto de las claves de procedencia y de ciclo de vida, es opcional (OKF v0.3 §5).

```yaml
---
type: Reference
title: Supported client versions
stale_after: "<the date the support window is reviewed>"
---
```

## Qué ocurrió

Cuando pasamos nuestra documentación a OKF, miramos dónde iría `stale_after`. Una búsqueda en todos nuestros bundles no encontró ninguna página que lo usara, salvo notas de análisis sobre herramientas ajenas y una plantilla de nuestra herramienta de trazabilidad.

Las páginas que se desactualizan en nuestro caso son las que describen otra cosa: las guías prácticas describen scripts y configuración, las páginas de diseño describen la estructura del sistema, los documentos de diseño describen código. Se desactualizan cuando eso cambia, lo cual puede ocurrir al día siguiente de escribir la página o no ocurrir en meses. Quien elige una fecha al escribir la página no puede saber cuál de los dos casos se dará.

Lo comprobamos con el historial de versiones de unas 100 guías prácticas, divididas en unas 1700 versiones (desde una edición de una página hasta su edición siguiente). En el 75 % de las versiones, un archivo que la página nombra cambió antes de que la página se volviera a editar. El tiempo entre la edición de la página y ese primer cambio tuvo una mediana de unas 1,4 horas; el 92 % llegó en menos de un día, y la espera más larga fue de 187 días. Un `stale_after` fijado 7 días después de cada edición habría caído después del cambio en el 98 % de esas versiones, y en unas 40 versiones habría pedido una revisión antes de que cambiara nada de lo que la página nombra.

Al analizar una skill externa para escribir OKF llegamos a lo mismo por el camino contrario: sus reglas para quien escribe dicen que no se rellene un campo que no se conoce. Quien escribe, sea persona o agente, rara vez sabe cuándo se desactualizará una página.

## Qué hicimos

Dejamos `stale_after` fuera y detectamos el propio cambio:

- **Guías prácticas y demás prosa:** un detector de contenido desactualizado lee el historial de versiones. Toma el commit que editó la página por última vez, busca los archivos que la página menciona y la señala cuando uno de ellos cambia después. No se añade nada a la página. Véase [El contenido desactualizado se puede detectar con el historial, sin hashes en el frontmatter](../staleness/staleness-from-history.md).
- **Páginas de diseño:** cada página lista sus archivos de origen en `sources` con un hash, y una prueba falla cuando un hash deja de coincidir. Véase [Poner los campos de confianza solo en las páginas que deben mantenerse al día con una fuente](trust-fields-where-they-pay.md).
- **Documentos de trazabilidad:** nuestra herramienta de trazabilidad guarda las huellas digitales del código y de los documentos de los que depende cada uno, e informa de que hay que volver a comprobar cuando una huella digital deja de coincidir.

Hay un caso en el que sí usaríamos `stale_after`: una decisión de diseño cuyo desencadenante de revisión es realmente una fecha, como la renovación de un contrato o el fin de una ventana de soporte. Nuestra herramienta de trazabilidad ya emite una advertencia cuando una página supera su `stale_after`, así que una decisión así puede llevar la fecha sin ningún mecanismo nuevo.

## Qué cuesta y cuándo no conviene hacerlo

- Sin `stale_after`, un consumidor de OKF genérico ve todas las páginas como actualizadas, porque no conoce nuestro detector basado en el historial: solo nuestras propias herramientas informan de contenido desactualizado.
- La detección basada en el historial necesita las páginas en control de versiones, y necesita que el cuerpo de la página nombre aquello de lo que depende. Las páginas que mencionan un archivo solo por su nombre base, sin directorio, pasan desapercibidas.
- Un `stale_after` adivinado hace daño en ambos sentidos. Si es demasiado temprano, genera advertencias en páginas que están bien. Si es demasiado tardío, dice a los consumidores que una página desactualizada está al día. Si no se puede decir por qué una fecha es la adecuada, conviene dejar la clave fuera.

Si el contenido caduca según un calendario (precios, rotaciones, versiones con fechas de fin anunciadas), `stale_after` encaja bien, y la regla de la especificación de que un valor que no se puede interpretar nunca cuenta como actualizado protege de los errores tipográficos.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. Que ninguna página use `stale_after` sale de una búsqueda en todos nuestros bundles, que no lo encontró en el frontmatter de ninguna de unas 4000 páginas. Las razones son nuestro propio criterio y el texto de la especificación.

Las cifras de tiempo de «Qué ocurrió» se midieron una vez, a partir del historial de versiones, y usan una medida indirecta. «Un archivo que la página nombra cambió» es lo que busca nuestro detector basado en el historial, y la mayoría de esos cambios no hacen que la página sea incorrecta: en una comprobación por muestreo, alrededor de una advertencia de cada diez señalaba una página que necesitaba una corrección (véase [Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear](../staleness/low-precision-means-no-blocking.md)). Por tanto, las cifras muestran lo imprevisibles que son los desencadenantes, no cuándo las páginas pasaron a ser incorrectas de verdad. Las dependencias se tomaron del texto actual de cada página, y las páginas describen un repositorio que cambia muchas veces al día. Las páginas sobre sistemas más lentos mostrarán intervalos más largos.
