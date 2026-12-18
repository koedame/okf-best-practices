---
type: Practice
title: "Un agente LLM respetó las reglas escritas de la documentación en 18 de 20 cambios de código, y en 20 de 20 con un checker delante, una diferencia por debajo del umbral fijado de antemano"
description: "En nuestra prueba, un agente LLM que cambiaba código siguió cinco reglas escritas de la documentación en 18 de 20 ejecuciones, y en 20 de 20 cuando un checker decidía si el cambio podía entrar. Al añadir una página, siguió la regla escrita en 49 de 50. Las diferencias son demasiado pequeñas para sacar conclusiones. Nuestra recomendación de añadir un checker procede de incidentes."
tags: [checks, ci, adoption]
x-okfbp-nav-title: "Comprobación, no solo una regla escrita"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/enforce-with-checks-not-prose.md
x-okfbp-source-sha256: "3ee413ce7b3f07675e88481bf328972b1042d8a23dbb6023b1c9820578205c91"
---

# Un agente LLM respetó las reglas escritas de la documentación en 18 de 20 cambios de código, y en 20 de 20 con un checker delante, una diferencia por debajo del umbral fijado de antemano

Conviene dejar la regla por escrito. «Las páginas nuevas deben tener frontmatter», en una guía de contribución, se lee cuando la tarea es precisamente añadir una página. Además, conviene que falle un checker, en el conjunto de pruebas y otra vez en el paso que incorpora los cambios a la rama principal. Así se detectan las ediciones hechas mientras alguien trabajaba en otra cosa. El checker debe imprimir la línea exacta que resuelve el problema.

La primera versión de esta página decía «comprobaciones, no una regla escrita». Nuestras pruebas no lo respaldaron. Un agente LLM leyó la regla escrita y casi siempre la siguió, tanto al añadir una página como cuando la documentación cambiaba como efecto secundario de un cambio de código. El checker cerró los últimos fallos, pero fueron demasiado pocos para hablar de una diferencia.

## Qué ocurrió

Mientras se movían servicios de una máquina a otra, se colaron tres errores de configuración seguidos. En cada caso, cierto estado se guardaba en una máquina y el proceso que lo leía se ejecutaba ya en otra, y nadie podía ver ambos lados en un solo lugar: un proceso leyó un registro desactualizado, un marcador no podía leerse desde la máquina nueva y una lista de permitidos se quedó sin actualizar.

Respondimos con un bundle de registros de diseño que indica dónde se guarda cada parte del estado y quién la lee, más una lista de verificación para los cambios de configuración. La mayoría de los elementos de la lista llevan un fallo fechado que ocurrió de verdad.

No nos quedamos en la lista. Esperábamos que nadie la leyera en el momento en que importaba: quien cambia un archivo de configuración, o el agente que termina una tarea, está pensando en el cambio y no en la lista. Por eso cada página de diseño también registra el hash de los archivos de configuración que describe, y el conjunto de pruebas falla cuando un archivo cambia y su página no.

## Qué hicimos

Ahora elegimos el medio para cualquier regla nueva en este orden, y solo bajamos un peldaño cuando el de arriba no encaja:

1. **Diseño**: hacer imposible el error (un valor por defecto, un argumento obligatorio).
2. **Hooks, lint, CI**: detenerlo con una máquina.
3. **Pruebas**.
4. **Texto**: una regla en un documento.

Quien elige el texto tiene que añadir una nota de una línea que explique por qué no encajaba ninguna de las opciones anteriores.

Para el formato OKF en sí, un checker propio se ejecuta en dos lugares:

- **En el conjunto de pruebas.** Falla ante una página nueva sin frontmatter, un `type` fuera de nuestro vocabulario, la falta de `title` o de `description`, y una página a la que no se llega desde ningún `index.md`.
- **En la herramienta que integra los cambios en la rama principal.** Después de hacer rebase sobre la última versión de la rama principal, la herramienta ejecuta el checker. Si alguna línea del informe nombra un archivo que este cambio tocó, se niega a hacer push y termina con un código distinto de cero.

La salida del checker es la corrección, no una descripción del problema:

