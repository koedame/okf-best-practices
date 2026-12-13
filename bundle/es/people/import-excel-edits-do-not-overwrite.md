---
type: Practice
title: Incorporar las ediciones de una hoja de cálculo mediante una importación que nunca sobrescribe
description: "Los revisores editarán los documentos en una hoja de cálculo se les permita o no. Conviene exportar las filas con una huella digital oculta de cada columna que la hoja puede cambiar, importar solo las diferencias, no escribir nunca una fila que también cambió en el documento y devolver a una persona las filas eliminadas y las columnas desconocidas. En 72 idas y vueltas reproducidas, escribir de vuelta todas las filas habría sobrescrito el 12 % de las filas al cabo de un día y el 62 % al cabo de dos semanas."
tags: [people, review, spreadsheets]
x-okfbp-nav-title: "Ediciones de hoja sin sobrescribir"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/import-excel-edits-do-not-overwrite.md
x-okfbp-source-sha256: "17a797d23ba333d393f1b1c32c07bf6beccefaaa6279bc1915d1f20ff4a3b66c"
---

# Incorporar las ediciones de una hoja de cálculo mediante una importación que nunca sobrescribe

Muchos revisores quieren leer y corregir requisitos y listas de pruebas en una hoja de cálculo como Excel, no en Markdown. Prohibirlo suele no funcionar. Conviene darle a la hoja una vía de entrada, mantener los documentos Markdown como fuente de verdad y tratar la hoja como un lugar temporal de edición.

Esta página se basa en mediciones. Reprodujimos 72 idas y vueltas de hojas de cálculo sobre el historial de seis de nuestros bundles. Escribir de vuelta todas las filas habría sobrescrito el 30 % de las filas exportadas; la importación que se describe aquí sobrescribió un solo cambio, en una columna que su huella digital no cubría.

## El problema

Una exportación a hoja de cálculo es una copia. Mientras un revisor trabaja en ella un día o una semana, los documentos de los que salió siguen cambiando. Una importación ingenua, que escribe de vuelta todas las filas, descarta en silencio lo que cambió mientras tanto en los documentos. Una fila que el revisor borró puede ser una eliminación deliberada o un clic equivocado, y una importación que elimina el documento no distingue una cosa de la otra.

## Qué decidimos

Nuestra herramienta de trazabilidad exporta e importa hojas de cálculo con estas reglas. La herramienta hace la comparación; un agente LLM o una persona decide qué vuelve a los documentos.

- **Registrar lo exportado.** Cada fila exportada lleva una columna oculta con una huella digital, y una hoja oculta guarda el contenido tal como estaba al exportar.
- **Importar solo las diferencias.** La importación compara cada fila con su contenido registrado en el momento de la exportación e informa solo de las celdas que cambiaron. Después, un agente o una persona cambia los documentos a partir de ese informe.
- **No sobrescribir nunca una fila que cambió en los dos lados.** Si el documento también cambió después de la exportación, la fila se marca como conflicto y no se escribe nada. Alguien compara tres versiones: la exportación, la fila de la hoja y el documento actual.
- **Tomar la huella digital de cada columna que la hoja puede cambiar.** La huella digital decide qué cuenta como «cambiado en el documento». La nuestra cubría el título, la descripción y el cuerpo, pero no los enlaces ni el estado. Un documento cuyos enlaces o cuyo estado cambiaron después de la exportación no se marcó como conflicto.
- **Informar de las filas eliminadas, sin actuar sobre ellas.** Una fila que falta en la hoja pasa a una lista `removed`. Una persona la confirma antes de marcar el documento como obsoleto; véase [Cuando se sustituye una decisión, conservar el registro antiguo y marcarlo](supersede-dont-delete.md).
- **Conservar las columnas desconocidas.** Una columna que el exportador no escribió se devuelve como datos adicionales, no se descarta. Un revisor que añade una columna de «comentario» ha dicho algo.
- **Informar de las ediciones en campos que no les corresponden.** Si un revisor cambia un valor de confianza en la hoja, la importación lo enumera aparte. Que un revisor escriba «revisado» en una celda no es una confirmación humana de un documento; véase [Registrar una confirmación humana solo cuando esa persona haya comprobado ese documento](what-human-confirmation-means.md).
- **No subir la confianza al importar.** Un documento actualizado desde la hoja sigue sin confirmar hasta que una persona mira la diferencia.

