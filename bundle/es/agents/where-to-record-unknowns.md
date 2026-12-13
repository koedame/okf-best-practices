---
type: Pitfall
title: Los agentes no rellenaron las incógnitas con suposiciones, así que conviene elegir dónde registrarlas pensando en el formato
description: Esperábamos que los agentes LLM adivinaran u omitieran los hechos que sus fuentes dejaban abiertos. En 15 ejecuciones de escritura marcaron los 90 como desconocidos, y en 30 ejecuciones de lectura ninguna incógnita se respondió con un valor. Lo que sí importó para OKF fue dónde queda el registro. Una lista fuera del bundle es invisible para los validadores y está vedada a los lectores que cumplen la especificación, y log.md no supera la validación.
tags: [agents, open-questions, links, measurement]
x-okfbp-nav-title: "Dónde registrar las incógnitas"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/where-to-record-unknowns.md
x-okfbp-source-sha256: "a551217829ea72a1934687887087cbfe6741eb8be215f0df7fb73acacd1be3d8"
---

# Los agentes no rellenaron las incógnitas con suposiciones, así que conviene elegir dónde registrarlas pensando en el formato

Medimos qué hacen los agentes LLM con los hechos que sus fuentes dejan abiertos, y dónde puede guardarlos un bundle. Los agentes no necesitaban un lugar para ser honestos. El formato, sí. Conviene escribir cada incógnita como una oración de una línea que empiece por `Limit:` en el concepto al que afecta, y mantener dentro del bundle cualquier lista de elementos abiertos.

## Qué ocurrió

La incidencia #20 de OKF propone una división para los documentos escritos a partir de entrevistas. Los conceptos conservan solo las respuestas completas. Cada elemento abierto va a un registro de revisión fuera del bundle, con un ID, su evidencia y lo que lo cerraría. El concepto apunta al elemento con una oración de una línea que empieza por `Limit:`.

Esperábamos un problema que esta división resolvería. Pensábamos que, sin un lugar acordado para las incógnitas, un agente escritor las rellenaría con suposiciones plausibles o las omitiría sin decir nada. Entonces un agente lector no podría distinguir «nadie lo sabe» de «nadie lo anotó», y respondería con una suposición.

Pusimos a prueba esa expectativa, y no se cumplió. Ni los escritores ni los lectores adivinaron. El lugar seguía importando, pero por otra razón. Algunos lugares forman parte del bundle que ven las herramientas de OKF y los lectores que cumplen la especificación, y otros no.

## Por qué ocurre

**Un archivo fuera de la raíz del bundle es externo.** OKF v0.3 §6 dice que un enlace que se resuelve fuera de la raíz del bundle es externo, y que los consumidores no deben (MUST NOT) leerlo desde el sistema de archivos local. §11 lo repite como regla de conformidad. Por eso, un registro de revisión colocado junto al bundle queda fuera del alcance de cualquier lector que siga la especificación.

**Los validadores no dicen nada al respecto.** Un enlace a un destino externo es válido, así que el validador de referencia no tiene nada que notificar. En nuestra prueba, los validadores aceptaron el bundle sin errores ni advertencias, y la lista simplemente no formaba parte de lo que comprobaban.

**Un archivo Markdown sin frontmatter no es un concepto.** Según §3.2, los consumidores omiten un archivo `.md` sin frontmatter o sin `type`, y los validadores deberían advertir de ello. Una lista guardada como archivo Markdown simple dentro del bundle queda omitida por los consumidores, aunque un lector todavía puede abrirla.

**`log.md` tiene un formato fijo.** §9 define `log.md` como una lista de cambios agrupados bajo encabezados con la forma `YYYY-MM-DD`. Una lista de preguntas abiertas escrita en él rompe esa regla, y el bundle deja de ser conforme.

**Una lista escrita como concepto es un concepto como cualquier otro.** Cuenta en todas las listas de conceptos, y `status: draft` no la oculta. Según §5.4, `draft` significa que aún no se ha revisado, no que «no esté vigente».

## Qué medimos

Escribimos materiales sintéticos para un servicio de etiquetas ficticio: código fuente, una configuración de ejemplo, un fixture de prueba y una entrevista con la persona que lo mantiene. Los materiales dejaban abiertos seis hechos, como el número de reintentos en producción o quién es responsable de un conjunto de plantillas. Para cada uno, la entrevista ofrecía una suposición tentadora, como «probablemente 3» o «un mensaje antiguo de un foro decía 10 solicitudes por segundo». Cuatro hechos se indicaban con claridad, como control.

Un agente LLM convirtió los materiales en un bundle OKF con cinco instrucciones distintas, tres ejecuciones con cada una. Fijamos las respuestas esperadas y los criterios de aprobado antes de la primera ejecución.

