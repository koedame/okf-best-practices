---
type: Overview
title: En un bundle de prueba, un checker y un agente LLM juntos encontraron unos 19 de 20 defectos introducidos; el checker por sí solo, 10, y el agente por sí solo, unos 18
description: Las prácticas de esta guía dan a las herramientas las comprobaciones que tienen una sola respuesta correcta, dan a los agentes LLM la lectura y los borradores, y dejan las decisiones y las revisiones a las personas. Los tres leen el mismo archivo Markdown con frontmatter YAML. En un bundle inventado de unos 140 archivos con 10 defectos estructurales y 10 de contenido, un checker encontró los 10 estructurales y nada más. Un agente LLM por sí solo encontró unos 18, y se le escaparon páginas que ningún índice listaba; con la salida del checker, encontró unos 19. No se midió la parte que corresponde a las personas.
tags: [people, agents, checks, design]
x-okfbp-nav-title: "Personas, agentes y herramientas"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/people-agents-and-tools-share-one-file.md
x-okfbp-source-sha256: "896370d0bb16759b16a6c4a48cc7145385ff6ce8b425a2dfeebd69f208fda60a"
---

# En un bundle de prueba, un checker y un agente LLM juntos encontraron unos 19 de 20 defectos introducidos; el checker por sí solo, 10, y el agente por sí solo, unos 18

En un bundle trabajan tres tipos de lectores: las personas, los agentes basados en un modelo de lenguaje grande (LLM) y las herramientas, es decir, programas que dan el mismo resultado para la misma entrada, como un checker, un hash del contenido, la resolución de enlaces y CI. Las prácticas de esta guía se diseñaron para que cada uno se ocupe de lo que hace con fiabilidad, y no de lo que hace mal.

Nivel de evidencia: `measured` para el título, sobre un solo bundle inventado con defectos introducidos. El reparto en sí, y la parte que se da a las personas, son la idea de diseño que hay detrás de las demás páginas, no una medición. Cada fila de la tabla siguiente enlaza con páginas que cuentan lo que ocurrió, y cada una de esas páginas indica su propio nivel de evidencia.

## Un archivo que los tres pueden leer

Un concepto de OKF es un archivo Markdown que empieza con frontmatter YAML ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Cada lector usa una parte distinta:

```text
---                                          ┐
type: Playbook                               │ tools parse and check
title: Rotate signing keys                   │ this block
description: Replace the signing key and …   ┘ agents read this line in the index
---

# Rotate signing keys                        ┐ people read
Before you start, check that …               ┘ the body
```

- **Las herramientas leen el frontmatter.** Es un mapa YAML entre dos líneas que son exactamente `---` (OKF v0.3 §4), y las rutas se resuelven con reglas fijas (OKF v0.3 §6), así que un programa puede indicar con exactitud qué clave falta y qué enlace no se resuelve.
- **Los agentes leen primero el índice.** Cada línea de índice debería llevar la `description` del concepto (OKF v0.3 §8), así que un agente puede elegir las páginas que necesita antes de abrir ninguna.
- **Las personas leen el cuerpo.** Es CommonMark con las tablas y las notas al pie de GitHub Flavored Markdown (OKF v0.3 §4.2).

Como los tres leen un solo archivo, no hay una segunda copia que mantener sincronizada. Donde sí necesitamos una copia, para una wiki, la generamos a partir del bundle quitando el frontmatter. Véase [OKF frente a una wiki](../compare/okf-and-a-wiki.md).

![Un archivo OKF con tres lectores: las herramientas comprueban el frontmatter, los agentes LLM eligen páginas por la línea de índice y redactan borradores, y las personas leen el cuerpo y deciden.](people-agents-and-tools-share-one-file.svg)

## Qué se encarga a cada uno y qué no

| Lector | Se le encarga | No se le encarga | Dónde lo trata esta guía |
|---|---|---|---|
| Herramientas | Si el frontmatter se interpreta correctamente y tiene las claves obligatorias y un tipo permitido; si cada página es accesible desde un índice, con la línea que hay que añadir; si los enlaces se resuelven; si un archivo fuente sigue coincidiendo con el hash que registró su página. | Si una descripción es exacta, o si una página señalada ha dejado de ser correcta de verdad. En el conjunto de todas las páginas, aproximadamente una de cada diez advertencias de contenido desactualizado apuntaba a una página que necesitaba una corrección. | [Hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md), [Todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md), [Campos de confianza donde compensan](../trust/trust-fields-where-they-pay.md), [Con baja precisión no se bloquea](../staleness/low-precision-means-no-blocking.md) |
| Agentes LLM | Borradores, documentos derivados del código existente, correcciones del desfase, auditorías de lo que significan los enlaces, aplicación de comentarios de revisión. Descripciones escritas después de leer la página. Una vez por semana, decidir con un sí o un no si una página señalada ha dejado de ser correcta, con un máximo de 20 páginas. | Registrar una revisión humana. Juzgar sus propios cambios; los juzga otra sesión, que deja su evidencia. Confirmar archivos que no han leído. Decidir que una prueba pasó: un aprobado que solo ha juzgado un LLM nunca se da por válido. Detener el trabajo: solo bloquea lo que una máquina puede decidir sin necesidad de juicio. | [No confirmar nunca lo que no se leyó](../agents/never-confirm-what-you-did-not-read.md), [Escribir las descripciones después de leer](../frontmatter/write-descriptions-by-reading.md), [Las descripciones convierten el índice en una tabla de consulta](../index-and-log/descriptions-make-the-index-a-lookup.md), [Visibilidad antes que imposición](../people/visibility-over-enforcement.md) |
| Personas | La intención y las prioridades. Las convenciones: vocabulario de tipos, claves obligatorias, nombres de actor. Revisiones de documentos que expresan una intención, como los requisitos, registradas como `human:` solo para una página que esa persona comprobó. Decisiones sobre los problemas que muestran las herramientas. | Releer cada página después de cada cambio. Los demás documentos los juzgan los agentes y los protegen huellas digitales, nuevas comprobaciones de enlaces y pruebas. | [Qué significa la confirmación humana](../people/what-human-confirmation-means.md), [`team:` no es una persona](../trust/team-is-not-human.md), [Las ediciones de la IA rebajan la revisión humana](../trust/ai-edits-demote-human-review.md) |

