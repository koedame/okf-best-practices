---
type: Practice
title: "En unas 5000 versiones de páginas, una fecha stale_after de 7 días venció después de que la página se desactualizara en 1 de cada 5 visitas, y la mayoría de las versiones desactualizadas se corrigieron antes"
description: "stale_after de OKF es una fecha fija a partir de la cual hay que volver a comprobar una página. Ninguna de nuestras páginas lleva uno. Al reproducirla sobre el historial de unas 700 páginas, una fecha de 7 días venció unas 600 veces, el 20 % de ellas después de que la página se hubiera desactualizado, y el 78 % de las versiones desactualizadas se corrigió antes. Los avisos sacados del historial acertaron casi igual de pocas veces: el 23 %."
tags: [trust, staleness, lifecycle]
x-okfbp-nav-title: "stale_after o historial"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/stale-after-or-history.md
x-okfbp-source-sha256: "e3cea9ef8c4cce3487f0ca7683cd0ec78c539672a89d37549c546a7b1c47237c"
---

# En unas 5000 versiones de páginas, una fecha stale_after de 7 días venció después de que la página se desactualizara en 1 de cada 5 visitas, y la mayoría de las versiones desactualizadas se corrigieron antes

`stale_after` responde con una fecha a la pregunta «¿cuándo debería alguien volver a mirar esto?». La mayoría de las páginas se desactualizan porque cambió algo de lo que describen, no porque pasara una fecha. Al reproducir una fecha de 7 días sobre el historial de unas 700 páginas, venció después de que la página se hubiera desactualizado solo en 1 de cada 5 visitas. Nosotros detectamos el cambio y dejamos `stale_after` fuera, aunque un aviso sacado del historial no acertó más a menudo.

## Qué dice la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define `stale_after` como un instante absoluto. Una página está desactualizada cuando la hora actual es igual o posterior a él. «Stale means that a person or a process must check the content again. It does not mean that the content is false.» (Desactualizado significa que una persona o un proceso debe volver a comprobar el contenido. No significa que el contenido sea falso.) Un consumidor no debe tratar como actualizado un valor que no puede interpretar (OKF v0.3 §5.5).

El valor es un date-time RFC 3339 con desplazamiento horario, o una fecha completa, que significa la medianoche UTC de ese día (OKF v0.3 §5). Muchos analizadores y agentes leen una fecha completa de otra manera, así que conviene escribir el desplazamiento horario; véase [Un stale_after solo con fecha es un instante distinto para cada lector, así que conviene escribir el desplazamiento horario](date-only-deadlines.md). Como el resto de las claves de procedencia y de ciclo de vida, es opcional (OKF v0.3 §5).

```yaml
---
type: Reference
title: Supported client versions
stale_after: "<the date the support window is reviewed>"
---
```

## Qué ocurrió

Cuando pasamos nuestra documentación a OKF, miramos dónde iría `stale_after`. Una búsqueda en todos nuestros bundles no encontró ninguna página que lo usara, salvo notas de análisis sobre herramientas ajenas y una plantilla de nuestra herramienta de trazabilidad.

Las páginas que se desactualizan en nuestro caso son las que describen otra cosa: las guías prácticas describen scripts y configuración, las páginas de diseño describen la estructura del sistema, los documentos de diseño describen código. Se desactualizan cuando eso cambia. Al principio escribimos que quien elige una fecha al escribir la página no puede saber cuándo ocurrirá. Para nuestras guías prácticas eso era falso: la mayoría se desactualizaron pronto, y una fecha a corto plazo habría caído cerca de ese momento. Lo que una fecha hace mal es otra cosa. Lo más frecuente es que venza cuando la página ya se ha corregido, y la mayoría de las veces que sí vence, no se ha desactualizado nada.

Lo comprobamos con el historial de versiones de unas 100 guías prácticas, divididas en unas 1700 versiones (desde una edición de una página hasta su edición siguiente). En el 75 % de las versiones, un archivo que la página nombra cambió antes de que la página se volviera a editar. El tiempo entre la edición de la página y ese primer cambio tuvo una mediana de unas 1,4 horas; el 92 % llegó en menos de un día, y la espera más larga fue de 187 días. Un `stale_after` fijado 7 días después de cada edición habría caído después del cambio en el 98 % de esas versiones, y en unas 40 versiones habría pedido una revisión antes de que cambiara nada de lo que la página nombra.

