---
type: Practice
title: Migrar un directorio cada vez, leyendo cada página
description: No conviene convertir un árbol de documentación existente en una sola pasada con un script. Cada directorio pasa a ser su propio bundle, se listan las páginas que faltan por mover y se mueven por tandas en las que alguien lee cada página y escribe su descripción.
tags: [adoption, migration, descriptions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/migrate-one-directory-at-a-time.md
x-okfbp-source-sha256: "36a109711d38e68bc7fc2bb5f267a80256306f22cb9db74613cdd50c751e2dd5"
---

# Migrar un directorio cada vez, leyendo cada página

Cada directorio de documentación de nivel superior se convierte en su propio bundle, y las páginas se mueven a él en tandas lo bastante pequeñas como para leer cada página antes de escribir su `description`. Una pasada con un script sobre todo el árbol es más rápida, pero escribe descripciones que nadie ha contrastado con la página.

## Qué ocurrió

Cuando decidimos adoptar OKF, unas 360 páginas existentes no tenían frontmatter de OKF: registros de decisión, guías prácticas y unos pocos directorios menores de notas del equipo y de proyectos. Una colección aparte de unas 1000 fichas de referencia necesitaba el mismo tratamiento.

Un script habría podido añadir `type`, `title` y `description` a cada página en minutos. El `title` es fácil de derivar. La `description` no: es la frase que el lector ve en el índice para decidir si abre la página (OKF v0.3 §8). Una descripción generada sin leer la página dice al lector lo que el nombre del archivo ya le decía, o algo erróneo.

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

![La lista de pendientes esperó cinco días a que hubiera capacidad sobrante y luego se vació en unas 2,5 horas.](migrate-one-directory-at-a-time.svg)

La lista de pendientes apenas se movió durante cinco días y luego se vació en unas dos horas y media, cuando apareció capacidad sobrante. Las 1000 fichas terminaron el mismo día, con sus 8 tandas completadas con unos 20 minutos de diferencia entre sí. La migración entera duró seis días desde la decisión. Mantuvimos los nombres y las ubicaciones de los archivos como estaban (véase [Mantener estables las rutas](keep-paths-stable.md)).

Cuando la lista de pendientes llegó a cero, borramos el archivo y el código que lo leía, para que ninguna página nueva pudiera aparcarse ahí.

## Qué costó y cuándo no conviene hacerlo

- **El ritmo lo marca la lectura.** Una tanda de 60 páginas cuesta 60 lecturas. Ese era el objetivo, pero conviene presupuestarlo.
- **Los índices crecen una línea por página.** Dos de nuestros índices pasaron de 200 líneas. Véase [Los índices crecen](../index-and-log/indexes-grow.md).
- **La lista de pendientes es una excepción temporal.** Solo es segura si se borra cuando queda vacía.

Si hay unas pocas docenas de páginas, se puede prescindir de la lista de pendientes y de las tandas y convertirlas de una sentada, leyendo igualmente cada página. Si las descripciones pueden copiarse de un campo existente que alguien ya escribió a mano, como una línea de resumen, una pasada con un script pierde menos calidad, pero conviene comprobar antes una muestra. Las razones para leer cada página se explican en [Escribir las descripciones después de leer](../frontmatter/write-descriptions-by-reading.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`; no se midió como experimento. Las cifras de páginas salen del historial del archivo de pendientes: unas 360 líneas el día en que decidimos, cero seis días después. Esta parte la contamos a partir del historial: la lista de pendientes tenía unas 360 líneas el día en que decidimos y unas 360 cinco días después. Las ocho tandas de páginas, de 28 a 61 páginas cada una, se confirmaron en commits en unas 2 horas y 20 minutos de una misma tarde, contadas desde la primera hasta la última, y las ocho tandas de fichas, de unas 125, en unos 20 minutos. Los commits de la migración no renombraron ningún archivo ni borraron ninguna línea del cuerpo. No comparamos con una conversión con script, así que no podemos decir cuántas descripciones generadas habrían sido erróneas. Se podrían comparar las descripciones escritas leyendo y las generadas con script sobre una muestra de páginas, pero no lo hemos hecho, así que la afirmación central sigue siendo `experienced`.
