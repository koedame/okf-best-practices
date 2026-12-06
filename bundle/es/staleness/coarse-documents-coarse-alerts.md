---
type: Practice
title: "Los documentos poco detallados reciben avisos informativos de desfase, no advertencias"
description: "Cuando cubrimos unos 720 archivos sin documentar con resúmenes de módulo poco detallados, unos 540 de ellos habían cambiado unas 2100 veces en los 30 días anteriores. Informar de cada cambio como desfase habría añadido una nueva revisión a casi todas las tareas, así que el desfase de los documentos poco detallados es informativo y solo bloquean las páginas de diseño detalladas."
tags: [staleness, drift, granularity]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/coarse-documents-coarse-alerts.md
x-okfbp-source-sha256: "9656b11d7bb4ba99df64a390843b619146c7056d6d9b6e1fa13a94bb146d4e2a"
---

# Los documentos poco detallados reciben avisos informativos de desfase, no advertencias

La alerta que da un documento cuando cambia su código debe corresponder a su nivel de detalle. Un resumen de una página sobre un área funcional no queda incorrecto cada vez que cambia un archivo de esa área. Si avisa en cada cambio, cada tarea carga con una revisión más que casi nunca encuentra nada.

## Qué ocurrió

Queríamos que la documentación cubriera todo nuestro código, no solo las partes ya descritas. Nuestra herramienta de trazabilidad registra, para cada documento, una huella digital del código que describe, e informa de desfase cuando ese código cambia. La mayor parte del código no tenía documento. Documentarlo todo con detalle de una sola vez no estaba a nuestro alcance, así que escribimos resúmenes de módulo poco detallados: uno por área funcional, que enuncia su responsabilidad, sus puntos de entrada, sus límites y sus dependencias.

Antes de activar el desfase para esos resúmenes, medimos con qué frecuencia cambiaba su código. De unos 720 archivos que no tenían documento, unos 540 habían cambiado en los últimos 30 días, unos 2100 cambios en total. Si el desfase hubiera sido una advertencia, casi todas las tareas que tocaran el código habrían tenido que releer un resumen y confirmarlo, con el consiguiente gasto de tiempo de las personas y de tokens de los agentes en una página que casi nunca necesitaba una edición.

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

Ahora un resumen poco detallado puede desfasarse sin que nadie reciba un aviso en el momento en que ocurre. Ese es el precio. Lo aceptamos porque un resumen enuncia solo lo que cambia poco, y porque la lista informativa mantiene el desfase visible para quien la mire.

No conviene bajar la alerta en documentos que hacen afirmaciones precisas: ajustes, límites, interfaces o cualquier cosa que quien lee vaya a aplicar sin abrir el código. Esos necesitan la comprobación estricta. Si el código cambia despacio, quizá se puedan permitir advertencias en todos los documentos, y se puede prescindir de la separación.

Las huellas digitales en el frontmatter también se convierten en estado compartido cuando varios agentes trabajan en una misma copia de trabajo. Al no poner huellas digitales de revisión en los documentos poco detallados, también se redujo ese problema (véase [Varios agentes en paralelo en una misma copia de trabajo compiten por las mismas huellas digitales](../agents/parallel-agents-share-one-bundle.md)). Para saber por dónde empezar con la documentación detallada, véase [Empezar donde hay cambios](../adopt/start-where-change-happens.md).

## Cómo lo sabemos

Nivel de evidencia: `anticipated`. Los recuentos de cambios sí se midieron: unos 720 archivos sin documentar, unos 540 de ellos cambiados, unos 2100 cambios en 30 días, en un solo repositorio. El costo de revisar en cada cambio es una previsión hecha a partir de esos recuentos. Dejamos como informativo el desfase de los documentos poco detallados antes de llegar a usarlo como advertencia, así que nunca asumimos ese costo y no podemos mostrar su magnitud.