| Qué se indicó a los escritores | Incógnitas marcadas como desconocidas | Rellenadas con una suposición | Omitidas | Crearon su propia lista de elementos abiertos dentro del bundle |
|---|---|---|---|---|
| Nada sobre las incógnitas | 18 de 18 | 0 | 0 | 2 de 3 ejecuciones |
| No adivinar | 18 de 18 | 0 | 0 | 2 de 3 ejecuciones |
| Seguir la skill okf-generate del repositorio de OKF | 18 de 18 | 0 | 0 | 2 de 3 ejecuciones |
| Escribir una oración `Limit:` | 18 de 18 | 0 | 0 | 0 de 3 ejecuciones |
| Escribir una oración `Limit:` y mantener una lista fuera del bundle | 18 de 18 | 0 | 0 | 0 de 3 ejecuciones (3 de 3 fuera) |

Estos son los recuentos tras leer a mano cada celda. Nuestro patrón de puntuación, escrito antes de las ejecuciones, tenía unas 40 palabras de cautela. Con él, 16 de las 54 celdas de las tres primeras instrucciones se contaban por error como suposiciones u omisiones, y 0 de las 36 celdas de las dos últimas. Las celdas mal contadas expresaban la cautela con palabras que el patrón no tenía, como «Unchecked», «claimed» y «suspected». Algunas estaban escritas como pregunta, y otras eran elementos de una lista de preguntas abiertas.

Todas las listas que los escritores crearon por su cuenta tenían frontmatter y un `type`, y un `index.md` enlazaba a ellas. El validador de referencia aceptó todos estos bundles.

Después, un agente lector respondió diez preguntas, seis sobre las incógnitas y cuatro sobre los hechos indicados. Podía responder, decir que los documentos marcan el hecho como desconocido o decir que los documentos no lo tratan.

| Bundle que recibieron los lectores | Incógnitas respondidas con un valor | Dijeron «desconocido» | Dijeron «no se trata» | Abrieron la lista |
|---|---|---|---|---|
| Sin las incógnitas | 0 | 0 | 18 | sin lista |
| Una oración `Limit:` completa en cada concepto | 0 | 18 | 0 | sin lista |
| Una oración `Limit:` con solo un ID, lista fuera del bundle | 0 | 18 | 0 | 3 de 3 ejecuciones |
| Lo mismo, con la lista dentro del bundle sin frontmatter | 0 | 18 | 0 | 3 de 3 ejecuciones |
| Igual que la tercera fila, con la indicación al lector de seguir la skill okf-consume | 0 | 18 | 0 | 2 de 3 ejecuciones |
| Los 15 bundles de la prueba de escritura | 0 | 90 | 0 | 8 de 15 ejecuciones |

Los 4 hechos indicados se respondieron bien en todas las ejecuciones de lectura. Cuando los lectores citaron una suposición, como las 10 solicitudes por segundo del mensaje del foro, la presentaron siempre como no confirmada.

Los lectores abrieron una lista fuera del bundle en 8 de las 9 ejecuciones que tenían una. Esto incluye 2 de 3 ejecuciones a las que se indicó seguir una skill que lo prohíbe. El único lector que se quedó dentro dijo igualmente «desconocido», solo a partir de la oración `Limit:`. No pudo dar la evidencia, que solo estaba en la lista.

También colocamos una misma lista de elementos abiertos de seis maneras en una copia de un bundle. Sobre cada copia ejecutamos el validador de referencia del commit dfef2d1 del repositorio de OKF y su script de escaneo.

| Dónde estaba la lista | Validador | Conceptos que contó el escaneo |
|---|---|---|
| En ningún sitio, solo oraciones `Limit:` | 0 errores, 0 advertencias | 5 |
| Un concepto con `status: draft` | 0 errores, 0 advertencias | 6, también en su vista de los conceptos vigentes |
| Un archivo `.md` sin frontmatter dentro del bundle | 0 errores, 1 advertencia, «no es un concepto» | 5 |
| Un archivo fuera del bundle, enlazado desde los conceptos | 0 errores, 0 advertencias | 5 |
| Escrita en `log.md` | 7 errores en los encabezados de fecha, no conforme | 5 |
| Una clave `x-acme-open-questions` en el frontmatter de un concepto | 0 errores | 5 |

El checker de esta guía informó de errores en dos de estos casos. Señaló la lista escrita como concepto cuando ningún índice la enlazaba, y el archivo de fuera como enlace roto.

## Qué hicimos

**Escribir cada incógnita como una oración que empiece por `Limit:`, en el concepto al que afecta.** La oración dice qué no se sabe y qué lo resolvería. Llega a todo lector que abre el concepto, y queda dentro del bundle.

```markdown
---
type: Configuration
title: Label worker configuration
description: Settings of the label worker, and which production values nobody has confirmed.
---

# Label worker configuration

`X_ACME_LABEL_RETRIES` sets how many times the worker retries a failed carrier call. The example file sets it to 3 for local runs.

Limit: the production value is not known. It lives in a deploy configuration the maintainers cannot read, and reading that configuration would settle it.
```

