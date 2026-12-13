---
type: Practice
title: Escribir la línea del registro de cambios en el mismo cambio que altera la estructura
description: Mantener log.md como una línea de prosa por cada cambio de estructura, bajo encabezados de fecha con la más reciente primero, y escribir la línea en el propio cambio; aun así, solo el 29 % de nuestras entradas quedó bajo el encabezado del día en que se escribió. Ninguno de los unos 20 bundles de proyecto que también contamos mantenía un registro de cambios.
tags: [log, checks]
x-okfbp-nav-title: "Registro de cambios en el mismo cambio"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/write-the-log-in-the-same-change.md
x-okfbp-source-sha256: "4bf9db53a3782db6bb9d4be1c1875daaef0187ef3b07be06a1042fdd21ae36f3"
---

# Escribir la línea del registro de cambios en el mismo cambio que altera la estructura

Un `log.md` indica a quien lee qué cambió en un bundle y cuándo, sin tener que leer el historial del control de versiones. Escribimos una línea por cada cambio de estructura, en el mismo cambio que lo produce. Medimos hasta qué punto cumplimos la regla: la cumplimos, pero eso por sí solo no bastó para que las fechas fueran correctas.

Esta práctica corresponde a un solo bundle, el de nuestras páginas de diseño. Otros 20 bundles aproximadamente, que mantenemos para proyectos aparte, no tienen ningún `log.md`, y no encontramos constancia de ningún problema causado por eso.

## Qué dice la especificación

`log.md` es un nombre reservado, como `index.md`: los productores NO DEBEN usarlo para un concepto, y los consumidores NO DEBEN tratarlo como tal (OKF v0.3 §3.1). Puede estar en cualquier nivel de un bundle. DEBE usar encabezados de fecha con la forma `## YYYY-MM-DD`, con la fecha más reciente arriba. Las entradas son prosa; empezar cada una con una palabra en negrita como `**Update**` es una convención. Un `log.md` no tiene frontmatter (OKF v0.3 §9).

## Qué hicimos

Llevamos un registro de cambios para el bundle de páginas de diseño, las que describen cómo está montado nuestro sistema. Cada entrada es una línea que empieza con `**Update**`, `**Fix**` o `**Remove**` y dice qué cambió y qué páginas afectó. El registro de cambios llegó a unas 280 entradas.

```markdown
## YYYY-MM-DD

* **Update** Moved session storage from the database to the cache; the session page now lists the cache as a dependency.
* **Fix** The backup page gave the wrong retention period; it is 14 days, not 30.

## YYYY-MM-DD

* **Remove** Deleted the legacy export job. Its page stays at the old path with status deprecated and points to its replacement.
```

La última entrada sigue otra regla de la [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md): cuando se elimina o se mueve un concepto, hay que dejar un concepto obsoleto breve en la ruta antigua (OKF v0.3 §5.4). La línea del registro de cambios explica por qué existe ese concepto obsoleto.

La línea del registro de cambios es el último punto de nuestra lista de verificación para los cambios de estructura: actualizar las páginas, renovar sus huellas digitales, añadir una línea al registro de cambios. La línea en sí no se comprueba. Va unida a la renovación de la huella digital, que es obligatoria porque una prueba falla cada vez que una página queda desfasada respecto a los archivos que describe; así, el paso obligatorio le recuerda a quien escribe el que no lo es.

Comprobamos con qué frecuencia la línea iba realmente unida al cambio, en todos los commits que tocaron una página de diseño desde que empezó el registro de cambios:

| Commits que tocaron una página de diseño | Commits | Entrada en el mismo commit | En otro commit de la misma tarea | No encontrada |
|---|---|---|---|---|
| Cambiaron el texto de una página | unos 230 | 84 % | 15 % | 4 |
| Solo renovaron huellas digitales | unos 100 | 57 % | 42 % | 1 |

