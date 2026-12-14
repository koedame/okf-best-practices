---
type: Practice
title: "Ligar desde fuera las pruebas existentes: 858 vínculos desde 133 documentos llegaron a 565 de 877 archivos de pruebas sin renombrar ninguna prueba, y 1 había quedado desactualizado"
description: En un código que ya tenía pruebas, 133 documentos de diseño de pruebas ligaron 858 ubicaciones de pruebas, que abarcaban 565 de 877 archivos de pruebas, sin renombrar ninguna prueba, y 1 ubicación había quedado desactualizada. Esperábamos que renombrar las pruebas rompiera lo que leen otras herramientas, pero solo 1 de los 167 nombres de prueba ligados se cita en algún otro sitio. Las reglas de la casa y los números existentes se conservan, y se escribe el motivo.
tags: [adoption, brownfield, tests, identifiers]
x-okfbp-nav-title: "Ligar desde fuera las pruebas"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/tie-existing-tests-from-outside.md
x-okfbp-source-sha256: "5bf7f99342346ee23f58023ef78712b01bb63324e792194e3e481efd9c02589a"
---

# Ligar desde fuera las pruebas existentes: 858 vínculos desde 133 documentos llegaron a 565 de 877 archivos de pruebas sin renombrar ninguna prueba, y 1 había quedado desactualizado

Un código que llega nuevo a OKF ya tiene pruebas, reglas de contribución y registros numerados. Los documentos llegan después y deben encajar a su alrededor. Conviene cambiar el bundle y las herramientas, no lo que había: ligar las pruebas a los documentos desde el lado de los documentos, mantener los ID y las carpetas propios lejos de los que ya están en uso y, cuando una regla del repositorio y una del bundle discrepan, seguir la del repositorio y anotar el motivo.

Nivel de evidencia: `measured` para el título: contamos los vínculos de un repositorio y comprobamos cada uno con las pruebas actuales. Las elecciones de abajo se tomaron antes de tener ninguna cifra. Que la regla existente gane en un choque es una decisión de criterio, no algo que contáramos.

## Qué esperábamos

Vimos venir cuatro choques antes de escribir el primer documento y dispusimos todo para evitarlos. Ninguno nos había ocurrido cuando escribimos esta página. Para el primero contamos más tarde lo que habría tocado renombrar, y el segundo lo probamos en una copia; los dos están más abajo en esta página.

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

## Qué contamos

Contamos los vínculos del repositorio del que sale esta página, a partir del frontmatter de los documentos de diseño de pruebas y de las pruebas actuales.

- **Los vínculos se sostuvieron sin tocar ninguna prueba.** Hay 133 documentos de diseño de pruebas que listan 858 ubicaciones de pruebas. De ellas, 178 nombran una función de prueba y 680 nombran solo un archivo. Juntas llegan a 565 de los 877 archivos de pruebas de la carpeta de pruebas. No se renombró ni una prueba para conseguirlo.
- **Las ubicaciones quedaron desactualizadas menos de lo que temíamos.** De las 858 ubicaciones, 0 apuntan a un archivo que falta, y 1 nombra una función de prueba que su archivo ya no contiene.
- **Renombrar habría roto menos de lo que esperábamos.** Las 178 ubicaciones con nombre abarcan 167 funciones de prueba. Fuera de sus propios archivos y del bundle, el repositorio cita 1 de esos nombres, en una nota de investigación. Ningún script, configuración de CI ni procedimiento los lee. La expectativa de que renombrar las pruebas rompiera lo que leen otras herramientas no se cumplió aquí.
- **Renombrar archivos habría roto más.** Si los ID se hubieran puesto en los nombres de archivo, habría que contar con que unos 350 archivos fuera de las pruebas y del bundle nombran por su ruta un archivo de pruebas ligado: código, procedimientos, hooks y registros de decisión.

## Qué cuesta y cuándo no hacerlo

- **Enlaces más débiles.** Una ubicación puede quedar obsoleta si se renombra un archivo de pruebas, y un ID en el nombre de la prueba lo habría resistido. Los enlaces se comprueban como cualquier otro.
- **Lagunas en la trazabilidad.** La herramienta solo ve las pruebas ligadas. En el repositorio del que sale esta página, 312 de 877 archivos de pruebas no están ligados a ningún diseño de pruebas. No los hemos leído, así que no sabemos cuántos comprueban un requisito que nadie escribió.
- **No hace falta en un repositorio nuevo.** Si las pruebas y los documentos empiezan a la vez, los ID van en las pruebas desde el primer commit.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Leímos las ubicaciones de pruebas del frontmatter de todos los documentos de diseño de pruebas del bundle de un repositorio, comprobamos cada una con los archivos y los nombres de función del commit actual, y buscamos en el resto del repositorio los nombres de prueba y las rutas de archivo ligados. Nuestras propias notas de medición quedaron fuera de la búsqueda. El recuento de estado de la propia herramienta de trazabilidad difiere un poco: informa de 510 de 849 archivos de pruebas ligados, porque cuenta los archivos de pruebas con sus propias reglas. Es un repositorio en un solo día; en otro, las cifras serán distintas.

Lo que sigue sin medir: razonamos sobre los choques antes de añadir ningún documento y fijamos las elecciones anteriores para evitarlos. No renombramos ninguna prueba, así que no tenemos cifras del tiempo que llevaría ni de lo que costaría acordarlo con los responsables de las pruebas. Puede que pocas ubicaciones quedaran desactualizadas porque la herramienta informa de las pruebas que faltan y la gente las corrige; no contamos esas correcciones en el historial. Solo 34 archivos de pruebas contienen alguna cadena con la forma de un ID del bundle, y varios de ellos son datos de prueba, no vínculos; no los clasificamos todos.

La reutilización del prefijo sí la probamos, en una copia temporal: con el prefijo de decisión antiguo activado y los registros copiados dentro, la herramienta leyó 114 menciones existentes en 59 documentos como si nombraran sus propias copias. Los detalles están en la página enlazada abajo. Para el lado de la numeración y de las rutas del mismo problema, véanse [Mientras los originales sigan en su sitio, apuntar a los registros citados por número en lugar de copiarlos](dont-copy-what-is-already-cited.md) y [Conservar los nombres y las ubicaciones de los archivos al migrar](keep-paths-stable.md).