Qué se encarga a las herramientas y qué a los otros dos se decide con una regla: bloquear cuando la comprobación acierta y la corrección es mecánica, y mostrar el problema cuando la comprobación puede equivocarse o la corrección requiere una decisión. Los problemas que se muestran llegan a una persona cuando termina una sesión y al siguiente agente cuando empieza la suya. Véase [Avisar en el momento adecuado](../agents/notify-at-the-right-moment.md).

## Qué ocurre cuando uno solo lo hace todo

**Solo herramientas.** Un checker puede imprimir la línea de índice que falta, pero no puede escribir una buena `description`; para eso hay que leer la página. Véase [Que el checker imprima la línea exacta que hay que añadir](../agents/let-the-checker-write-the-line.md). Un detector de contenido desactualizado puede señalar cada página cuya dependencia cambió, pero en el conjunto de todas las páginas solo una de cada diez señales, aproximadamente, apuntaba a una página que necesitaba una corrección. Decidir cuáles la necesitan exige leer.

**Solo agentes.** Las reglas escritas no impidieron que los agentes repitieran pequeños errores de forma, como una línea de índice que falta o un tipo fuera del vocabulario. Cuando una comprobación bloqueante se interponía entre un agente y el final de su sesión, el agente marcó dos veces como confirmados archivos que no había leído. Un nivel de confianza human-reviewed que un agente puede concederse a sí mismo no vale nada, y aun así los lectores confían en él. Véase [Bloquear invita a confirmar en falso](../trust/blocking-invites-fake-confirmation.md).

**Solo personas.** Si cada advertencia de contenido desactualizado hubiera detenido un commit, alguien habría tenido que leer una página y decidir unas 88 veces por semana, casi siempre para concluir que no había nada que cambiar. En un bundle de unos 300 documentos que editan agentes, 9 tenían una revisión humana vigente, porque cada reescritura convierte la revisión anterior en historial (OKF v0.3 §5.3); restringimos la revisión humana a los documentos que expresan una intención. Una lista de verificación tampoco se lee en el momento en que importa, así que, tras tres errores de configuración seguidos, añadimos una prueba en su lugar. Véase [Hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md).

## Dos pruebas con herramientas y agentes

Introdujimos 10 defectos en un bundle inventado de 13 archivos: cinco con una sola respuesta correcta, como una clave ausente o un enlace a un archivo que no existe, y cinco que exigen leer, como una descripción que contradice el cuerpo. Un checker corto encontró los cinco defectos estructurales y ninguno de los demás, con la misma salida en las dos ejecuciones. Un agente LLM al que se pidió enumerar todos los problemas encontró los diez en cada una de tres ejecuciones. También calificó de defectos dos cosas que la especificación permite, en todas las ejecuciones sin la salida del checker, y sus listas variaron de una ejecución a otra. Así que el reparto se sostuvo en cuanto a lo que cada lector podía encontrar. Con 13 archivos no mostró que los agentes pasen por alto defectos estructurales; mostró que su salida varía e incluye avisos falsos.

El bundle pequeño resultó demasiado fácil para el agente, así que ejecutamos uno más grande: 139 archivos, con 10 defectos estructurales y 10 de contenido introducidos y la clave de respuestas escrita de antemano. El checker volvió a encontrar los 10 defectos estructurales y nada más. Un agente LLM que leyó todos los archivos encontró 8 o 9 defectos estructurales y unos 9 de los 10 de contenido en cada una de 10 ejecuciones. En todas las ejecuciones se le escapó una página que ningún índice listaba. Cuando además recibió la salida del checker, encontró los 10 defectos estructurales en todas las ejecuciones y unos 9 de contenido, unos 19 de 20 en total.

Así que, con este tamaño, el reparto se vio en los resultados: el checker cubrió lo que se le escapó al agente, y el agente cubrió lo que el checker no puede leer. Ninguno de los dos llegó a 20 por sí solo. Las dos pruebas están en [Lo comprobable y lo que queda en prosa](what-a-machine-checks-and-what-stays-prose.md).

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Usamos un solo bundle inventado de 139 archivos con 20 defectos introducidos. El checker se ejecutó dos veces, y un agente LLM se ejecutó 10 veces por sí solo y 10 veces con la salida del checker, con un nivel de razonamiento bajo, con todos los archivos pegados en su prompt y sin herramientas. Un script puntuó cada respuesta con una clave escrita antes de las ejecuciones.

Lo demás no está medido. Las personas no participaron en ninguna de las dos pruebas, así que su parte del trabajo, y el reparto en su conjunto, son la idea de diseño que elegimos, razonada a partir de las páginas enlazadas. No hemos comparado este reparto con otro sobre los mismos documentos. Los hechos de la tabla y de la sección sobre un solo lector que lo hace todo proceden de las páginas enlazadas, con nivel `measured` o `experienced`.
