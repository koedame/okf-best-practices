---
type: Concept
title: Tres cosas distintas se llaman «confirmado», así que conviene llevar tres registros
description: Un dueño que dice «esto es lo que quería», una persona que juzga que una página está bien escrita y una prueba que pasa y la respalda son tres estados separados. Una página puede tener uno sin los otros, así que cada uno merece su propio campo, y nunca conviene fundirlos en una sola marca de «confirmado».
tags: [trust, review, validation, verification]
x-okfbp-nav-title: "Tres cosas llamadas «confirmado»"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/three-things-called-confirmed.md
x-okfbp-source-sha256: "9bbe4409408a416f7c0cf7c8a2a5a3a86b72ab576d2f46a1ebb7bc05671499c4"
---

# Tres cosas distintas se llaman «confirmado», así que conviene llevar tres registros

Cuando se dice que una página está confirmada, conviene preguntar quién confirmó qué. Detrás de la palabra hay tres afirmaciones distintas, y cada una puede ser cierta mientras las otras dos son falsas. Cada una necesita su propio registro, y ninguna debe hacer las veces de otra.

Esta página describe un diseño que adoptamos en nuestra herramienta de trazabilidad. Medimos con qué frecuencia se separan dos de los estados en nuestros bundles, y qué le hace a un lector una sola marca fusionada (véase «Cómo lo sabemos»).

## Los tres estados

| Estado | Quién lo dice | Qué dice | Qué no dice |
|---|---|---|---|
| Validado | El dueño de la necesidad, o alguien que se lo oyó decir | «Esto es lo que quería.» | Que la página esté bien escrita, ni que algo la pruebe |
| Revisado | Una persona que leyó la página | «Esto está bien escrito: completo, coherente, claro.» | Que el dueño lo quiera, ni que algo lo pruebe |
| Verificado | Una prueba que se ejecutó y pasó | «El comportamiento que describe esta página se cumplió cuando se ejecutó la prueba.» | Que alguien leyera la página, ni que ese sea el comportamiento correcto |

Cada par puede separarse. Un colega puede revisar con cuidado un requisito que describe algo que el dueño nunca pidió. Un dueño puede aprobar un borrador tosco que un revisor devolvería. Una página puede estar bajo un conjunto de pruebas en verde y equivocarse sobre lo que necesita el dueño, porque la prueba comprueba la página tal como está escrita.

## Qué cubre la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define una lista `verified` de eventos `{ by, at }` y calcula el nivel de confianza solo a partir de los eventos vigentes: sin verificar, confirmado por una máquina o revisado por una persona (OKF v0.3 §5.2, §5.3). Eso equivale a la segunda fila de la tabla, más una versión escrita por una máquina. No tiene ningún campo para la aprobación del dueño ni para una prueba que pasa. La especificación califica los niveles de señales orientativas, no de control de acceso (OKF v0.3 §5.3).

Los otros dos estados quedan, por tanto, para añadirlos como claves de extensión.

## Qué hicimos

Nuestra herramienta guarda los tres estados en tres lugares.

- **Revisado** es la lista `verified` de la especificación. Una revisión cuenta para el nivel de confianza y caduca cuando la página cambia de forma significativa.
- **Verificado por una prueba** no se guarda en la página. La herramienta lo deduce del último resultado de los diseños de pruebas que apuntan a la página.
- **Validado** es una clave de extensión, y solo se escribe cuando un dueño lo dijo:

```yaml
x-acme-validated:
  - by: "human:alex"
    for: "SH-0002"          # the owner who said it
    at: "<date-time>"
    seen: "<fingerprint of the text the owner was shown>"
```

El comando que la escribe solo acepta un actor `human:`. Rechaza una página que no nombra a ningún dueño y rechaza a una persona que no es el dueño de esa página. El registro apunta al texto exacto que se mostró. Cuando se reescribe la página, la huella digital deja de coincidir y la validación cuenta como caducada, de modo que se vuelve a preguntar al dueño. La herramienta muestra las páginas validadas, las aún no validadas y las caducadas como recuentos propios, aparte de los recuentos de revisión.

La regla que seguimos al escribir: registrar la validación solo cuando el dueño, o alguien que se lo oyó decir, nombró esa página y lo dijo. La aprobación de un revisor, por cuidadosa que sea, no es una validación.

## Qué cuesta y cuándo no conviene hacerlo

- **Un enlace a un dueño en cada necesidad.** La herramienta solo puede saber qué aprobación cuenta cuando cada página de necesidad enlaza con la persona que la pidió. Es una relación más que escribir y mantener.
- **Otra pregunta que hacer.** La validación exige que el dueño mire el texto. En un equipo pequeño donde el dueño también es el revisor, el segundo registro no aporta nada; conviene quedarse con la revisión y omitir el resto.
- **Tres estados son tres cosas que explicar.** Quien lee «revisado» da por supuesto «querido». Conviene decir en la introducción del bundle qué significa cada campo.

## Cómo lo sabemos

Nivel de evidencia: `measured`, de dos maneras. Las definiciones salen de los niveles de confianza de la especificación y de cómo trata nuestra herramienta a los dueños, las revisiones y los resultados de las pruebas.

**En la práctica, los estados se separan.** Leímos una vez el estado de revisión y el estado de las pruebas de cada necesidad y cada requisito en 19 de nuestros bundles, unas 320 páginas. Un bundle grande guarda su configuración en otro sitio y no se incluyó.

| | Respaldado por una prueba que pasa | No respaldado por ninguna |
|---|---|---|
| Revisado por una persona | 13 | 19 |
| Sin revisar | 29 | 256 |

Hubo 48 páginas con uno de los dos estados sin el otro, frente a 13 con ambos. Están en 6 bundles. Ninguna página llevaba una validación, así que no se pudo contar la aprobación del dueño.

**Una marca fusionada se lee como la aprobación del dueño.** Dimos a un agente LLM 8 páginas de requisito, una por cada combinación de los tres estados, y le preguntamos por cada estado: sí, no o desconocido. Lo ejecutamos 4 veces con los tres registros separados y 4 veces con una sola marca `confirmed: true` o `false`. Con los registros separados, 88 de 96 respuestas coincidieron con los registros. Los 8 fallos salieron de una sola ejecución: 7 dijeron «desconocido» donde el registro decía que no, y 1 afirmó que había una prueba que pasaba donde no había ninguna. Con la marca, el agente respondió «sí, el dueño lo quería» en 31 de 32 páginas, y «desconocido» sobre la revisión y las pruebas en 63 de 64. Dijo que el dueño lo quería incluso en la página cuya marca era `false`, en 3 de 4 ejecuciones. Un lector entendió esa única palabra como el estado que no se veía. Fue un solo modelo con un nivel de esfuerzo bajo, con páginas sintéticas cortas.

En nuestros bundles, 13 páginas de necesidad enlazan con un dueño: 5 en un bundle y 8 en otro. Ninguna lleva una validación. Por eso no tenemos ningún caso en que mantener los estados separados detectara un error en el uso real, y no podemos afirmar que reduzca el trabajo repetido. Contamos los enlaces y los registros de validación con una sola búsqueda en el frontmatter de esos bundles. Las cifras de otros equipos pueden ser distintas.

Véanse también [Un actor team nunca es una revisión humana](team-is-not-human.md), sobre quién puede firmar una revisión, y [Registrar una confirmación humana solo cuando esa persona haya comprobado ese documento](../people/what-human-confirmation-means.md), sobre cuándo se pone el nombre de una persona.