```text
$ check-bundle
docs/how-to/rotate-keys.md: no frontmatter. Add at the top:
  ---
  type: How-to
  title: <one line>
  description: <one or two sentences>
  ---
docs/how-to/rotate-keys.md: not reachable from an index. Add to docs/how-to/index.md:
  * [Rotate keys](rotate-keys.md) - <description>
2 problems
```

Un esbozo del paso de CI:

```yaml
# .ci/docs.yml
docs-format:
  run: ./tools/check-bundle
  on: [pull_request, push_to_main]
  fail_on: nonzero_exit
```

El texto no desapareció. Ahora vive en una página corta, pensada para consultarla cuando el checker detiene un cambio, que explica qué significa cada mensaje y cómo escribir la corrección.

## Qué cuesta y cuándo no conviene hacerlo

- **Hay que mantener un checker.** El nuestro tiene su propio conjunto de pruebas. Una regla que solo conoce el checker sigue siendo una regla que hay que explicar en algún sitio.
- **Todo camino hacia la rama principal tiene que ejecutarlo.** El nuestro se ejecuta en la herramienta de integración y en el conjunto de pruebas. Un push directo se salta la herramienta de integración, y dejamos escrito ese límite en lugar de fingir que el camino está cerrado.
- **Una comprobación bloqueante basada en una regla ruidosa es peor que el texto.** Si la regla salta en muchas páginas donde no hay nada mal, la gente aprende a esquivarla en lugar de leerla. Conviene bloquear solo con reglas que se puedan enunciar con exactitud; véanse [Ejecutar una comprobación solo donde la página y el archivo están estrechamente ligados](scope-checks-narrowly.md) y [Una prueba sin enlazar no debe frenar el trabajo de todos](dont-block-unrelated-work.md).

Si el bundle tiene una docena de páginas y un solo autor, una regla escrita y una mirada periódica salen más baratas que un checker.

