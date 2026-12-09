---
type: Practice
title: Un bundle para un artículo o un estudio solo necesita una regla estricta, una afirmación sin medición, más una condición de refutación por afirmación
description: OKF no es solo para software. En un bundle que respalda un artículo de investigación, la única comprobación que importa es que cada afirmación tenga una medición detrás. Además dimos a cada afirmación una sección que indica qué la refutaría, y convertimos objetivos que nada podía refutar en tres afirmaciones medibles.
tags: [start, research, claims]
x-okfbp-nav-title: "Un bundle para un artículo"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/use-okf-for-a-paper-or-a-survey.md
x-okfbp-source-sha256: "65c70857dd6d4bb7c46f3a0f91a55894e2cfeb978adf2037183e48e2b04256c9"
---

# Un bundle para un artículo o un estudio solo necesita una regla estricta, una afirmación sin medición, más una condición de refutación por afirmación

Un artículo o un estudio bibliográfico es un conjunto de afirmaciones y la evidencia de cada una. No tiene código que trazar, así que casi nada de lo que comprueba un bundle de software se aplica. Conviene mantener cuatro tipos de documento, hacer fallar una afirmación que no tenga una medición detrás y dar a cada afirmación una sección que diga qué la mostraría falsa.

## Qué ocurrió

Guardamos en un bundle el material de un artículo sobre nuestra propia herramienta de trazabilidad. Contiene cinco preguntas de investigación, once afirmaciones, doce mediciones, cuatro comprobaciones de aceptación del lector y ocho decisiones. Nuestra herramienta trae un preajuste para este caso. Tiene cuatro tipos de documento y nada sobre código: una pregunta que plantea la investigación, una afirmación, una medición que afecta a una afirmación y una comprobación de aceptación para el lector. Su única regla estricta hace fallar una afirmación a la que no apunta ninguna medición.

No usamos el preajuste tal como viene. Nuestra configuración partió de la general, fijó la regla como advertencia en lugar de error y escribió una sección propia en cada afirmación: una sección titulada «Conditions that refute this». La plantilla de afirmación del preajuste tiene en su lugar una sección de objeciones y límites. Añadimos la nuestra porque una afirmación para la que no se puede enunciar una refutación todavía no es una afirmación.

Las once afirmaciones tienen esa sección, y las once tienen al menos una medición que apunta a ellas. Dos ejemplos de lo que dicen las secciones, parafraseados:

- Para una afirmación de que un detector encuentra problemas reales: «La precisión no es mejor que la de un detector que solo compara sumas de comprobación».
- Para una afirmación de que una clasificación cubre todos los fallos: «Se encuentra un fallo que no encaja en ninguna de las categorías».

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

## Qué cuesta y cuándo no hacerlo

- **Escribir la refutación es lo difícil.** Obliga a elegir el número antes de ver los datos. Ese es el costo y también el beneficio.
- **Aún sin revisión.** Las once afirmaciones siguen siendo borradores, y ninguna persona las ha revisado. No podemos decir si a los lectores les resultan útiles las secciones.
- **Un preajuste no hace que un bundle cumpla ninguna norma.** Algunos preajustes nombran un campo regulado. No certifican la conformidad con una norma. Si hace falta, los tipos de documento, la independencia de los revisores y la cualificación de las herramientas siguen siendo trabajo propio, fuera del checker.
- **No sirve para una nota breve.** Si las afirmaciones caben en una página y nadie las va a comprobar, basta un archivo Markdown sin más. Véase [Puede que OKF no haga falta si la búsqueda ya responde, el conjunto es pequeño o nadie lee el índice](when-not-to-use-okf.md).

## Cómo lo sabemos

Experimentado (`experienced`). Construimos y usamos este bundle para un artículo, y contamos sus documentos y secciones un día: cinco, once, doce, cuatro y ocho; once de once afirmaciones con sección de refutación; once de once con una medición. No lo comparamos con un artículo escrito sin bundle, y no sabemos si las secciones mejoraron las afirmaciones. La página dice lo que hicimos, no que funcione.
