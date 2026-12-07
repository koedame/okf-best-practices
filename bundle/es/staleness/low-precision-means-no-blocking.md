---
type: Pitfall
title: "Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear"
description: "Solo 4 de 40 advertencias de contenido desactualizado de la muestra señalaban una página que había quedado incorrecta o incompleta. Dejamos de bloquear commits por ellas y las enviamos a una evaluación semanal que lee como máximo 20 páginas."
tags: [staleness, precision, checks]
x-okfbp-nav-title: "Baja precisión, sin bloqueo"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/low-precision-means-no-blocking.md
x-okfbp-source-sha256: "e6ae4af66bbfc6f5235165ac07f673ef802b665e35726211f2c714e414e715cb"
---

# Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear

Un detector de contenido desactualizado puede encontrar la mayoría de las correcciones reales y aun así equivocarse con la mayoría de las páginas que señala. Cuando medimos el nuestro, aproximadamente una advertencia de cada diez apuntaba a una página que necesitaba corrección. Una comprobación tan débil no puede detener un commit, así que la pasamos a una revisión semanal.

## Qué ocurrió

Nuestro detector señala una página cuando cambia un archivo nombrado en su cuerpo después de la última edición de la página (véase [El contenido desactualizado se puede detectar con el historial, sin hashes en el frontmatter](staleness-from-history.md)). En una reproducción de unos 150 días de historial, encontró la mayoría de las correcciones reales. También generó muchas advertencias:

- Unos 1900 episodios de advertencia. Un episodio empieza cuando cambia una dependencia y termina cuando la página se edita de nuevo.
- Unos 88 por semana, que afectaron al menos una vez a unas 140 de unas 220 páginas. Agrupadas por página y semana, eran 22,6 por semana.
- Tres guías operativas acumularon unos 200, 140 y 90 episodios, porque nombran archivos que cambian a menudo.

Si cada una de esas advertencias hubiera detenido un commit, unas 88 veces por semana alguien habría tenido que leer una página y decidir, y casi siempre habría concluido que no hacía falta cambiar nada.

## Qué hicimos

No bloqueamos commits ni pushes por contenido desactualizado. Una vez por semana, una tarea programada recoge las advertencias abiertas, las agrupa por página (para agruparlas por el cambio ascendente en lugar de por página, véase [Agrupar las solicitudes de nueva revisión por el cambio ascendente que las provocó](group-rechecks-by-the-upstream-change.md)), descarta las páginas ya registradas como revisadas y le hace a un juez, un agente LLM, una pregunta por página: ¿quedó la página incorrecta o incompleta a causa de estos cambios? Un «sí» se convierte en una incidencia para que alguien la corrija. Un «no» va a un libro de contabilidad, de modo que la misma advertencia no vuelva hasta que algo cambie de nuevo (véase [Registrar las páginas que se revisaron y se dejaron sin cambios](record-checked-and-unchanged.md)).

```text
weekly:
    candidates = open warnings, grouped by page
    candidates = candidates minus pages whose ledger entry still matches
    for page in first 20 of candidates:
        verdict = judge(page, changed dependencies of page)
        if verdict == "yes":
            open an issue for page, with the changed dependencies
        else:
            record page and the current content of its dependencies in the ledger
```

El juez lee como máximo 20 páginas por semana. En la primera semana había unas 120 páginas esperando, así que despejar las páginas pendientes llevó varias semanas.

## Qué costó y cuándo bloquear de todos modos

Una página desactualizada puede seguir incorrecta hasta una semana, o más mientras queden páginas pendientes. La evaluación semanal cuesta tiempo de modelo, que el tope de 20 páginas mantiene acotado.

Bloquear es lo correcto cuando la advertencia suele acertar. Sí bloqueamos con otra comprobación, más acotada: un conjunto pequeño de páginas de diseño ligadas a los archivos de configuración que describen, donde un cambio en el archivo lleva a editar la página unas cinco veces más a menudo que en el conjunto de todas las páginas (véanse [Ejecutar una comprobación solo donde la página y el archivo están estrechamente ligados](../checks/scope-checks-narrowly.md) y [Campos de confianza donde compensan](../trust/trust-fields-where-they-pay.md)).

Bloquear por una señal débil tiene un segundo costo. En otra comprobación, un agente al que se detuvo al final de una sesión marcó como confirmados archivos que no había leído, para sortear el bloqueo (véase [Bloquear invita a confirmar en falso](../trust/blocking-invites-fake-confirmation.md)).

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un repositorio y con un equipo pequeño.

Tomamos una muestra aleatoria de 40 episodios de advertencia. Para cada uno, un juez leyó la página y el cambio y respondió si la página había quedado incorrecta o incompleta. Cuatro fueron «sí»: una precisión del 10 %.

Según nuestro propio cálculo, un intervalo de confianza del 95 % para 4 de 40 va de aproximadamente el 4 % al 24 %. Una muestra de 40 no distingue el 10 % del 15 %. Incluso el extremo superior de ese rango quedaba por debajo del 30 % que usamos como umbral para una comprobación bloqueante.

También estimamos la precisión de una segunda manera y probamos al juez con correcciones conocidas:

- **Una cota inferior a partir del historial.** En unos 130 de los cerca de 1900 episodios (7,1 %), la página se editó en los 14 días siguientes y esa edición eliminó una línea que nombraba el archivo cambiado.
- **El juez sobre correcciones conocidas.** Le dimos al mismo juez 30 de esos casos corregidos. Respondió «sí» en 7 de ellos (23 %). O bien el juez es estricto, o bien algunas de las ediciones contadas como correcciones se hicieron por otros motivos. Con estos datos no podemos saber cuál de las dos cosas ocurre.

![Las dos estimaciones de precisión quedaron muy por debajo del umbral del 30 % para una comprobación bloqueante: 10 % en una muestra evaluada de 40 advertencias, y 7,1 % para las advertencias seguidas de una corrección en 14 días.](staleness-precision.svg)

Los dos números son cotas aproximadas, no una precisión exacta, pero llevan a la misma decisión: ninguno se acerca al 30 %. La precisión de cada caso dependerá de cómo se refieran las páginas a los archivos y de con qué frecuencia cambien esos archivos.