«La misma tarea» significa otro commit que cita en su mensaje la misma referencia de tarea o, si no hay ninguna, un commit en el plazo de una hora que añadió una entrada. La segunda parte es laxa, así que la columna central es un límite superior. Muchos de los commits con la línea en otro sitio eran seguimientos, como una renovación de la huella digital repetida después de que otro cambio se integrara antes.

El formato lo hace cumplir un checker propio:

```text
design/log.md: log.md cannot have frontmatter (OKF v0.3 §9)
design/log.md: headings must be YYYY-MM-DD dates, newest first (OKF v0.3 §9)
```

Esa comprobación solo mira los encabezados, así que no detecta las entradas escritas por encima del primer encabezado, que no tienen fecha alguna. Encontramos 20 líneas así; véase [ruido en el registro de cambios](log-noise.md). El validador oficial tampoco las detecta.

## Por qué en el mismo cambio

El razonamiento es sencillo. Quien hace el cambio es la única persona que sabe, en ese momento, qué cambió y por qué. Una línea escrita más tarde se escribe de memoria o a partir de una diferencia (diff), y un diff dice qué cambió, no por qué.

Esperábamos que escribir la línea en el mismo cambio la pusiera también bajo la fecha en que el cambio se integró. No fue así. Rastreamos cada una de las aproximadamente 280 entradas hasta la versión del registro de cambios en la que apareció por primera vez, y miramos el encabezado de fecha que tenía encima:

| Dónde quedó una entrada nueva | Entradas | Proporción |
|---|---|---|
| Bajo el encabezado del día en que se escribió | 83 | 29 % |
| Añadida al final del archivo, bajo el encabezado más antiguo | 170 | 60 % |
| En otro sitio, bajo un encabezado más antiguo | 11 | 4 % |
| Por encima del primer encabezado, sin fecha | 20 | 7 % |

En los primeros días, la mayoría de las entradas quedaron bajo el encabezado correcto. A partir del noveno día, nadie abrió un nuevo encabezado de fecha. Desde entonces, todas las entradas fueron al final del archivo o por encima del primer encabezado, y el encabezado más reciente se quedó con nueve días de antigüedad. Las comprobaciones pasaron todo el tiempo, porque los encabezados seguían en orden y ni nuestro checker ni el validador oficial comparan una entrada con el día en que se escribió.

Escribir en el mismo cambio le da la fecha a quien escribe, pero no hace que abra un encabezado para ella. Si las fechas importan, conviene comprobarlas: por ejemplo, rechazar un cambio que añada una entrada en cualquier sitio que no sea bajo el encabezado del día de ese cambio. Esa comprobación aún no la hemos construido.

## Nuestros bundles de proyecto no mantenían registro de cambios

Más tarde contamos unos 20 bundles que mantenemos para proyectos aparte, con la misma herramienta de trazabilidad. El más grande tiene unos 1400 documentos, y doce tienen de 4 a 11 cada uno. Ninguno tiene un `log.md`.

Sus cambios quedan registrados en otros sitios:

- **Commits.** Los cambios de estructura solo aparecen en los mensajes de commit. En un bundle, la hoja de ruta se reescribió dos veces en un día, en cambios de 29 y 39 archivos, y 58 archivos se renombraron en un solo commit; nada fuera del historial registra ninguna de las dos cosas. En otro, unos 1000 documentos llegaron desde otros repositorios, unos 840 enlaces rotos se repararon en un solo commit sobre unos 500 documentos, y se retiró una segunda copia de las páginas que estaba en una wiki. Cada uno de estos hechos queda registrado solo en un mensaje de commit que nombra la tarea.
- **Registros de nueva comprobación.** Cuando un documento se confirma de nuevo después de que cambie algo de lo que depende, nuestra herramienta escribe un archivo breve que dice por qué. Un bundle de unos 210 documentos tiene unos 200 de estos archivos y unos 260 commits, y ningún registro de cambios.
- **Comentarios en la configuración.** Un bundle empezó en un modo que relajaba sus comprobaciones y salió de él unas 22 horas después. El motivo está en un comentario de su archivo de configuración y en un mensaje de commit.

