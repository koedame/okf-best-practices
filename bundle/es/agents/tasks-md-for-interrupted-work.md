---
type: Practice
title: Anotar los pasos pendientes antes de que el trabajo de un agente pueda interrumpirse
description: "Cuando la sesión de un agente se detuvo a mitad de un cambio de 13 pasos, un agente nuevo al que solo se le pidió continuar terminó 28 de 38 páginas abiertas si quedaba una lista de pasos pendientes, y 1 de 76 si no quedaba. Conviene escribir cada paso con su texto exacto, leer la lista lo primero y dejarla fuera de lo que se publica."
tags: [agents, sessions, log, measurement]
x-okfbp-nav-title: "Pasos pendientes de trabajo interrumpido"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/tasks-md-for-interrupted-work.md
x-okfbp-source-sha256: "e5ddc8460a98b20d5a61324a1c1ffdf5e4ea57a9005e246bed2bd6f38de4a833"
---

# Anotar los pasos pendientes antes de que el trabajo de un agente pueda interrumpirse

La sesión de un agente puede terminar antes que su cambio: se cae la conexión, se agota el presupuesto de tokens o se compacta el contexto. La sesión siguiente empieza sin el plan. Un archivo que enumera los pasos que faltan le permite retomarlo, y `log.md` no cumple esa función.

## Qué ocurrió

La incidencia #15 de OKF propuso un `tasks.md` en la raíz del bundle. El agente escribe los pasos que planea, borra cada línea cuando termina el paso y lo anota en el registro de cambios, y lee el archivo lo primero en cada sesión nueva. La incidencia contaba que esto ayudó después de compactar el contexto y al pasar de una sesión a otra, y pedía que formara parte de OKF.

Una respuesta en la misma incidencia señaló que la especificación ya lo permite. Un archivo Markdown sin frontmatter, o sin `type`, no es un concepto; los consumidores lo omiten y no afecta a la conformidad (OKF v0.3 §3.2). La respuesta argumentó en contra de un nombre reservado, porque entonces todos los consumidores tendrían que conocerlo, y propuso en su lugar mantener el plan junto al cambio: en una rama, como lista de comprobación de la pull request o como un `tasks.md` que se vacía antes de fusionar.

No habíamos probado si una lista así cambia lo que hace la sesión siguiente, así que lo medimos.

## Qué medimos

Construimos un bundle ficticio de 18 páginas sobre métricas de negocio y una solicitud de cambio de 13 pasos: crear una página para una métrica nueva, retirar la antigua, actualizar diez páginas y añadir la página nueva a un índice. Cada una de las diez páginas necesitaba dos cosas: el nombre nuevo en lugar del antiguo y una línea de nota fija al final. Dos informes de incidentes mencionan el nombre antiguo y no deben cambiar.

Un agente LLM con un nivel de razonamiento bajo hizo el cambio completo con tres instrucciones distintas en `AGENTS.md`:

- **Registro al final.** Añadir una línea a `log.md` cuando el cambio esté hecho.
- **Registro por archivo.** Añadir una línea a `log.md` después de cada archivo.
- **Lista.** Antes de empezar, escribir cada paso como una línea en `kb/tasks.md`; al terminar un paso, borrar su línea y anotarlo en el registro de cambios; leer el archivo lo primero en cada sesión.

Después cortamos cada ejecución tras un tercio y tras dos tercios de sus escrituras de archivos, reproduciendo sus escrituras sobre los archivos originales. Un agente nuevo, sin memoria del primero, empezó desde cada corte. En la prueba principal solo se le dijo que una sesión anterior se había interrumpido y que terminara su trabajo. Puntuamos cada página con una clave escrita antes de las ejecuciones: un paso sin hacer, un paso aplicado dos veces o un archivo cambiado que no debía cambiar.