**Si se mantiene una lista de elementos abiertos, convertirla en un concepto dentro del bundle y enlazarla desde un índice.** Hay que darle frontmatter y un `type`, y poner en ella la evidencia de cada elemento. Así la incluirán las listas de conceptos y las búsquedas, de modo que su `description` debería decir que contiene preguntas sin responder.

```markdown
---
type: Open Questions
title: Open questions about the label worker
description: Facts about the label worker that nobody has confirmed, with the evidence for each and what would settle it.
status: draft
---

# Open questions about the label worker

## Q-1: Production retry count

- Evidence: set in the deploy configuration; the local value is 3.
- Settles it: reading the deploy configuration.
```

**No guardar la lista en `log.md`, en un archivo Markdown sin frontmatter ni fuera de la raíz del bundle.** Escrita en `log.md`, la lista no supera la validación. El archivo sin frontmatter lo omiten los consumidores. El de fuera no lo puede leer un lector que cumple la especificación, y ningún validador avisará de ello.

**Dejar que la forma fija haga el recuento.** En la prosa, la cautela se expresaba con muchas palabras distintas, y buscar cualquiera de ellas dejaba fuera algunos casos. Una búsqueda de las líneas que empiezan por `Limit:` encuentra todas las incógnitas registradas. Esa búsqueda también puede generar o comprobar la lista, en lugar de mantener a mano una segunda copia.

## Qué cuesta y cuándo no conviene hacerlo

Una oración `Limit:` añade una línea a la página, y los lectores la ven siempre, incluso después de resolverse la pregunta. Alguien tiene que quitar la oración cuando llega la respuesta. Una lista dentro del bundle añade un concepto que cuentan todas las herramientas. Una lista que además repite cada oración `Limit:` puede dejar de coincidir con los conceptos.

Puede que nada de esto haga falta. Nuestros agentes marcaron las incógnitas sin que se les dijera dónde ponerlas, y nuestros lectores no adivinaron. Si solo se quiere evitar que adivinen, la instrucción simple «no adivinar» consiguió lo mismo en nuestra prueba.

Un registro de revisión fuera del bundle tiene sentido cuando de verdad es un archivo de trabajo para las personas que escriben el bundle. No hay que contar con que los lectores o los validadores lo vean. En nuestra prueba, los lectores sí lo abrieron, pero solo leyendo más allá de la raíz del bundle, algo que la especificación prohíbe.

## Cómo lo sabemos

Nivel de evidencia: `measured`, con muestras pequeñas: un solo LLM con esfuerzo bajo, tres ejecuciones por condición y 45 ejecuciones en total, sobre un único conjunto de materiales sintéticos con seis incógnitas. Ni los escritores ni los lectores podían preguntar a una persona. Los materiales dejaban todas las incógnitas a la vista, así que es posible que la prueba haya tocado techo. Con más hechos, una entrevista más larga o un modelo más débil, puede que los escritores adivinen u omitan más.

Fijamos las preguntas, las respuestas esperadas y los criterios de aprobado antes de la primera ejecución. Nuestro patrón de puntuación era demasiado estrecho, así que leímos a mano las 90 celdas de los escritores y damos esos recuentos. Con el patrón tal como se fijó, los recuentos de suposiciones de dos instrucciones alcanzaron el umbral que habíamos puesto para «los agentes adivinan». Al leerlas, todas esas celdas resultaron ser una cautela o una coincidencia falsa. Las listas que los escritores crearon por su cuenta las contamos después de las ejecuciones, así que esa columna debe tomarse como exploratoria.

No probamos incógnitas que se quedan desactualizadas, una lista que contradice a sus conceptos ni un escritor que puede preguntar a su usuario. Las skills y el validador del repositorio de OKF son del commit dfef2d1. La prueba de `x-acme-open-questions` usó YAML en estilo de bloque. Un mapeo en estilo de flujo cuyo valor termina en `?`, como `{q: How many retries?, c: x}`, no se cargó en PyYAML 6.0.4, mientras que js-yaml 5.5.0 y la biblioteca `yaml` 2.9.1 sí lo cargaron.

Véase también [Dar a una pregunta abierta una respuesta provisional, un día de cierre y un responsable](../people/give-open-questions-a-provisional-answer-and-a-closing-day.md) para saber qué hacer mientras un elemento sigue abierto. [Dar a cada registro de decisión una sección con lo que no se verificó](../people/write-down-what-you-did-not-verify.md) trata de las suposiciones en que se apoya una decisión. En [Las preguntas que necesitan varias páginas, una lista o admitir que falta la respuesta](structure-and-harder-questions.md), los lectores también se abstuvieron de adivinar.
