---
type: Practice
title: Dar a cada registro de decisión una sección con lo que no se verificó
description: Una decisión descansa en supuestos, y quien lee no puede ver cuáles se comprobaron. Enumerar cada uno con cómo se comprobó y el resultado, o con el motivo para seguir adelante sin comprobarlo y qué obligaría a revisarlo, y dejar que un checker rechace los elementos que no tengan ninguna de las dos cosas.
tags: [decisions, review, people, checks]
x-okfbp-nav-title: "Anotar lo que no se verificó"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/write-down-what-you-did-not-verify.md
x-okfbp-source-sha256: "df5f57ef37811b0a8096e77a488b0e944a74d6ed8282bd84a81a8db333999a65"
---

# Dar a cada registro de decisión una sección con lo que no se verificó

Todo registro de decisión descansa en supuestos: que las condiciones de un servicio permiten el uso, que un costo se mantiene por debajo de un límite, que una biblioteca hace lo que dice su documentación. Quien lee no puede saber cuáles de esos supuestos comprobó quien escribió el registro y cuáles solo esperaba. Añadimos a nuestra plantilla de registro de decisión una sección que enumera cada supuesto con una de dos respuestas, y un checker que rechaza un elemento que no tenga ninguna.

La práctica la decidimos nosotros y la hacemos cumplir con una comprobación. Es reciente: en su primera semana se usó en seis registros, y en uno de ellos un supuesto comprobado resultó falso y el diseño cambió. No hemos medido si mejora las decisiones.

## El problema que aborda

Un registro de decisión suele decir qué se decidió y por qué. Rara vez dice lo que quien lo escribió no sabía. Meses después, cuando la decisión parece equivocada, nadie puede saber si un riesgo se consideró y se aceptó, o nunca se vio. Cuando es un agente quien redacta el registro, la brecha es mayor: un texto fluido suena igual de seguro se haya comprobado algo o no.

## Qué hicimos

### Una sección con dos formas permitidas

La plantilla tiene una sección titulada «What we did not verify» (lo que no verificamos). Cada elemento es una preocupación de la que depende la decisión, escrita en una de dos formas:

- **Comprobado:** cómo se comprobó y el resultado.
- **No comprobado:** por qué se siguió adelante sin comprobarlo y qué suceso haría que se comprobara.

```markdown
## What we did not verify

- Concern: the export service allows one request per second without a paid plan.
  - How we checked: read the service's published rate-limit page.
  - Result: one request per second on the free plan; our nightly job sends one request every five seconds.
- Concern: the nightly export finishes before the morning report runs.
  - Why we went ahead: the export took under ten minutes on today's data, and the report starts six hours later.
  - What would make us check: the export's run time passes one hour, or the report starts failing on missing data.
```

### Antes de escribir, comprobar lo que cuesta poco comprobar

Si un supuesto se puede comprobar en pocos minutos, quien escribe lo comprueba antes de redactar el registro: lee las condiciones, hace las cuentas, ejecuta una prueba breve. La forma «no comprobado» es para los supuestos que cuesta comprobar, no para los que nadie intentó.

Cuando una comprobación sale peor de lo esperado, quien escribe no decide por su cuenta si subir un límite, recortar el alcance o abandonar el plan. Escribe el resultado y consulta a quien es responsable de la decisión.

### Un checker rechaza los elementos incompletos

Un checker que escribimos lee la sección y hace fallar la compilación cuando un elemento:

- no tiene ninguna de las dos formas,
- tiene solo la mitad de una forma (un método sin resultado, un motivo sin desencadenante), o
- todavía contiene el texto de relleno de la plantilla.

```text
decisions/0042-nightly-export.md: "What we did not verify", item 2:
  has "Why we went ahead" but no "What would make us check".
```

### No se tocan los registros antiguos

Los registros de decisión escritos antes de que existiera la sección quedan exentos, y también la propia plantilla. No volvimos atrás para añadir la sección a los registros antiguos. Escribirla a posteriori registraría lo que creemos ahora, no lo que sabíamos cuando se decidió. Véase [no aplicar reglas nuevas con carácter retroactivo](../checks/dont-apply-new-rules-retroactively.md).

## Qué cuesta y cuándo no conviene hacerlo

- **Tiempo de redacción.** Cada elemento ocupa dos o tres líneas, y pensar en los elementos es el verdadero trabajo.
- **Presión por rellenar.** Una sección obligatoria puede llenarse de preocupaciones triviales. El checker ve la forma, no la importancia; sigue haciendo falta que un revisor la lea.
- **El checker no exige la sección.** Solo la comprueba cuando existe. De los 8 registros de decisión que escribimos en la primera semana después de añadirla, 3 no tienen ninguna sección.
- **No hace que el registro sea cierto.** «How we checked» es el relato de quien escribe. Hace visibles las afirmaciones y más fáciles de cuestionar; no las demuestra.

Conviene omitirla en los registros que no deciden nada arriesgado, como las convenciones de nombres. Conviene usarla siempre que una decisión dependa de un hecho externo: un precio, un límite, una licencia, el comportamiento de un servicio.

## Prácticas relacionadas

Cuando una decisión posterior sustituye a esta, conviene conservar este registro y marcarlo, para que los supuestos que estaban vigentes sigan siendo legibles: véase [cuando se sustituye una decisión, conservar el registro antiguo y marcarlo](supersede-dont-delete.md). Un registro de decisión es un concepto como cualquier otro, con un `type` que la especificación no fija (OKF v0.3 §4.1); la sección es una convención del cuerpo, y la especificación no tiene un campo para ella.

## Cómo lo sabemos

Nivel de evidencia: `experienced`, a partir de una semana de uso. En esa semana, seis registros de decisión llevaban la sección, con 20 elementos: 9 escritos como comprobados y 11 como no comprobados. En un registro, el supuesto de que se podía hacer push de una rama a un repositorio compartido se comprobó unas dos horas después de la propuesta, resultó falso y el diseño cambió antes de construirse. Todavía no se ha cumplido ninguno de los 11 desencadenantes de «no comprobado», así que no podemos decir si detectan algo. Ejecutamos el checker sobre copias de un registro con cada una de las formas incompletas enumeradas arriba; rechazó todas y aceptó las dos formas completas. Solo comprueba la forma: un elemento cuyo resultado dice «todavía no» pasa. En otros casos las cifras pueden ser distintas.

También hicimos una prueba con lectores, con un resultado que no esperábamos. Escribimos la misma decisión dos veces: una con la sección, y otra como prosa simple que presentaba los tres supuestos como hechos y no decía cuáles se habían comprobado. Preguntamos a un agente, 5 veces por versión, qué supuestos habían verificado los autores. Esperábamos que la prosa hiciera parecer comprobados los supuestos sin comprobar. No fue así: 0 de 10 respuestas dieron por verificado uno sin comprobar, y todos los lectores de las dos versiones dijeron que alguien debía comprobar los términos. Lo que perdió la prosa fue el otro lado. Sus lectores dieron por no comprobados los tres supuestos, incluido el que los autores sí habían verificado, en 5 de 5 ejecuciones; los lectores de la sección distinguieron el verificado en 5 de 5. No habíamos fijado esa comparación como prueba antes de ejecutarla, y cinco ejecuciones por versión son pocas, así que la página sigue en `experienced`.
