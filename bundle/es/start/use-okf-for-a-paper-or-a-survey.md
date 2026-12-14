---
type: Practice
title: "Una sección de refutación por afirmación detectó 8 carencias en el bundle de un artículo, y con ella un modelo juzgó refutadores 72 de 72 resultados refutadores; sin ella, 35 de 72"
description: "OKF no es solo para software. En un bundle que respalda un artículo de investigación, conviene dar a cada afirmación una sección que diga qué la refutaría y vincular cada afirmación a una medición. La comprobación de refutación señaló 8 afirmaciones; la regla de medición no saltó nunca. En 288 juicios sobre 24 afirmaciones, un modelo con la sección coincidió siempre con la clave, y sin ella pasó por alto 37 de 72 resultados refutadores."
tags: [start, research, claims]
x-okfbp-nav-title: "Un bundle para un artículo"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/use-okf-for-a-paper-or-a-survey.md
x-okfbp-source-sha256: "26e344538eac89ef43528df886971b1c289f8403bae0445ba5a079d44cc2a48e"
---

# Una sección de refutación por afirmación detectó 8 carencias en el bundle de un artículo, y con ella un modelo juzgó refutadores 72 de 72 resultados refutadores; sin ella, 35 de 72

Un artículo o un estudio bibliográfico es un conjunto de afirmaciones y la evidencia de cada una. No tiene código que trazar, así que casi nada de lo que comprueba un bundle de software se aplica. Conviene mantener cuatro tipos de documento, dar a cada afirmación una sección que diga qué la mostraría falsa y vincular una medición a cada afirmación.

Nivel de evidencia: `measured` para el título, a partir de una reproducción del historial de un bundle y de una prueba de juicio con un modelo de lenguaje sobre 24 afirmaciones de dos fuentes. Vincular una medición a cada afirmación es nuestra práctica, y no hemos contado qué evita. «Cómo lo sabemos» separa una cosa de la otra.

## Qué ocurrió

Guardamos en un bundle el material de un artículo sobre nuestra propia herramienta de trazabilidad. Contiene cinco preguntas de investigación, doce afirmaciones, catorce mediciones, cuatro comprobaciones de aceptación del lector y once decisiones. Nuestra herramienta trae un preajuste para este caso. Tiene cuatro tipos de documento y nada sobre código: una pregunta que plantea la investigación, una afirmación, una medición que afecta a una afirmación y una comprobación de aceptación para el lector.

El preajuste tiene tres reglas sobre afirmaciones y mediciones. Dos son errores: una afirmación a la que no apunta ninguna medición y una medición que no verifica nada. La tercera es una advertencia: una afirmación sin una sección titulada «Conditions that refute this». La plantilla de afirmación del preajuste tiene esa sección y otra de objeciones y límites.

No empezamos con el preajuste. Durante la primera parte de un día, el bundle usó nuestra configuración general, y escribimos a mano la sección de refutación en cada afirmación. Ese mismo día pasamos el bundle al preajuste. Una afirmación para la que no se puede enunciar una refutación todavía no es una afirmación.

Ahora las doce afirmaciones tienen esa sección, y las doce tienen al menos una medición que apunta a ellas. Dos ejemplos de lo que dicen las secciones, parafraseados:

- Para una afirmación de que un detector encuentra problemas reales: «La precisión no es mejor que la de un detector que solo compara sumas de comprobación».
- Para una afirmación de que una clasificación cubre todos los fallos: «Se encuentra un fallo que no encaja en ninguna de las categorías».

## Qué regla detectó algo

Pasamos cada versión guardada del bundle, 37 en total, por las comprobaciones actuales. En las tres primeras versiones, la regla de refutación señaló ocho afirmaciones que no tenían sección de refutación. Después de escribir las secciones, no señaló ninguna.

La regla de la afirmación sin medición no saltó nunca, en ninguna versión: cada afirmación tuvo una medición vinculada desde el principio. La regla de la medición que no verifica nada señaló la misma medición en 28 versiones. Esa medición registra una decisión, no una afirmación. La primera versión de esta página decía que el bundle solo necesita una regla estricta. La reproducción no lo respalda: la regla estricta nunca tuvo que detener nada, y las carencias que se encontraron vinieron de la advertencia de refutación.

## Lo que cambia la sección de refutación

Probamos si la sección cambia cómo juzga un lector un resultado. Escribimos 24 resultados inventados, dos para cada una de las doce afirmaciones: uno que debería refutar la afirmación y otro que no. Escribimos la clave de respuestas antes de las ejecuciones. Un modelo de lenguaje juzgó cada resultado frente a cada afirmación, en dos condiciones. En la condición A, veía la afirmación con su sección de refutación. En la condición B, la veía sin esa sección. Cada condición se ejecutó tres veces sobre cada una de las dos mitades de los resultados, así que hubo 72 juicios por condición.

| Condición | Coinciden con la clave | Resultados refutadores juzgados como refutadores | Resto de resultados juzgados como no refutadores | Elementos con la misma respuesta en las 3 ejecuciones |
|---|---|---|---|---|
| A: con la sección | 72 de 72 | 36 de 36 | 36 de 36 | 24 de 24 |
| B: sin ella | 59 de 72 | 23 de 36 | 36 de 36 | 23 de 24 |