Un informe de la importación tiene este aspecto:

```
sheet: requirements-review.xlsx   exported: 14 rows
changed:   REQ-0003 description; REQ-0007 priority
conflict:  REQ-0005 (document changed after export; not written)
removed:   REQ-0011 (row missing; document kept)
extra:     column "reviewer note" on 4 rows
```

## Qué cuesta y cuándo no hacerlo

- **Una segunda vía que mantener.** El exportador y el importador son código que hay que probar, y cada campo nuevo necesita una regla sobre lo que una hoja puede cambiar.
- **Los conflictos dan trabajo.** Cada conflicto necesita a una persona. Cuanto más tiempo está fuera una hoja, más filas entran en conflicto, así que conviene exportar poco e importar pronto.
- **Importar dos veces el mismo libro.** Una segunda importación vería como conflictos los cambios de la primera. Nuestra herramienta registra ahora cada libro que incorporó, por su momento de exportación, sus filas y sus celdas, y rechaza el mismo libro una segunda vez salvo que se fuerce. Lo probamos en una copia: la segunda importación no escribió nada.
- **No compensa si nadie revisa en una hoja de cálculo.** Si los revisores leen Markdown o un pull request, se puede omitir.

## Cómo lo sabemos

Nivel de evidencia: `measured`, reproduciendo el historial. Tomamos seis de nuestros bundles, tres puntos de partida en cada uno, y exportamos una hoja de revisión en cada punto de partida: 72 idas y vueltas y unas 18 600 filas exportadas. Un script hizo las ediciones del revisor: una fila de cada cinco recibió una descripción nueva, una de cada veinte perdió un enlace, se eliminó una fila y tres filas recibieron una nota en una columna nueva. Después llevamos los documentos a su estado real de 1, 3, 7 o 14 días más tarde y ejecutamos la importación. Calculamos por separado lo que había cambiado en cada lado, comparando las columnas editables.

| Tiempo que la hoja estuvo fuera | Filas que cambiaron entretanto en los documentos | Filas cambiadas en los dos lados | De ellas, marcadas como conflicto |
|---|---|---|---|
| 1 día | 11,6 % | 26 | 26 |
| 3 días | 16,2 % | 32 | 32 |
| 7 días | 30,1 % | 100 | 96 |
| 14 días | 61,6 % | 366 | 366 |

Una importación ingenua escribe de vuelta todas las filas de la segunda columna, así que pierde todos los cambios hechos entretanto en los documentos. La importación que se describe aquí solo escribió filas que no habían cambiado en los documentos, y solo las celdas que cambió el revisor. De unas 8600 celdas cambiadas en los documentos, sobrescribió una: una lista de enlaces que cambió en los dos lados. Las cuatro filas que no marcó como conflicto solo habían cambiado en sus enlaces o en su estado, que su huella digital no cubría. No marcó como conflicto nada que no hubiera cambiado. En las 72 idas y vueltas informó de la fila eliminada en lugar de eliminar el documento, y todas las notas de las filas que quedaban volvieron como datos adicionales.

Las ediciones del revisor las hizo un script, así que el número de filas cambiadas en los dos lados depende de que eligiéramos una de cada cinco. La pérdida de la importación ingenua no depende de ello. Los bundles cambiaban deprisa en los periodos que tomamos, algunos en plena migración, así que con un conjunto de documentos más tranquilo una importación ingenua perderá menos. Seguimos sin ver a un revisor usar esta vía, y no hemos medido con qué frecuencia editan los revisores en hojas de cálculo. Las cifras de otros equipos pueden ser distintas.
