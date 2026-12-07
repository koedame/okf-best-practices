---
type: Practice
title: "Los documentos poco detallados reciben avisos informativos de desfase, no advertencias"
description: "Cuando cubrimos unos 720 archivos sin documentar con resúmenes de módulo poco detallados, unos 540 de ellos habían cambiado unas 2100 veces en los 30 días anteriores. Al reproducir las dos semanas siguientes, vimos que las advertencias de desfase habrían pedido una nueva revisión a unas 7 de cada 10 tareas, y que solo alrededor del 2 % de esas revisiones iba acompañado de una edición del resumen, así que el desfase de los documentos poco detallados es informativo y solo bloquean las páginas de diseño detalladas."
tags: [staleness, drift, granularity]
x-okfbp-nav-title: "Documentos poco detallados y avisos"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/coarse-documents-coarse-alerts.md
x-okfbp-source-sha256: "d1a54d41de8a3b2a59f319c6e7fba7d7e187bdf45aa38790d040ff9c38f869e3"
---

# Los documentos poco detallados reciben avisos informativos de desfase, no advertencias

Cuando cambia el código que describe un documento, la alerta debe estar a la altura del nivel de detalle del documento. Un resumen de una página sobre un área funcional no queda incorrecto cada vez que cambia un archivo de esa área. Si avisa en cada cambio, cada tarea carga con una revisión más que casi nunca encuentra nada.

## Qué ocurrió

Queríamos que la documentación cubriera todo nuestro código, no solo las partes ya descritas. Nuestra herramienta de trazabilidad registra, para cada documento, una huella digital del código que describe, e informa de desfase cuando ese código cambia. La mayor parte del código no tenía documento. Documentarlo todo con detalle de una sola vez no estaba a nuestro alcance, así que escribimos resúmenes de módulo poco detallados: uno por área funcional, que enuncia su responsabilidad, sus puntos de entrada, sus límites y sus dependencias.

Antes de activar el desfase para esos resúmenes, medimos con qué frecuencia cambiaba su código. De unos 720 archivos que no tenían documento, unos 540 habían cambiado en los últimos 30 días, unos 2100 cambios en total. Si el desfase hubiera sido una advertencia, la mayoría de las tareas que tocaran el código habrían tenido que releer un resumen y confirmarlo, con el consiguiente gasto de tiempo de las personas y de tokens de los agentes en una página que casi nunca necesitaba una edición.

Tras dos semanas con los resúmenes en uso, reprodujimos la rama principal para ver cuánto habrían costado las advertencias. Unos 1500 commits cambiaron código. Unos 850 de ellos (el 56 %) tocaron un archivo del que era dueño un resumen; procedían de unas 580 tareas, el 71 % de las aproximadamente 810 que había detrás de esos commits. Contando una revisión por resumen y por commit, son unas 2600 revisiones en dos semanas. Solo en unas 50 de ellas, el 1,9 %, el mismo commit cambió el texto del resumen. En el conjunto de las dos semanas, el texto de los resúmenes cambió unas 100 veces, alrededor del 4 % de las revisiones que habría pedido una advertencia.

## Qué hicimos

Fijamos la alerta según el tipo de documento:

| Documento | Nivel de detalle | Desfase cuando cambia su código | Cuándo se actualiza |
|---|---|---|---|
| Página de diseño | Ligada a archivos de configuración concretos | Error: la comprobación falla y se detienen las integraciones | Cada vez que cambia un archivo descrito |
| Resumen de módulo | Una página por área funcional | Información: aparece en un informe, nada se detiene | Cuando cambian la responsabilidad, los puntos de entrada, los límites o las dependencias |

En la configuración de la herramienta basta una línea por comprobación:

```yaml
drift_alerts:
  design_pages: fail       # detailed design pages
  area_overviews: report   # coarse module overviews
```

La lista informativa sigue disponible para quien quiera revisar el desfase a propósito, por ejemplo antes de un cambio mayor en un área.

Además, para decidir cuánto procedimiento de documentación necesita un cambio, preguntamos antes a la herramienta qué documentos son dueños de los archivos:

```text
$ trace owners src/billing/export.py
owner: overview/billing  module overview (coarse)
detailed documents: none
```

Si el único dueño es un resumen poco detallado, el agente sigue adelante sin cargar las instrucciones completas de la herramienta, que ocupan unos 32 KB. Si un documento detallado es dueño de los archivos, sigue el procedimiento de cambio completo de ese documento.

## Qué costó y cuándo no conviene hacerlo

Ahora un resumen poco detallado puede desfasarse sin que nadie reciba un aviso en ese momento. Ese es el precio, y lo aceptamos porque un resumen enuncia solo lo que cambia poco, y porque la lista informativa mantiene el desfase visible para quien la mire.

No conviene bajar la alerta en documentos que hacen afirmaciones precisas: ajustes, límites, interfaces o cualquier cosa que quien lee vaya a aplicar sin abrir el código. Esos necesitan la comprobación estricta. Si el código cambia despacio, quizá se puedan permitir advertencias en todos los documentos, y se puede prescindir de la separación.

Las huellas digitales en el frontmatter también se convierten en estado compartido cuando varios agentes trabajan en una misma copia de trabajo. Dejar los documentos poco detallados sin huellas digitales de revisión redujo también ese problema (véase [Varios agentes en paralelo en una misma copia de trabajo compiten por las mismas huellas digitales](../agents/parallel-agents-share-one-bundle.md)). Para saber por dónde empezar con la documentación detallada, véase [Empezar donde hay cambios](../adopt/start-where-change-happens.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`. Lo medimos reproduciendo el historial, no ejecutando la advertencia. Los primeros recuentos se hicieron antes de elegir el nivel de alerta: unos 720 archivos sin documentar, unos 540 de ellos cambiados, unos 2100 cambios en 30 días, en un solo repositorio. Dos semanas después de introducir los resúmenes, reprodujimos todos los commits de la rama principal de ese periodo, unos 3200, y en cada commit tomamos los archivos de los que era dueño cada resumen en ese momento. Contamos los commits y las tareas que tocaron un archivo con dueño, las revisiones que habría provocado una advertencia y cuántos de esos commits editaron también el texto del resumen.

Hay dos límites. Una edición en el mismo commit hace las veces de «la revisión encontró algo»: nadie hizo de verdad las revisiones, así que no podemos decir cuántas habrían terminado en «no hace falta ningún cambio». Y no medimos el tiempo ni los tokens que cuesta una revisión. Las proporciones dependen de lo rápido que cambie el código y del tamaño de las áreas de los resúmenes.
