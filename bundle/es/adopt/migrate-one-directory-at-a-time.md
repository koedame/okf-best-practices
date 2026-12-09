---
type: Practice
title: Migrar un directorio cada vez y, cuando no se pueda, comprobar lo que generó el script
description: Las páginas se mueven por tandas en las que alguien lee cada una y escribe su descripción. Cuando un plazo obliga a una sola pasada con un script, conviene comprobar que cada línea de origen acabó en algún documento y contar con que fallen las partes que inventó el script, como ocurrió con unas 640 descripciones de plantilla y unos 840 enlaces rotos en un traslado de unos 1000 documentos.
tags: [adoption, migration, descriptions]
x-okfbp-nav-title: "Migrar un directorio cada vez"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/migrate-one-directory-at-a-time.md
x-okfbp-source-sha256: "83034f4b092387ced5c245b7ea3162571334866eb0477628628a3a28484c0d9a"
---

# Migrar un directorio cada vez y, cuando no se pueda, comprobar lo que generó el script

Cada directorio de documentación de nivel superior se convierte en su propio bundle, y las páginas se mueven a él en tandas lo bastante pequeñas como para leer cada página antes de escribir su `description`. Si la ubicación antigua tiene que quedar vacía antes de un plazo y no hay más remedio que una sola pasada con un script, aun así se puede demostrar que no se perdió contenido. Esa comprobación, en cambio, no dice nada de la calidad de lo que escribió el propio script: descripciones, títulos y enlaces.

## Qué ocurrió

Cuando decidimos adoptar OKF en nuestro repositorio más grande, unas 360 páginas existentes no tenían frontmatter de OKF: registros de decisión, guías prácticas y unos pocos directorios menores de notas del equipo y de proyectos. Una colección aparte de unas 1000 fichas de referencia necesitaba el mismo tratamiento.

Un script habría podido añadir `type`, `title` y `description` a cada página en minutos. El `title` es fácil de derivar. La `description` no: es la frase que el lector ve en el índice para decidir si abre la página (OKF v0.3 §8). Una descripción generada sin leer la página dice al lector lo que el nombre del archivo ya le decía, o algo erróneo.

No todos los bundles que examinamos más tarde podían esperar. De unos 20 bundles de proyecto, el más grande (unos 1400 documentos) empezó con un traslado de unos 1000 documentos en una noche, con una sola ejecución de un script. El proyecto había decidido que sus dos repositorios públicos de código dejarían de contener documentos de desarrollo, y los documentos se borraron allí unos seis minutos después de la importación. Unos 15 bundles más se crearon de una vez a partir de páginas de wiki y de registros extraídos de incidencias.

## Qué hicimos

**Un directorio, un bundle.** Cada directorio de nivel superior del directorio de documentación pasó a ser un bundle con su propio `index.md` raíz. Un bundle puede ser un subdirectorio de un repositorio más grande, y un `index.md` raíz con frontmatter marca dónde empieza (OKF v0.3 §2, §3, §8.1).

```
docs/
  how-to/              <- bundle
    index.md
    restore-a-backup.md
  decisions/           <- bundle
    index.md
    0007-use-a-queue.md
  team/                <- bundle
    index.md
```

```markdown
---
okf_version: "0.3"
title: How-to pages
description: Step-by-step procedures for operating the system, one task per page.
---
```

**Un archivo de pendientes.** Listamos todas las páginas que faltaban por mover, una ruta por línea. Mover una página significaba: leerla, añadir las tres claves, añadir su línea al índice del bundle y borrar su línea de la lista de pendientes. El checker exigía frontmatter completo en cada página que no estuviera en la lista, de modo que una página migrada no podía retroceder (véase [Los bundles mixtos son válidos](mixed-bundles-are-valid.md)).

```
# Pages not yet in OKF form. Delete a line when the page has
# type, title, description and a line in its bundle's index.
how-to/restore-a-backup.md
decisions/0007-use-a-queue.md
```

**Tandas por directorio.** Dividimos la lista de pendientes en tandas de unas 30 a 60 páginas, cada una de un directorio o de una parte de uno, y ejecutamos cada tanda como una tarea aparte. En cada tanda, un agente LLM leía las páginas de una en una y escribía cada descripción a partir de lo que decía la página. Las 1000 fichas de referencia entraron en 8 tandas de unas 125. Las tandas eran trabajo de baja prioridad que se ejecutaba solo con capacidad sobrante, de modo que no competían con otras tareas.

![La lista de pendientes esperó cinco días a que hubiera capacidad sobrante y luego se vació en unas 2 horas y 20 minutos.](migrate-one-directory-at-a-time.svg)

La lista de pendientes apenas se movió durante cinco días y luego se vació en unas 2 horas y 20 minutos, cuando apareció capacidad sobrante. Las 1000 fichas terminaron el mismo día: entre la primera y la última de sus 8 tandas pasaron unos 20 minutos. La migración entera duró seis días desde la decisión. Mantuvimos los nombres y las ubicaciones de los archivos como estaban (véase [Mantener estables las rutas](keep-paths-stable.md)).

La longitud de la lista de pendientes, contada a partir de su historial, pasó de unas 360 a unas 355 líneas en cinco días, luego a unas 175 en tres tandas en media hora (60, 60 y 61 páginas) y a 0 en cinco tandas más en cinco minutos (33, 36, 40, 38 y 28 páginas).

No borramos el archivo en el primer cero. Unas 3,5 horas después se incorporó otro directorio al bundle y el archivo volvió a llenarse. Borramos juntos el archivo, el código que lo leía y el comando que sacaba páginas de él cuando estuvieron terminados todos los lugares que pensábamos mover, unas 5 horas después del primer cero. Desde entonces ninguna página nueva puede aparcarse ahí. Los detalles están en [Los bundles mixtos son válidos](mixed-bundles-are-valid.md).

