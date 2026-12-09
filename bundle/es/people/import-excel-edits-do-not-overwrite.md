---
type: Practice
title: Incorporar las ediciones de una hoja de cálculo mediante una importación que nunca sobrescribe
description: Los revisores editarán los documentos en una hoja de cálculo se les permita o no. Conviene exportar las filas con una huella digital oculta de lo exportado, importar solo las diferencias, no sobrescribir nunca una fila que también cambió en el documento y devolver a una persona las filas eliminadas y las columnas desconocidas.
tags: [people, review, spreadsheets]
x-okfbp-nav-title: "Ediciones de hoja sin sobrescribir"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/import-excel-edits-do-not-overwrite.md
x-okfbp-source-sha256: "361c58144629ad4730d0c267d62b0fcb27daf20d168313db0ac24ecc9895ac7e"
---

# Incorporar las ediciones de una hoja de cálculo mediante una importación que nunca sobrescribe

Muchos revisores quieren leer y corregir requisitos y listas de pruebas en una hoja de cálculo como Excel, no en Markdown. Prohibirlo suele no funcionar. Conviene darle a la hoja una vía de entrada, mantener los documentos Markdown como fuente de verdad y tratar la hoja como un lugar temporal de edición.

## El problema

Una exportación a hoja de cálculo es una copia. Mientras un revisor trabaja en ella un día o una semana, los documentos de los que salió siguen cambiando. Una importación ingenua, que escribe de vuelta todas las filas, descarta en silencio lo que cambió mientras tanto en los documentos. Una fila que el revisor borró puede ser una eliminación deliberada o un clic equivocado, y una importación que elimina el documento no distingue una cosa de la otra.

## Qué decidimos

Nuestra herramienta de trazabilidad exporta e importa hojas de cálculo con estas reglas. La herramienta hace la comparación; un agente LLM o una persona decide qué vuelve a los documentos.

- **Registrar lo exportado.** Cada fila exportada lleva una columna oculta con una huella digital, y una hoja oculta guarda el contenido tal como estaba al exportar.
- **Importar solo las diferencias.** La importación compara cada fila con su contenido registrado en el momento de la exportación e informa solo de las celdas que cambiaron. Después, un agente o una persona cambia los documentos a partir de ese informe.
- **No sobrescribir nunca una fila que cambió en los dos lados.** Si el documento también cambió después de la exportación, la fila se marca como conflicto y no se escribe nada. Alguien compara tres versiones: la exportación, la fila de la hoja y el documento actual.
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
- **Importar dos veces el mismo libro.** La guía de nuestra herramienta dice que no se haga, pero no encontramos código que registre qué libros ya se importaron, así que hoy lo cumple una persona. Si se añade esta vía, conviene registrarlo.
- **No compensa si nadie revisa en una hoja de cálculo.** Si los revisores leen Markdown o un pull request, se puede omitir.

## Cómo lo sabemos

Razonado (`reasoned`). Fijamos estas reglas a partir de lo que es una exportación a hoja de cálculo, y leímos el código del importador y sus pruebas: cubren los conflictos, los documentos eliminados y las columnas u hojas desconocidas. No encontramos ningún registro de que se importara un libro en nuestro propio trabajo, así que no hemos visto usar esta vía, y no medimos con qué frecuencia editan los revisores en hojas de cálculo ni si la importación evitó ediciones perdidas.
