---
type: Concept
title: Los plazos y los hitos no tenían campo, así que un proyecto los guardó en una nota
description: "Un proyecto reescribió su plan dos veces en un día hasta dejarlo en una primera versión aproximada y una lista del trabajo aplazado con plazos, y enumeró 7 cosas que ni OKF ni su herramienta podían expresar. Las fechas, los hitos y el «ahora no, pero para entonces» acabaron en una nota, una fase personalizada y el gestor de incidencias."
tags: [limits, planning, frontmatter]
x-okfbp-nav-title: "Plazos e hitos sin campo"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/deadlines-have-no-field.md
x-okfbp-source-sha256: "4d41d9ddf3111e4dd0e528e046dc0c9402de8b2aae27e3f7502c8edf8322017a"
---

# Los plazos y los hitos no tenían campo, así que un proyecto los guardó en una nota

Un bundle de OKF puede decir qué es un documento, de dónde procede y cuándo hay que volver a comprobarlo. No tiene dónde decir para cuándo vence algo. Uno de nuestros bundles de proyecto lo necesitaba, no encontró ningún campo ni en la especificación ni en su herramienta y anotó lo que faltaba.

En cuanto a la afirmación de su título, esta página es `measured`. Pusimos fechas ya vencidas a páginas de prueba de cuatro maneras y les pasamos un validador oficial y nuestro checker, y buscamos fechas de vencimiento en unos 25 bundles. Las cifras están en «Cómo lo sabemos».

## Qué ocurrió

Un proyecto reescribió su hoja de ruta dos veces en un mismo día, en commits de 29 y 39 archivos. Un plan en tres etapas se convirtió en una primera versión aproximada más una lista del trabajo aplazado hasta después de ella, cada fila con un plazo. Los requisitos que no tenían que estar en la primera versión se sacaron de ella: 23 elementos de un conjunto de requisitos de referencia se enviaron a una fase posterior.

El proyecto escribió además una nota con lo que no podía expresar en el bundle:

1. **Un plazo.** Los elementos aplazados podían nombrar una fase posterior, pero no una fecha ni un plazo contado desde un suceso, como 14 días después de la publicación.
2. **La propia lista.** Ningún tipo de documento ni ninguna clave contenía un elemento aplazado con su motivo, su plazo, su estado y el número de veces que se había pospuesto, así que ninguna comprobación podía encontrar una fila vencida, una fila sin motivo o un segundo aplazamiento.
3. **«Ahora no, pero para entonces» en un requisito.** La prioridad describía solo la iteración en curso. Si un requisito se marcaba como algo que el proyecto no haría, dejaba de contar para el conjunto de referencia, así que las filas de la lista no se escribieron como requisitos.
4. **Si un requisito se puede deshacer.** Había una etiqueta libre para ello, pero ninguna clave, y nada comprobaba que un requisito así siguiera en «must» y fuera de la lista.
5. **Un hallazgo de revisión pasado a la lista.** El registro de revisión no tenía ningún campo para «aplazado a la lista».
6. **Qué mira la comprobación de publicación.** Contaba solo los requisitos verificados, no la lista de comprobación legal ni la decisión del responsable de publicar.
7. **Cualquier cosa que ocurra el día señalado.** La herramienta no envía ningún aviso cuando llega una fecha.

## Qué dice la especificación

Las claves de tiempo de OKF son `generated.at`, `verified[].at`, `stale_after`, `sources[].last_modified` y `usage_window` (OKF v0.3 §5). Ninguna es una fecha de vencimiento. `stale_after` es la más cercana: marca cuándo una persona o un proceso debe volver a comprobar el contenido, y desactualizado no significa falso (OKF v0.3 §5.5). `status` tiene tres valores, `draft`, `stable` y `deprecated` (OKF v0.3 §5.4), sin nada para planificado, aplazado o vencido. Una clave `x-` podría contener una fecha (OKF v0.3 §4.1), pero una herramienta genérica no haría nada con ella.

## Qué añadimos

El proyecto cambió los nombres de sus fases, cosa que la herramienta permite, de cuatro fases predeterminadas a tres, y añadió una fase final propia, `cleared`, como lugar al que van los elementos aplazados. Los plazos y los retrasos se quedaron fuera de la herramienta, en una tabla de la nota y en incidencias. El recordatorio del plazo vino de la función de espera del gestor de incidencias, no del bundle.

## Qué cuesta y cuándo no conviene hacerlo

La comprobación de publicación sigue diciendo que el proyecto no puede publicar: 8 de sus 16 requisitos de publicación están sin verificar. No puede ver la lista, la lista de comprobación legal ni la decisión del responsable, así que una persona tiene que leer la nota para saber cuánto falta para la publicación. Las fases son un acuerdo fuera de la herramienta, y nada avisa cuando vence un plazo.

Si hacen falta plazos ya, el reparto de este proyecto es una forma de hacerlo: el plan y sus motivos en una nota del bundle, y las fechas y los recordatorios en el gestor de incidencias.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título: no hay ningún campo que actúe sobre una fecha de vencimiento, y las fechas de vencimiento acaban en notas. Antes de medir, anotamos qué contaría en contra: que un validador o un checker avisara de que ha pasado la fecha en una clave de vencimiento, o que algún bundle guardara fechas de vencimiento en el frontmatter.

Escribimos un bundle de prueba con cuatro páginas, cada una con una fecha que ya había pasado, y ejecutamos el validador oficial y nuestro checker.

| Cómo se escribió la fecha | Validador oficial | Nuestro checker |
|---|---|---|
| Una clave `due` | «clave de extensión sin el prefijo x-» | nada |
| Una clave `x-` para la fecha de vencimiento | nada | nada |
| `stale_after` | «el concepto está desactualizado» | «pasó stale_after; volver a comprobar» |
| `status: deferred` | «status es draft, stable o deprecated» | lo mismo |

Ninguna de las dos herramientas dijo que hubiera pasado una fecha de vencimiento. `stale_after` sí se señaló, pero como fecha para volver a comprobar el contenido, no como fecha para terminar el trabajo. Desde que el proyecto escribió su nota, nuestro checker ha ganado dos fechas sobre las que actúa: el día de cierre de una respuesta provisional a una pregunta abierta y la fecha de fin de una prueba en cuarentena. Ninguna de las dos guarda un plazo para el trabajo aplazado.

Después buscamos en unos 25 bundles. Ninguna página tiene una clave de vencimiento en su frontmatter. En otros 3 bundles encontramos una fecha para la que algo debe ocurrir, escrita en la prosa de una nota: un vencimiento que hay que renovar, la fecha de fin de un token y una lista de excepciones con fechas de fin. Cada comprobación se ejecutó una vez y da el mismo resultado cada vez.

Los 7 elementos de arriba son la lista del propio proyecto, que leímos. También leímos los dos commits que reescribieron el plan y la salida del estado y del checker de la herramienta en un momento dado. No hemos construido ningún campo para plazos ni hemos probado uno.