Buscamos en los mensajes de commit y en los documentos problemas causados por la falta de registro de cambios, y no encontramos ninguno registrado. No preguntamos a los lectores, así que esto no demuestra que un registro de cambios no les hubiera servido.

En un proyecto, el propio producto es un bundle, distinto de su bundle de proyecto, y ese sí mantiene un registro de cambios de unas 90 líneas. Cuando pasó a OKF v0.3, la entrada escrita en el mismo cambio dejó constancia de qué cambios importantes se aplicaban y de lo que informó el validador.

Si el bundle está en un repositorio que también usa cada lector, el historial puede bastar, como bastó para estos bundles. El costo es que el lector tiene que separar en el historial los cambios de estructura de los rutinarios; en la mayoría de estos bundles, las actualizaciones automáticas de la herramienta son la mayor parte de los commits. Véase [ruido en el registro de cambios](log-noise.md).

## Qué cuesta y cuándo no conviene hacerlo

Cuesta una línea por cada cambio de estructura, y más cuando muchos cambios son mecánicos. En nuestro registro de cambios, aproximadamente una cuarta parte de las entradas anotaba una renovación de huella digital sin ningún cambio de contenido; véase [ruido en el registro de cambios](log-noise.md).

Puede que no haga falta un registro de cambios si todos los lectores del bundle tienen también el historial de control de versiones y lo leen. La especificación permite que un bundle se distribuya como archivo tar o zip, o como subdirectorio de un repositorio mayor (OKF v0.3 §3). En esos casos puede que el historial no lo acompañe, y el registro de cambios es lo que le queda al lector.

Un registro de cambios recoge lo que se hizo, no lo que queda. Para los cambios que un agente puede no terminar en una sesión, véase [Anotar los pasos pendientes antes de que el trabajo de un agente pueda interrumpirse](../agents/tasks-md-for-interrupted-work.md).

## Cómo lo sabemos

Nivel de evidencia: `reasoned`, en el argumento principal: quien hace un cambio es la persona más indicada para decir por qué se hizo. No medimos con qué frecuencia los lectores leen el registro de cambios. Intentamos medir si las entradas escritas en el mismo cambio conservan el motivo mejor que las escritas después, y no pudimos. Más tarde, en el mismo registro de cambios se habían añadido unas 680 entradas, y el 98 % de ellas llegó en un commit que también cambiaba otros archivos. Solo 12 llegaron en un commit que cambiaba únicamente el registro de cambios, demasiado pocas para comparar; antes de contar habíamos fijado 20 como mínimo. Por eso esta página se queda en ese nivel.

Medimos dos partes, en un solo registro de cambios que mantiene un equipo pequeño (unas 280 entradas a lo largo de unos 18 días):

- Si la línea iba unida al cambio: todos los commits que tocaron una página de diseño, agrupados según cambiaran el texto de la página o solo renovaran huellas digitales, y según añadieran o no una entrada al registro de cambios. Una sola pasada por el historial.
- Dónde quedó cada entrada: cada entrada rastreada hasta la versión del registro de cambios en la que apareció por primera vez, y el encabezado de fecha que tenía encima comparado con la fecha de ese commit. Las líneas editadas después en el mismo sitio no se contaron como entradas nuevas. Una sola pasada por el historial.

También ejecutamos una vez ambas comprobaciones sobre copias del registro de cambios: con frontmatter añadido al principio (las dos lo rechazan) y con una entrada añadida al final del archivo bajo el encabezado más antiguo (ninguna informa de ella).

Las proporciones dependen de cómo añada las entradas cada equipo. Un equipo cuyas herramientas insertan el encabezado por él puede no encontrarse con esto en absoluto.

En los bundles de proyecto contamos, en los archivos de unos 20 bundles y en un momento dado, si existía un `log.md` en algún nivel (no existía en ninguno), y leímos los mensajes de commit no automáticos de los más grandes en busca de cambios de estructura. Juzgamos si se echó en falta un registro de cambios solo a partir de esos mensajes y de los documentos; no consultamos a los lectores.
