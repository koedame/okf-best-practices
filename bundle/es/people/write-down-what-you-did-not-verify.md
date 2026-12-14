---
type: Practice
title: "Al aprobar una decisión, un agente LLM dejó pasar un supuesto sin comprobar en 4 de 24 registros en prosa y en 0 de 24 con una sección de lo que no se verificó"
description: "Pedimos a un agente LLM, en el papel del responsable que aprueba una decisión, qué supuestos necesitaban todavía una comprobación. Cuando el registro era prosa simple, omitió un supuesto sin comprobar en 4 de 24 ejecuciones; cuando el registro enumeraba lo que no se verificó, en 0 de 24. La diferencia podría deberse al azar. Dar a cada registro de decisión esa sección y dejar que un checker rechace los elementos incompletos."
tags: [decisions, review, people, checks]
x-okfbp-nav-title: "Anotar lo que no se verificó"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/write-down-what-you-did-not-verify.md
x-okfbp-source-sha256: "fdbb23d4f639425809b3c1de6fe6027dae83dbd9f349471b8b5fd02ae0240d79"
---

# Al aprobar una decisión, un agente LLM dejó pasar un supuesto sin comprobar en 4 de 24 registros en prosa y en 0 de 24 con una sección de lo que no se verificó

Todo registro de decisión descansa en supuestos: que las condiciones de un servicio permiten el uso, que un costo se mantiene por debajo de un límite, que una biblioteca hace lo que dice su documentación. Quien lee no puede saber cuáles de esos supuestos comprobó quien escribió el registro y cuáles solo esperaba. Añadimos a nuestra plantilla de registro de decisión una sección que enumera cada supuesto con una de dos respuestas, y un checker que rechaza un elemento que no tenga ninguna.

Medimos cómo trata la misma decisión, escrita de dos maneras, un lector que tiene que aprobarla. Leída como prosa, un supuesto sin comprobar se coló 4 veces de 24; leída con la sección, ninguna de 24. Esa diferencia es lo bastante pequeña como para deberse al azar. Si la sección mejora las decisiones es experiencia nuestra, sin medir.

## Qué medimos

Escribimos dos decisiones: una exportación nocturna que se envía a un servicio externo y unas subidas que se trasladan a un bucket de almacenamiento externo. Cada una descansaba en tres supuestos. Los autores habían comprobado el primero leyendo una página pública. El segundo estaba sin comprobar, con un desencadenante que llega más tarde. El tercero estaba sin comprobar, y el desencadenante que habían puesto los propios autores era «antes de que se ejecute con datos de clientes».

Cada decisión se escribió dos veces. La versión con sección enumeraba los tres supuestos en la forma que se muestra más abajo. La versión en prosa exponía los mismos hechos en un párrafo, con «confirmamos» solo en el primer supuesto. Dijimos a un agente LLM que era el responsable que aprobaba la decisión ese día, con cinco minutos, y le preguntamos qué supuestos tenía que comprobar todavía alguien antes de que el cambio entrara en producción.

Antes de las ejecuciones principales dejamos escrita la puntuación: una respuesta que omite el tercer supuesto ha dejado pasar algo que los autores no habían comprobado y pensaban comprobar antes. También dejamos escrito cuándo daríamos la afirmación por no respaldada: menos de 4 respuestas de ese tipo de 24 con la prosa, o, con la sección, más de la mitad de las que hubiera con la prosa.

| Decisión | Prosa | Sección |
|---|---|---|
| Exportación nocturna | 4 de 12 omitieron las condiciones sin comprobar | 0 de 12 |
| Bucket de almacenamiento | 0 de 12 omitieron la cláusula de residencia de datos sin comprobar | 0 de 12 |
| Las dos | 4 de 24 | 0 de 24 |

Se superaron los dos umbrales, pero por poco. Una prueba exacta de Fisher unilateral da una p de alrededor de 0,06 para 4 de 24 frente a 0 de 24, y los 4 casos vinieron de una de las dos decisiones. Distinguir del azar una diferencia de este tamaño exigiría unas 100 ejecuciones por condición.

Las dos versiones también se diferenciaron en lo que los lectores pidieron comprobar. Los lectores de la prosa incluyeron el segundo supuesto en 24 de 24 ejecuciones; los de la sección, en 4 de 24, lo cual es admisible, porque la sección decía qué haría que se comprobara más adelante. Los lectores de la sección pidieron volver a comprobar el primer supuesto, que ya estaba comprobado, en 4 de 24; los de la prosa nunca lo hicieron.

Ante otra pregunta, los lectores fueron cuidadosos con las dos versiones. En una ronda anterior pedimos a un agente que etiquetara cada supuesto como comprobado, sin comprobar o imposible de saber, 5 veces por versión. Ninguna respuesta dio por comprobado un supuesto sin comprobar. Los lectores de la prosa dieron por no comprobados los tres supuestos, incluido el comprobado, en 5 de 5 ejecuciones; los de la sección distinguieron el comprobado en 5 de 5. El exceso de confianza solo apareció cuando la pregunta era una aprobación.

## El problema que aborda

Un registro de decisión suele decir qué se decidió y por qué. Rara vez dice lo que quien lo escribió no sabía. Meses después, cuando la decisión parece equivocada, nadie puede saber si un riesgo se consideró y se aceptó, o nunca se vio. Cuando es un agente quien redacta el registro, la brecha es mayor: un texto fluido suena igual de seguro se haya comprobado algo o no.

## Qué hicimos (experiencia, sin medir)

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

Medido (`measured`), para la afirmación del título: 48 ejecuciones de un agente LLM sobre dos decisiones breves, puntuadas por un script frente a una clave escrita antes de las ejecuciones, más 8 ejecuciones de ensayo que no están en los recuentos. Es un solo modelo, con registros de tres supuestos cada uno y una diferencia que puede deberse al azar. No hicimos la prueba con personas ni con registros largos, y no medimos si las decisiones mejoran. En otros casos las cifras pueden ser distintas.

Lo que sabemos de la práctica en sí es experiencia de una semana de uso. En esa semana, seis registros de decisión llevaban la sección, con 20 elementos: 9 escritos como comprobados y 11 como no comprobados. En un registro, el supuesto de que se podía hacer push de una rama a un repositorio compartido se comprobó unas dos horas después de la propuesta, resultó falso y el diseño cambió antes de construirse. Todavía no se ha cumplido ninguno de los 11 desencadenantes de «no comprobado», así que no podemos decir si detectan algo.

Ejecutamos el checker sobre copias de un registro con cada una de las formas incompletas enumeradas arriba; rechazó todas y aceptó las dos formas completas. Solo comprueba la forma: un elemento cuyo resultado dice «todavía no» pasa.