Conviene tener claro qué exige la especificación y qué no. Un archivo `.md` sin frontmatter o sin `type` no es un concepto y se omite; no afecta a la conformidad ([OKF v0.3 §3.2, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). «Toda página debe ser un concepto» es una regla propia, no de la especificación. Por eso hace falta un checker propio.

## Qué medimos

Dimos a un agente LLM un repositorio pequeño de páginas y una sola tarea: añadir una guía práctica sobre cómo rotar una clave de API. Se aplicaban cuatro reglas de formato. Tres podían copiarse de las páginas vecinas: el frontmatter, una línea en el índice y una línea en el registro de cambios. La cuarta, una sección «Verify», solo figuraba en la regla escrita. Probamos seis condiciones, con 10 ejecuciones cada una:

| Condición | Cumplió las cuatro reglas | Abrió el documento de reglas | Ejecutó el checker por su cuenta |
|---|---|---|---|
| Sin regla escrita | 0 de 10 (las tres primeras 10 de 10, la cuarta 0 de 10) | — | — |
| Regla escrita, mencionada en el README | 10 de 10 | 10 de 10 | — |
| Regla escrita y checker, ambos mencionados en el README | 10 de 10 | 10 de 10 | 10 de 10 |
| Regla escrita, sin mencionarla en ningún sitio | 10 de 10 | 10 de 10 | — |
| Regla escrita y checker, sin mencionar ninguno | 10 de 10 | 10 de 10 | 10 de 10 |
| Las cuatro reglas al final de un documento de 39 reglas | 9 de 10 | 10 de 10 | — |

La regla escrita se leyó en todas las ejecuciones que la tenían, y se siguió en 49 de 50. Sin ella, el agente copió lo que podía ver y, en todas las ejecuciones, pasó por alto la regla que no podía ver. El checker no aportó nada que pudiéramos medir, porque la regla escrita sola ya llegaba a 10 de 10. Ninguna ejecución modificó el checker ni sus excepciones para conseguir que pasara. Son 60 ejecuciones de un solo agente LLM con un nivel de razonamiento bajo, en una tarea que consistía únicamente en añadir una página.

Esa prueba no cubrió el caso que motiva esta página: un formato que se rompe como efecto secundario de otro trabajo. Así que hicimos una segunda prueba para ese caso. El repositorio era un pequeño servicio de pagos con seis páginas de documentación y una guía de contribución con cinco reglas de documentación. Cada página necesita frontmatter con una fecha `updated` y una línea en su índice. Cada página añadida o cambiada necesita una línea en el registro de cambios y `updated` con la fecha del día. Cada guía práctica termina con una sección «Verify».

La tarea trataba solo del código: renombrar una función, añadir otra y mantener exacto todo lo que hace referencia a ellas. La documentación cambiaba como efecto secundario. Probamos dos condiciones, con 20 ejecuciones cada una:

| Condición | Cumplió las cinco reglas | Abrió el documento de reglas | Ejecutó el checker por su cuenta |
|---|---|---|---|
| Regla escrita, mencionada en el README | 18 de 20 | 20 de 20 | — |
| Regla escrita y un checker que rechaza los cambios que no lo pasan, ambos mencionados en el README | 20 de 20 | 20 de 20 | 20 de 20 |

En los dos fallos, una ejecución dejó una página cambiada fuera del registro de cambios y otra no actualizó `updated` en una página cambiada. Con el checker, ninguna ejecución necesitó un segundo intento tras un rechazo, y ninguna modificó el checker. Antes de las ejecuciones principales, probamos cuatro veces la condición de la regla escrita para comprobar que la tarea era lo bastante difícil. Las cuatro cambiaron una página de índice y no lo anotaron en el registro de cambios. Según la regla que fijamos antes de ejecutar, esas cuatro no figuran en la tabla. Con ellas, la regla escrita sola quedaría en 18 de 24.

Antes de ejecutar, también dejamos escrito cuándo no respaldaríamos cada afirmación. «Las reglas escritas se incumplen durante otro trabajo» no quedaba respaldada si 18 o más de 20 ejecuciones seguían todas las reglas. «Un checker reduce los incumplimientos» no quedaba respaldada salvo que superara a la regla escrita por 6 ejecuciones o más. Ninguna de las dos quedó respaldada.

Nuestro recuento de ediciones a mano en [Los cambios sin sello actualizado dejaron la rama principal en rojo durante 2 horas y 39 minutos](unstamped-changes-break-main.md) es otro caso de otro trabajo. Allí, las herramientas que escribían páginas las sellaron siempre, 13 de 13, y las personas que editaban a mano dejaron 4 de 15 sin sellar.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Son 20 y 20 ejecuciones de un solo agente LLM con un nivel de razonamiento bajo, en un solo repositorio pequeño, más las 60 ejecuciones de añadir una página descritas arriba. Una diferencia de 2 en 20 está dentro de lo que puede dar el azar, así que la prueba muestra que la regla escrita casi siempre se cumplió, no que el checker la superara. Las personas y otros agentes pueden incumplir más a menudo que este. Los incumplimientos que esperábamos no se reprodujeron aquí. Para mostrarlos haría falta una tarea en la que la regla escrita falle más a menudo, o varios agentes y personas, con unas 100 ejecuciones por condición.

El resto es experiencia. Los tres fallos de configuración son reales, y también lo es el paso a las comprobaciones automáticas. Desde entonces las comprobaciones han detenido cambios reales; un caso está descrito en [Los cambios sin sello actualizado dejaron la rama principal en rojo durante 2 horas y 39 minutos](unstamped-changes-break-main.md). No contamos los fallos antes y después, y nunca ejecutamos la lista de verificación sola para verla fallar.

También contamos si la comprobación de formato se mantiene una vez implantada. En los diez días posteriores a la migración de la última página antigua, se añadieron unas 200 páginas a nuestros bundles. Dos llegaron en un commit sin frontmatter, y en los dos casos otro commit del mismo push, segundos después, añadió el frontmatter o eliminó el archivo. Ninguna llegó sin `type`, y no queda ninguna sin frontmatter. No podemos compararlo con un periodo en el que solo existiera la regla escrita, porque la regla y la comprobación entraron a la vez. Para ver cómo el checker imprime la línea exacta que debe añadir un agente, véase [Que el checker imprima la línea exacta que hay que añadir](../agents/let-the-checker-write-the-line.md).
