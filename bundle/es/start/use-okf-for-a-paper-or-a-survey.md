---
type: Practice
title: Un bundle para un artículo o un estudio vincula una medición a cada afirmación e indica qué refutaría cada una
description: OKF no es solo para software. En un bundle que respalda un artículo de investigación, conviene vincular cada afirmación a una medición y dar a cada afirmación una sección que diga qué la refutaría. En nuestro bundle, las secciones de refutación detectaron las carencias que la regla de medición nunca tuvo que detectar.
tags: [start, research, claims]
x-okfbp-nav-title: "Un bundle para un artículo"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/use-okf-for-a-paper-or-a-survey.md
x-okfbp-source-sha256: "d5a6d526531d7cfae5f73da2e3004bbd65e983b1c2d2f8fbdcc3c3c77e55ffae"
---

# Un bundle para un artículo o un estudio vincula una medición a cada afirmación e indica qué refutaría cada una

Un artículo o un estudio bibliográfico es un conjunto de afirmaciones y la evidencia de cada una. No tiene código que trazar, así que casi nada de lo que comprueba un bundle de software se aplica. Conviene mantener cuatro tipos de documento, vincular una medición a cada afirmación y dar a cada afirmación una sección que diga qué la mostraría falsa.

Nivel de evidencia: `experienced`. Describe un bundle que mantenemos. Una parte se midió, y «Cómo lo sabemos» separa una cosa de la otra.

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
- **No sirve para una nota breve.** Si las afirmaciones caben en una página y nadie las va a comprobar, basta un archivo Markdown sin más. Véase [Puede que OKF no haga falta si la búsqueda ya responde, el conjunto es pequeño o nadie lee el índice](when-not-to-use-okf.md).

## Cómo lo sabemos

Vivido (`experienced`). Construimos y usamos este bundle para un artículo.

Lo que medimos:

- Los recuentos de arriba, leídos del bundle: cinco, doce, catorce, cuatro y once; doce de doce afirmaciones con sección de refutación y con una medición.
- La reproducción de las 37 versiones guardadas con las comprobaciones actuales: cero afirmaciones sin medición, ocho afirmaciones sin sección de refutación en las tres primeras versiones y una medición que no verifica nada.
- La prueba de juicio: 12 ejecuciones y 144 juicios, con la clave de respuestas escrita antes. El sujeto fue un modelo de lenguaje, no una persona, y las doce afirmaciones salían de un solo bundle.

Lo que no medimos: si cada afirmación necesita una medición vinculada. Esa regla no saltó nunca, así que la reproducción no puede mostrar qué evita. No comparamos el bundle con un artículo escrito sin bundle, y no sabemos si las secciones mejoraron las afirmaciones. Por eso la página sigue en `experienced`.