Sin la sección, el modelo pasó por alto resultados refutadores de cinco afirmaciones, cuatro de ellas en las tres ejecuciones. Con la sección, no pasó por alto ninguno. La sección no cambió la consistencia de las respuestas.

Esas doce afirmaciones salían todas de un solo bundle, así que repetimos la prueba con un segundo conjunto. Tomamos 12 afirmaciones de los planes de medición en los que se basa esta guía, cada una con el umbral que su plan anotó antes de medir como sección de refutación. Escribimos dos resultados por afirmación antes de las ejecuciones y marcamos cada uno como cercano al umbral o claramente alejado de él. La mayoría de los resultados refutadores eran cercanos: el resultado se movía en la dirección que decía la afirmación, pero sin llegar al umbral.

| Condición | Coinciden con la clave | Resultados refutadores juzgados como refutadores | Resto de resultados juzgados como no refutadores | Elementos con la misma respuesta en las 3 ejecuciones |
|---|---|---|---|---|
| A: con la sección | 72 de 72 | 36 de 36 | 36 de 36 | 24 de 24 |
| B: sin ella | 48 de 72 | 12 de 36 | 36 de 36 | 24 de 24 |

Todo lo que el modelo pasó por alto fueron resultados refutadores cercanos al umbral. Sin la sección, el modelo vio una mejora y mantuvo la afirmación en 8 de 10 de esos resultados, en las tres ejecuciones. Los resultados que iban claramente en contra de una afirmación se juzgaron refutadores con la sección o sin ella. Sumando los dos conjuntos, el modelo con la sección coincidió con la clave en 144 de 144 juicios. Sin ella, juzgó refutadores 35 de 72 resultados refutadores.

## Objetivos que no se pueden refutar

Una de las primeras afirmaciones decía, en esencia, que la herramienta permite «explicar con exactitud» lo que ocurre. Nada puede refutar eso. La sustituimos por tres afirmaciones, cada una con un número asociado:

1. Con qué frecuencia un candidato que propone la herramienta es el correcto (una tasa de aciertos).
2. Quién hace la confirmación, como desglose de cuántas confirmaciones vienen de personas y cuántas de herramientas.
3. Lo bien que el detector encuentra problemas: recuperación y precisión, medidas a la vez.

Una afirmación de que el sistema terminado es «completo» siguió el mismo camino, hacia tres: la clasificación es cerrada (no se encuentra ningún fallo fuera de ella), ninguna parte se puede quitar sin pérdida y el diseño está en un punto equilibrado. Cada una tiene su propia refutación.

```markdown
## Conditions that refute this

- Precision on the sample is within 5 points of a checksum-only detector.
- A fault found in the wild fits none of the six categories.
```

(Los umbrales de este ejemplo son inventados.)

## Qué cuesta y cuándo no conviene hacerlo

- **Escribir la refutación es lo difícil.** Obliga a elegir el número antes de ver los datos. Ese es el costo y también el beneficio.
- **Aún sin revisión.** Las doce afirmaciones siguen siendo borradores, y ninguna persona las ha revisado. No podemos decir si a los lectores humanos les resultan útiles las secciones.
- **Un preajuste no hace que un bundle cumpla ninguna norma.** Algunos preajustes nombran un campo regulado. No certifican la conformidad con una norma. Si hace falta, los tipos de documento, la independencia de los revisores y la cualificación de las herramientas siguen siendo trabajo propio, fuera del checker.
- **No sirve para una nota breve.** Si las afirmaciones caben en una página y nadie las va a comprobar, basta un archivo Markdown sin más. Véase [Cuándo no usar OKF](when-not-to-use-okf.md).

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título. Las 8 afirmaciones salen de reproducir las 37 versiones guardadas del bundle con las comprobaciones actuales. Los 72 de 72 y los 35 de 72 salen de una prueba de juicio: 24 afirmaciones de dos fuentes, dos resultados inventados por afirmación escritos antes de las ejecuciones junto con una clave de respuestas, tres ejecuciones por condición y 288 juicios en total. El sujeto fue un modelo de lenguaje, no una persona. En el segundo conjunto escribimos nosotros los resultados y pusimos la mayoría de los refutadores cerca del umbral, así que el tamaño de la diferencia depende de esa mezcla. Lo que muestra la prueba es más acotado: sin el umbral, un lector juzga un resultado cercano según un umbral propio.

También se midieron los recuentos leídos del bundle (cinco, doce, catorce, cuatro y once; doce de doce afirmaciones con sección de refutación y con una medición) y las otras dos reglas de la reproducción. La regla de la afirmación sin medición no saltó nunca, y la regla de la medición que no verifica nada señaló una medición en 28 versiones.

Lo que no medimos: si cada afirmación necesita una medición vinculada. Esa regla no saltó nunca, y ningún otro bundle que mantenemos la tiene, así que no podemos mostrar qué evita; la mantenemos como práctica. No comparamos el bundle con un artículo escrito sin bundle, y ninguna persona ha revisado las afirmaciones, así que no sabemos si las secciones mejoran las afirmaciones para lectores humanos.