## Cuando una sola pasada es la única opción

El bundle que trasladó unos 1000 documentos en una noche lo hizo con un script de importación de un solo uso y una comprobación escrita junto con él:

- **Asignación de líneas.** Unas 200 páginas que eran un archivo cada una se copiaron con el cuerpo sin cambios, y la comprobación las comparó byte a byte con los originales. Dos tablas de requisitos y unos pocos archivos de escenarios se dividieron en unos 420 documentos, uno por fila o por escenario, y la comprobación confirmó que cada una de las unas 1600 líneas de origen acabó exactamente en un documento. Los ID y las prioridades se conservaron tal como estaban.
- **Un registro de la correspondencia.** El script escribió la ruta antigua de cada documento y cada línea del código que mencionaba un documento, antes de que se eliminaran esas menciones.

La comprobación funcionó para lo que cubría: no se perdió ninguna línea de origen. En cambio, falló todo lo que el script tuvo que inventar:

- **Descripciones.** Unos 640 documentos recibieron una descripción de plantilla que nombra de dónde salió la fila y no dice nada de su contenido.
- **Títulos.** Unos 200 títulos de requisitos se recortaron a partir de las primeras palabras de la fila y terminan en puntos suspensivos. En cinco de ellos el corte cayó dentro de un enlace de Markdown. La herramienta que escribe las líneas de índice y las secciones de trazabilidad usa el título como texto del enlace, así que esas líneas de índice ya no se leen como enlaces, y nuestro checker informa de las secciones de trazabilidad pero no de las líneas de índice.
- **Enlaces.** Unos 840 enlaces relativos en los cuerpos apuntaban a la estructura antigua del repositorio. Se corrigieron cinco días después, con un commit que cambió unos 500 documentos.

Los bundles creados a partir de incidencias y páginas de wiki muestran la misma división. Las páginas de wiki se copiaron sin cambios y se comprobaron línea a línea. Los registros de incidencias eran texto nuevo: de unas 630 incidencias salieron unos 1060 elementos, unos 130 se descartaron porque ya existían y unos 930 entraron en unos 80 documentos marcados como derivados y sin revisar. En seis bundles pequeños, los 25 documentos de este tipo llevan la misma descripción de plantilla. Después, cada bundle siguió su camino: en uno se editaron más tarde los 17, y en otro 8 de 10 no se volvieron a tocar.

```
# Checks for a one-pass import (the names are made up)
for page in copied_pages:           assert bytes(page.body) == bytes(source(page))
for line in split_sources.lines():  assert count(documents_containing(line)) == 1
report: generated descriptions, titles cut short, relative links that do not resolve
```

## Qué costó y cuándo no conviene hacerlo

- **El ritmo lo marca la lectura.** Una tanda de 60 páginas cuesta 60 lecturas. Es justo lo que se busca, pero hay que contar con ello en la planificación.
- **Los índices crecen una línea por página.** Dos de nuestros índices pasaron de 200 líneas. Véase [Los índices crecen](../index-and-log/indexes-grow.md).
- **La lista de pendientes es una excepción temporal.** Solo es segura si se borra cuando queda vacía.

Si hay unas pocas docenas de páginas, se puede prescindir de la lista de pendientes y de las tandas y convertirlas de una sentada, leyendo igualmente cada página. Si las descripciones pueden copiarse de un campo existente que alguien ya escribió a mano, como una línea de resumen, una pasada con un script que lo copie tiene menos probabilidades de escribir una descripción errónea, pero conviene comprobar antes una muestra. Las razones para leer cada página se explican en [Escribir las descripciones después de leer](../frontmatter/write-descriptions-by-reading.md).

Una sola pasada se elige cuando la ubicación antigua tiene que quedar vacía pronto, por ejemplo porque los documentos deben salir de un repositorio público. En ese caso se comprueba la asignación de líneas y se listan las descripciones generadas, los títulos recortados y los enlaces sin resolver como trabajo pendiente, en lugar de dar la importación por terminada. El traspaso en dos etapas que usamos para ese tipo de traslado se explica en [Sacar documentos de un repositorio público](moving-documents-out-of-a-public-repository.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced` para la migración directorio por directorio, que no se midió como experimento. Las cifras de páginas salen del historial del archivo de pendientes: unas 360 líneas el día en que decidimos, todavía unas 360 cinco días después y cero seis días después. Las ocho tandas de páginas, de 28 a 61 páginas cada una, se confirmaron en commits en unas 2 horas y 20 minutos de una misma tarde, contadas desde la primera hasta la última, y las ocho tandas de fichas, de unas 125, en unos 20 minutos. Los commits de la migración no renombraron ningún archivo ni borraron ninguna línea del cuerpo.

La parte de una sola pasada es `measured`, en otros bundles. Examinamos unos 20 bundles de proyecto de la misma organización y contamos, a partir de los archivos de los bundles y de su historial: las descripciones de plantilla encontradas con una búsqueda de texto, los títulos que terminan en puntos suspensivos, los enlaces rotos en los cuerpos según la salida del checker y el commit que los corrigió y, para los registros de incidencias, cuántos commits tocaron cada documento después de crearse. El resultado de la asignación de líneas es lo que informó la propia comprobación de la importación; leímos ese informe y no volvimos a ejecutar la comprobación. No comparamos descripciones escritas leyendo y generadas con script sobre las mismas páginas, así que no podemos decir cuántas descripciones generadas habrían sido erróneas en un traslado directorio por directorio. Las cifras de otros casos dependerán de cuánto de cada documento tenga que inventar un script. Los tamaños y las horas de las tandas en el historial de la lista de pendientes salen de contar sus líneas en cada commit que la cambió.
