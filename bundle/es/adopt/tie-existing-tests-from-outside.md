---
type: Practice
title: Ligar desde fuera las pruebas, convenciones y números que ya existen, y dejar que lo existente gane en un choque
description: En un código que ya tiene pruebas, reglas de la casa y registros numerados, no conviene reescribirlos para que encajen con los documentos. Los documentos apuntan a las pruebas por su ubicación, el bundle usa una carpeta aparte y un prefijo de ID distinto, y cuando los dos chocan se conserva lo que había y se escribe el motivo.
tags: [adoption, brownfield, tests, identifiers]
x-okfbp-nav-title: "Ligar desde fuera las pruebas"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/tie-existing-tests-from-outside.md
x-okfbp-source-sha256: "64de5458c06f43ea919f6d415d7386463a83134277b601245ae7f08059c1fb35"
---

# Ligar desde fuera las pruebas, convenciones y números que ya existen, y dejar que lo existente gane en un choque

Un código que llega nuevo a OKF ya tiene pruebas, reglas de contribución y registros numerados. Los documentos llegan después y deben encajar a su alrededor. Conviene cambiar el bundle y las herramientas, no lo que había: ligar las pruebas a los documentos desde el lado de los documentos, mantener los ID y las carpetas propios lejos de los que ya están en uso y, cuando una regla del repositorio y una del bundle discrepan, seguir la del repositorio y anotar el motivo.

## Qué esperábamos

Vimos venir cuatro choques antes de escribir el primer documento y dispusimos todo para evitarlos. Ninguno nos había ocurrido cuando escribimos esta página, así que no podemos decir cuánto habría costado cada uno.

- **Reescribir las pruebas para que lleven ID.** Añadir un ID de requisito al nombre o al archivo de cada prueba modifica código que pertenece a otras personas y que leen otras herramientas.
- **Un prefijo de ID que ya significa algo.** Los registros del código se citaban en comentarios y mensajes de commit con números del estilo `DEC-0017`. Un segundo tipo de registro con el mismo prefijo daría dos significados a una misma cadena.
- **Una regla del repositorio que discrepa de una regla del bundle.** Una guía de contribución o un archivo de instrucciones para agentes ya dicen cómo nombrar, ubicar y revisar las cosas.
- **Mezclar el bundle en una carpeta con otras reglas.** Los documentos que describen el sistema y las notas que gobiernan el repositorio tienen responsables distintos, y una carpeta compartida desdibuja cuál es cuál.

## Qué hicimos

- **Dejar las pruebas como están y ligarlas desde el documento.** Un diseño de pruebas del bundle apunta a la prueba por su ubicación. Donde la prueba sea difícil de tocar, los ID se guardan en un archivo de correspondencias fuera de las pruebas o, si una etiqueta es inevitable, en un comentario. No se renombran las pruebas.
- **Leer las pruebas sin ligar como una lista de pistas.** Una prueba a la que ningún documento apunta puede comprobar un requisito que nadie escribió. Esa lista se trata como preguntas para una persona.
- **Clasificar el nivel según lo que llama la prueba.** Una prueba que llama directamente a una interfaz es una prueba de función. Si a todo un nivel le faltan por completo las pruebas, como las de sistema, la laguna se deja a la vista en lugar de reetiquetar pruebas para llenarla.
- **Mantener el bundle en su propia carpeta.** El nuestro está en un directorio dedicado, aparte de los documentos del propio repositorio.
- **No reutilizar un prefijo.** Nuestra configuración no tiene entrada para los registros de decisión, con un comentario que explica por qué: los registros numerados del repositorio son la fuente de verdad de las decisiones.
- **Cuando chocan una regla de la casa y una del bundle, gana la de la casa.** El motivo se escribe junto a la elección, en la configuración o en un registro de decisión.

El comentario en la configuración es lo más barato:

```yaml
bundle: docs/knowledge      # separate from the repository's own docs/
types:
  # no "decision" type: decisions are numbered DEC-nnnn in docs/records/,
  # cited from code and commits. That folder stays the source of truth.
```

## Qué cuesta y cuándo no hacerlo

- **Enlaces más débiles.** Una ubicación puede quedar obsoleta si se renombra un archivo de pruebas, y un ID en el nombre de la prueba lo habría resistido. Los enlaces se comprueban como cualquier otro.
- **Lagunas en la trazabilidad.** La herramienta solo ve las pruebas ligadas. En el bundle del repositorio del que sale esta página, 339 de 849 archivos de pruebas no están ligados a ningún diseño de pruebas. No los hemos leído, así que no sabemos cuántos comprueban un requisito que nadie escribió.
- **No hace falta en un repositorio nuevo.** Si las pruebas y los documentos empiezan a la vez, los ID van en las pruebas desde el primer commit.

## Cómo lo sabemos

Previsto (`anticipated`). Razonamos sobre estos choques antes de añadir ningún documento y fijamos las elecciones anteriores para evitarlos. No probamos la alternativa de renombrar las pruebas, así que no podemos decir cuánto habría costado.

Dos partes las medimos más tarde. Ligar desde fuera funciona a este tamaño: 133 documentos de diseño de pruebas llevan unas 860 ubicaciones de pruebas y ligan 510 de 849 archivos de pruebas sin renombrar ninguna prueba. Solo 34 archivos de pruebas contienen alguna cadena con la forma de un ID del bundle, y varios de ellos son datos de prueba, no vínculos; no los clasificamos todos. La reutilización del prefijo sí la probamos, en una copia desechable: con el prefijo de decisión antiguo activado y los registros copiados dentro, la herramienta leyó 114 menciones existentes en 59 documentos como si nombraran sus propias copias. Los detalles están en la página enlazada abajo. Los recuentos salen de la salida de estado de nuestra herramienta en un día. Para el lado de la numeración y de las rutas del mismo problema, véanse [Mientras los originales sigan en su sitio, apuntar a los registros citados por número en lugar de copiarlos](dont-copy-what-is-already-cited.md) y [Conservar los nombres y las ubicaciones de los archivos al migrar](keep-paths-stable.md).