Después contamos solo las versiones que de verdad se desactualizaron: la siguiente edición de la página cambió una línea que nombraba un archivo que había cambiado entretanto. Fueron 350 versiones. La página se desactualizó una mediana de unas 6 horas después de escribirse. El 90 % se desactualizó en 3,7 días o menos, y la que más tardó lo hizo en 187 días. Una fecha 7 días después de cada edición habría llegado menos de una semana después de que la página se desactualizara en el 92 % de ellas, y antes en el 8 %. Antes de contar, habíamos dicho que, si una fecha llegaba así de cerca en el 50 % de ellas o más, contaría en contra de nuestra afirmación, así que cambiamos la afirmación.

Pero una fecha se reinicia con cada edición. En el total de unas 1700 versiones, una fecha de 7 días habría vencido 161 veces; en el resto, la página se editó antes. De esas 161, 33 llegaron después de que la página se hubiera desactualizado, 27 llegaron antes de que se desactualizara y 101 llegaron en versiones que, según nuestra prueba, nunca se desactualizaron. De las 350 versiones que se desactualizaron, 290 se corrigieron antes de que venciera una fecha de 7 días.

Ese recuento no tenía ningún umbral fijado de antemano, así que lo repetimos en otros tres grupos de páginas y fijamos los umbrales primero. Los grupos eran las páginas de reglas y guías prácticas por debajo del nivel superior, los documentos de diseño y de requisitos de un bundle de trazabilidad, y los bundles de trazabilidad de otros proyectos. En conjunto tenían unas 700 páginas con dependencias y unas 5000 versiones.

| | Páginas | Versiones | La fecha de 7 días venció | Después de que la página se desactualizara | Versiones desactualizadas corregidas antes de la fecha | Avisos del historial acertados |
|---|---|---|---|---|---|---|
| Páginas de reglas y guías prácticas | unas 150 | unas 1700 | unas 300 | 16 % | 76 % | 26 % |
| Documentos de diseño | unas 300 | unas 2800 | unas 240 | 26 % | 82 % | 24 % |
| Bundles de otros proyectos | unas 200 | unas 700 | unas 70 | 22 % | 55 % | 14 % |

En todos los grupos, menos de la mitad de las visitas de la fecha llegaron después de que la página se hubiera desactualizado, y más de la mitad de las versiones desactualizadas se corrigieron antes de la fecha. Eran dos de nuestros umbrales, y los tres grupos los superaron. El tercer umbral preguntaba si un aviso sacado del historial acierta más a menudo que la fecha. Solo el primer grupo lo superó. En los otros dos, la fecha acertó con la misma frecuencia o más, así que no afirmamos que el historial sea más preciso.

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

Medido (`measured`), para la afirmación del título. Que ninguna página use `stale_after` sale de una búsqueda en todos nuestros bundles, que no lo encontró en el frontmatter de ninguna de unas 4000 páginas. El consejo de dejarlo vacío y detectar el contenido desactualizado a partir del historial es un razonamiento: el historial no necesita que se escriba nada en la página, pero no fue más preciso.

Todas las cifras de «Qué ocurrió» salen del historial de versiones, reproducido una vez por grupo; no se fijó ninguna fecha de verdad. «Se desactualizó» es una medida indirecta: la siguiente edición de la página cambió una línea que nombraba un archivo que había cambiado entretanto. Esa prueba también cuenta una edición que solo añadió una mención del archivo. Las primeras cifras, anteriores a esa prueba, cuentan cualquier cambio en un archivo nombrado, que es lo que busca nuestro detector basado en el historial. En una comprobación por muestreo, alrededor de una advertencia de cada diez señalaba una página que necesitaba una corrección (véase [Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear](../staleness/low-precision-means-no-blocking.md)).

Para el primer grupo, de unas 100 guías prácticas, el umbral del 50 % sobre lo cerca que cae una fecha se fijó antes del recuento y fue en contra de la premisa que escribimos al principio. El recuento de cuántas veces vence una fecha se añadió después. Para los tres grupos posteriores, los tres umbrales se fijaron antes de contar, y un grupo con menos de 30 versiones desactualizadas no se habría juzgado; el más pequeño tenía 44. Como «se desactualizó» exige una dependencia cambiada, un aviso del historial siempre llega antes del contenido desactualizado que predice, así que solo comparamos con qué frecuencia acertaba cada uno, no con cuánta antelación.

Las dependencias se tomaron del texto actual de cada página, y las páginas describen repositorios que cambian muchas veces al día. Una fecha se reinicia con cada edición, así que en estas páginas una fecha de 30 días casi nunca llegó a vencer. Las páginas sobre sistemas más lentos mostrarán intervalos más largos. En otros casos las cifras pueden ser distintas.