| Lo que quedaba en el corte | Ejecuciones | Páginas abiertas en el corte | Sin terminar después de la sesión nueva | Archivos cambiados fuera del alcance | Ejecuciones sin más error que uno heredado de la primera sesión |
|---|---|---|---|---|---|
| Registro al final, sin lista | 6 | 42 | 42 | 0 | 0 de 6 |
| Registro por archivo, sin lista | 6 | 34 | 33 | 0 | 0 de 6 |
| Lista, tal como la dejó el primer agente | 6 | 38 | 10 | 4 | 3 de 6 |
| Lista solo con los pasos abiertos, uno por línea (añadida después de las primeras ejecuciones) | 6 | 38 | 14 | 0 | 4 de 6 |

Sin lista, el agente nuevo buscó el nombre antiguo y lo reemplazó en la mayoría de las páginas abiertas, 54 de las 75 que dejó sin terminar. No añadió la línea de nota a ninguna. Nada en los archivos mostraba que faltara una nota; solo lo decía la solicitud original. Con lista, la línea «note line» bastó para que la mayoría de las ejecuciones copiaran la nota de una página que ya la tenía.

Otros tres resultados acotaron la afirmación:

- **Con la solicitud, la lista no cambió nada.** Cuando el agente nuevo recibió otra vez la solicitud de cambio, en tres ejecuciones por cada tipo de registro, todas las ejecuciones terminaron todas las páginas. La lista no aporta nada cuando la sesión siguiente ya tiene el plan.
- **Ningún paso se aplicó dos veces.** En las 36 ejecuciones reanudadas, ninguna página recibió una segunda nota y ningún índice una segunda línea. Esperábamos que una lista desactualizada causara repeticiones, y no fue así.
- **Los primeros agentes no mantuvieron la lista como se les indicó.** Los tres escribieron una sola vez cuatro líneas poco detalladas, como «Update the ten pages (rename, links, note line)», no borraron ninguna mientras trabajaban y vaciaron el archivo al final. Los registros no fueron mejores: con una línea de registro por archivo, no se anotó nada hasta el final; con una línea de registro al final, los tres escribieron una línea que decía que las páginas estaban actualizadas antes de tocar ninguna.

La lista poco detallada tuvo su propio costo. No nombraba las diez páginas, y en 2 de 6 ejecuciones el agente nuevo actualizó todas las páginas que mencionaban el nombre antiguo, incluidos los dos informes de incidentes. Cuando la lista nombraba cada página pero no el texto de la nota, 2 de 6 ejecuciones escribieron una nota con sus propias palabras.

También comprobamos qué hacen las herramientas con un archivo así dentro de un bundle. El validador oficial y el escáner omitieron un `tasks.md` sin frontmatter, como dice la especificación, con una advertencia. Nuestro propio checker dio una advertencia sobre él. En cambio, nuestro generador de sitios estáticos lo publicó como página en todos los idiomas, lo incluyó en el mapa del sitio y copió el archivo sin procesar:

| `tasks.md` en la raíz del bundle | Validador oficial | Nuestro checker | Generador de sitios |
|---|---|---|---|
| Sin frontmatter | 1 advertencia, conforme | 1 advertencia | publicado |
| Frontmatter solo con un título | 1 advertencia, conforme | 3 errores | publicado |
| Frontmatter con `type: Task List` | ninguna advertencia, contado como concepto | 2 errores | publicado |

Después de esta medición cambiamos nuestro generador de sitios para que deje fuera los archivos Markdown sin frontmatter. La tabla muestra lo que hacía antes de ese cambio.

## Por qué ocurre

Un agente que retoma el trabajo encuentra lo que falta mirando los archivos. Un paso que deja rastro, como un nombre antiguo que sigue en una página, se puede encontrar buscando. Un paso cuyo contenido solo está en la solicitud, como una línea que hay que añadir, no deja rastro cuando se omite, así que los archivos parecen terminados.

Un registro de cambios responde a otra pregunta. Dice lo que se hizo, y en nuestras ejecuciones se escribió al final o antes del trabajo. Ninguna de las dos cosas le dice a la sesión siguiente lo que queda.

## Qué hacer

Escribir el plan antes de la primera edición, un paso por línea, con el archivo y el texto exacto que necesita cada paso. Indicar a los agentes en `AGENTS.md` que lean la lista lo primero y que borren una línea solo cuando su paso esté hecho.

```markdown
# Remaining steps. Delete a line when its step is done.

- kb/reports/weekly-sales.md: rename "Active Buyers" to "Repeat Buyers", link ../metrics/repeat-buyers.md, end with the note line
- kb/tables/orders.md: rename "Active Buyers" to "Repeat Buyers", link ../metrics/repeat-buyers.md, end with the note line
- kb/metrics/index.md: add one line for repeat-buyers.md

Note line:
> Note: This page now uses Repeat Buyers (90-day window).
```

```markdown
## Interrupted work

At the start of every session, read `tasks.md` and finish what it lists before anything else.
Do not change files that the list does not name.
```

Dejar la lista fuera de lo que se publica. Ponerla junto a `AGENTS.md`, fuera del directorio del bundle, o en la rama de trabajo, y vaciarla antes de fusionar el cambio. Si tiene que estar dentro del bundle, dejarla sin frontmatter, para que los validadores no la cuenten como concepto, y comprobar qué hacen las herramientas de publicación con un archivo que no pueden clasificar.

## Lo que costó y cuándo no hacerlo

Mantener la lista costó poco. Los primeros agentes hicieron una mediana de 39 llamadas a herramientas con la instrucción de la lista, frente a 36 sin ella. Las ejecuciones reanudadas costaron más o menos lo mismo con lista o sin ella.

Una lista solo es tan útil como lo que nombra. Una línea poco detallada llevó a ediciones fuera del plan, y una línea que nombraba una nota sin su texto llevó a notas con otras palabras.

No conviene esperar que la instrucción mantenga la lista al día. Ninguno de nuestros primeros agentes borró una línea mientras trabajaba. En esta prueba, una lista escrita una vez y nunca depurada ayudó igualmente, y ningún paso se aplicó dos veces.

Puede que no haga falta si cada sesión reanudada recibe en su prompt la solicitud original o el plan. En nuestra prueba eso funcionó tan bien como cualquier lista. Si una rama y su pull request ya llevan el plan, puede que cumplan la misma función; eso no lo probamos.

Sobre qué recoge un registro de cambios, véase [En 16 cambios, los redactores LLM del registro de cambios que tenían el mensaje de commit conservaron el motivo en 41 de 48 líneas, y los que solo tenían el diff, en 27; la diferencia vino de 5 cambios y no alcanzó el umbral que fijamos de antemano](../index-and-log/write-the-log-in-the-same-change.md). Sobre cómo pasar lo pendiente al agente siguiente, véase [Avisar a las personas al terminar una sesión y a los agentes al empezar la siguiente](notify-at-the-right-moment.md).

## Cómo lo sabemos

Es `measured`. Hicimos 45 sesiones de un solo agente LLM con un nivel de razonamiento bajo: 9 para producir los cortes y 36 para reanudarlos, con una clave escrita antes de las ejecuciones. La condición de la lista solo con los pasos abiertos se añadió después de ver que los primeros agentes nunca depuraban sus listas, y es exploratoria. Decidimos antes de las ejecuciones que la lista contaría como mejor solo si al menos 4 de 6 ejecuciones reanudadas terminaban sin ningún error. Con esa clave, la lista tal como la dejaron los primeros agentes obtuvo 0 de 6, o 3 de 6 si dejamos aparte un error que todas las condiciones heredaron de la primera sesión, así que el resultado es parcial. El bundle, la solicitud y los 13 pasos son un único caso ficticio. Cortamos las sesiones reproduciendo escrituras de archivos, no con desconexiones ni compactaciones reales. No probamos una rama ni una lista de comprobación de la pull request. Las cifras pueden ser distintas.
