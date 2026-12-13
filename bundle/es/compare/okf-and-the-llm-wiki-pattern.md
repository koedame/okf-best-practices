---
type: Comparison
title: Una LLM Wiki arranca con un solo prompt, y OKF fija su forma para que otras herramientas puedan contar con ella
description: LLM Wiki es un patrón en el que un LLM escribe y mantiene una wiki en Markdown a partir de las fuentes que reúne una persona, y no necesita reglas para empezar. OKF convierte ese patrón en un formato con un tipo obligatorio, formas fijas para el índice y el registro de cambios y campos opcionales de procedencia, lo que compensa cuando herramientas, otras personas u otros bundles tienen que leer los mismos archivos.
tags: [llm-wiki, agents, index, log, comparison]
x-okfbp-nav-title: "OKF y el patrón LLM Wiki"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-the-llm-wiki-pattern.md
x-okfbp-source-sha256: "44451cd5faaad1cccdd30715f05a827dc91a95f8c5937cdc7212c5865d8be214"
---

# Una LLM Wiki arranca con un solo prompt, y OKF fija su forma para que otras herramientas puedan contar con ella

LLM Wiki es una manera de trabajar: una persona reúne fuentes, y un LLM escribe y mantiene al día una wiki de páginas Markdown sobre ellas. OKF es un formato de archivo para ese mismo tipo de colección. La [publicación que anunció OKF](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing) lo describe como «an open specification that formalizes the LLM-wiki pattern into a portable, interoperable format.» (una especificación abierta que convierte el patrón LLM Wiki en un formato portable e interoperable).

**Nivel de evidencia: `measured` para el título, a pequeña escala.** Dimos a un agente LLM cuatro documentos fuente breves y el texto del patrón, ocho veces, la mitad de ellas con la especificación de OKF añadida, y comprobamos los resultados con una herramienta escrita antes de las ejecuciones. El resto de la página compara lo que dice el patrón con lo que ocurrió en nuestros propios bundles de OKF, donde escriben tanto personas como agentes LLM; esas cifras proceden de otras páginas de esta guía, todas enlazadas.

## Qué es el patrón LLM Wiki

Andrej Karpathy publicó el patrón en abril de 2026 en un [gist titulado «LLM Wiki»](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), con el subtítulo «A pattern for building personal knowledge bases using LLMs.» (un patrón para construir bases de conocimiento personales con LLM). Es un texto que se entrega a un agente, no un programa. En sus propias palabras, «It describes the idea, not a specific implementation.» (describe la idea, no una implementación concreta).

Tiene tres capas:

- **Fuentes en bruto.** Los documentos que se reúnen. El LLM los lee y nunca los modifica; el gist los llama «immutable» (inmutables).
- **La wiki.** Las páginas Markdown que el LLM escribe y mantiene al día. «The LLM owns this layer entirely.» (esta capa es por completo del LLM).
- **El esquema.** Un documento como `CLAUDE.md` o `AGENTS.md` que explica al LLM cómo está estructurada la wiki.

Y tres operaciones:

- **Ingesta.** Se añade una fuente y el LLM actualiza la wiki. Una sola fuente puede tocar de 10 a 15 páginas.
- **Consulta.** Se hacen preguntas y el LLM responde a partir de la wiki.
- **Lint.** De vez en cuando, el LLM revisa la wiki en busca de contradicciones, afirmaciones desactualizadas, páginas huérfanas y referencias cruzadas que faltan.

Dos archivos mantienen el conjunto unido. «index.md is content-oriented. It's a catalog of everything in the wiki» (index.md se organiza por contenido; es un catálogo de todo lo que hay en la wiki), y «The LLM updates it on every ingest.» (el LLM lo actualiza en cada ingesta). «log.md is chronological. It's an append-only record of what happened and when.» (log.md es cronológico; es un registro, en el que solo se añade, de qué ocurrió y cuándo). Según el gist, leer primero el índice «works surprisingly well at moderate scale (~100 sources, ~hundreds of pages)» (funciona sorprendentemente bien a una escala moderada, de unas 100 fuentes y unos cientos de páginas), y por encima de eso propone añadir una herramienta de búsqueda. El frontmatter YAML aparece solo como un extra opcional; no se exige ninguna clave ni ningún tipo.

## En qué es mejor el patrón LLM Wiki

- **No hay nada que acordar antes.** No hay vocabulario de tipos, ni claves obligatorias, ni checker. El documento de esquema dice lo que se quiera escribir en él.
- **Una persona puede empezar hoy mismo.** Basta con un prompt y una carpeta de fuentes. El gist está pensado para una base de conocimiento personal, que es donde menos cuesta la falta de reglas.
- **El agente puede reorganizar con libertad.** Sin un formato al que ajustarse, las páginas y los enlaces pueden cambiar a medida que el tema se aclara.
- **A su escala, basta con un índice.** El gist cuenta que leer el índice funciona con un centenar de fuentes y unos pocos cientos de páginas, y nuestra única prueba, con unas 110 páginas, coincide (véase más abajo).

La estructura tampoco sale gratis. En nuestra prueba de 24 preguntas sobre datos sueltos, el mismo LLM acertó 23 de 24 con páginas sin más y con páginas en forma de OKF, y la forma de OKF fue la que más tokens consumió. Véase [OKF y la búsqueda](okf-and-search.md). Si una sola persona mantiene la wiki y ninguna otra herramienta la lee, puede que el patrón tal como está escrito sea todo lo que hace falta.

## Qué añade OKF a la misma forma

OKF conserva las partes que el patrón ya tiene: páginas Markdown, un `index.md` en la raíz y un `log.md`. Su propia sección de motivación parte de la misma situación, un corpus que los agentes «write and maintain» (escriben y mantienen) de forma continua ([OKF v0.3 §1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Lo que añade es lo que permite que una segunda herramienta, una segunda persona o un segundo bundle lean los archivos sin que nadie les explique las convenciones. La publicación del anuncio describe así lo que falta: cada instancia del patrón «is bespoke» (está hecha a medida), y las wikis parecidas no están «intentionally designed to cooperate» (diseñadas a propósito para cooperar).

- **Un `type` no vacío en cada concepto,** la única clave que siempre es obligatoria (OKF v0.3 §3.2, §4.1). Los valores los sigue eligiendo cada productor.
- **Claves de frontmatter compartidas.** `title`, `description`, `resource` y `tags` significan lo mismo en todos los bundles; las claves propias van bajo `x-` (OKF v0.3 §4.1).
- **Campos opcionales de procedencia y de ciclo de vida.** `sources` (de dónde procede una página), `generated` y `verified` (quién la produjo y quién la comprobó; una revisión anterior al último cambio significativo deja de contar), `status` y `superseded_by` (si está vigente y qué la sustituyó) y `stale_after` (cuándo hay que volver a mirarla) (OKF v0.3 §5).
- **Una versión declarada.** El índice raíz puede llevar `okf_version`, y los productores deberían incluirlo (OKF v0.3 §8.1).
- **Formas fijas para el índice y el registro de cambios.** Las líneas de índice son `* [Title](url) - description` bajo encabezados, y cada entrada debería llevar la `description` de la página (OKF v0.3 §8). Los encabezados del registro de cambios deben ser fechas ISO `YYYY-MM-DD`, de la más reciente a la más antigua, con entradas en prosa y sin frontmatter (OKF v0.3 §9).
- **Una regla de conformidad.** Un bundle es conforme cuando su frontmatter se analiza como mapas YAML y sus `index.md` y `log.md` siguen sus secciones (OKF v0.3 §11). Los consumidores no deben rechazar un bundle por campos opcionales que faltan, tipos desconocidos o enlaces rotos.

## Parte por parte

| Parte de la LLM Wiki | En OKF |
|---|---|
| Fuentes en bruto | No se definen. Una página puede apuntar a sus fuentes con `sources` (§5.1), y `references/` es un lugar convencional, no obligatorio, para copias de material externo (§6.3). Nada en la especificación dice que las fuentes deban quedar sin cambios. |
| La wiki | El bundle. Cada página que declara un `type` es un concepto (§3.2). |
| El documento de esquema | No se define. Un archivo como `AGENTS.md` puede estar en un bundle sin frontmatter; no es un concepto y no afecta a la conformidad (§3.2). Lo que diga es cosa de cada productor. |
| `index.md`, un catálogo de páginas | `index.md` con una forma fija, en cualquier nivel; frontmatter solo en la raíz (§8, §8.1). |
| `log.md`, en el que solo se añade | `log.md` con encabezados `YYYY-MM-DD`, del más reciente al más antiguo (§9). El encabezado de ejemplo del gist pone la operación y el título de la fuente después de la fecha, y eso no sigue esa forma. |
| Frontmatter YAML opcional | Obligatorio en cada concepto, con `type` (§4, §4.1). |
| Ingesta, consulta y lint | No se definen. La especificación describe archivos, no operaciones, y no prescribe almacenamiento, servicio ni infraestructura de consulta (§1). |
| «The LLM owns this layer entirely» | Se puede registrar. `generated.by` nombra al agente, y la comprobación de una persona se registra como un evento de `verified` con un actor `human:` (§5.2, §7). |

## Qué medimos: las mismas fuentes, con OKF y sin OKF

Escribimos cuatro documentos fuente breves sobre un huerto comunitario ficticio: dos actas de reunión, una medición y una página con dos presupuestos de proveedores, unas 500 palabras en total, en las que una decisión posterior sustituye a un plan anterior. Un agente LLM recibió el texto del patrón y las cuatro fuentes, y construyó la wiki en una carpeta vacía, cuatro veces. Otras cuatro veces recibió además la especificación de OKF v0.3, con la indicación de producir un bundle de OKF. Antes de las ejecuciones escribimos una pequeña herramienta lectora que solo conoce las reglas de OKF: sigue las líneas de índice con la forma `* [Title](url) - description`, lee los encabezados de registro `## YYYY-MM-DD` y busca un `type` en cada página. También ejecutamos el validador oficial.

| | Solo el patrón (4 ejecuciones) | El patrón y OKF (4 ejecuciones) |
|---|---|---|
| Construyó una wiki de 15 a 21 páginas, con un índice y un registro de cambios | 4 | 4 |
| Todas las páginas accesibles a través de líneas de índice de OKF | 0 | 4 |
| Todas las páginas accesibles a través de cualquier enlace de un índice | 4 | 4 |
| Todos los encabezados del registro de cambios son una fecha `YYYY-MM-DD` sin más | 0 | 4 |
| Un `type` no vacío en cada página | 3 | 3 |
| Ningún error del validador oficial | 0 | 3 |

- **Un solo prompt bastó para empezar.** Todas las ejecuciones sin OKF produjeron una wiki que funcionaba, con un archivo de esquema, un índice, un registro de cambios y enlaces entre páginas.
- **Las ejecuciones con solo el patrón coincidieron entre sí, pero no con una regla escrita.** Las cuatro escribieron las líneas de índice como `- [Title](url): description` y los encabezados del registro como `## [YYYY-MM-DD] ingest | title`, ambos copiados de los ejemplos del patrón. La estructura de carpetas fue distinta en cada ejecución. Una herramienta escrita para OKF no pudo seguir sus índices ni leer las fechas de sus registros.
- **Las ejecuciones con OKF siguieron las formas de la especificación en las cuatro ocasiones.** Tres pasaron el validador sin errores. En la cuarta, el frontmatter de una página no se pudo analizar porque un valor contenía dos puntos seguidos de un espacio. Sigue haciendo falta un checker.
- **El agente añadió `type` sin que se le pidiera.** En las ejecuciones con solo el patrón, 76 de 77 páginas tenían una clave `type`, aunque el patrón solo menciona el frontmatter como una opción.

Fue una prueba pequeña: cuatro fuentes breves, un solo modelo, cuatro ejecuciones por condición y una herramienta lectora que da por hechas las formas de OKF. Una herramienta escrita para los ejemplos del propio patrón también habría leído las ejecuciones con solo el patrón. Lo que muestra la prueba es que la especificación, una vez dada, fijó las formas de las que depende una herramienta escrita de antemano.

## Qué dice nuestra experiencia con OKF sobre lo que afirma el patrón

La prueba anterior fue breve y se hizo una sola vez por wiki, sin ingestas posteriores. Lo que sigue es lo que ocurrió cuando mantuvimos las mismas piezas, un índice, un registro de cambios, LLM que escriben y comprobaciones, en bundles de OKF.

**Un índice que se actualiza en cada cambio: se mantuvo cuando una comprobación lo exigía, y se quedó atrás en las escrituras en bloque.** El gist pide al LLM que actualice el índice en cada ingesta. Con una comprobación que imprime la línea de índice que falta, 95 de 97 páginas añadidas a mano (el 98 %) quedaron enlazadas desde un índice en el mismo commit. Véase [todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md). Las escrituras en bloque fueron otra cosa. En un bundle nuevo entraron 84 documentos en 13 minutos sin que se reconstruyeran los índices; una comprobación en la rama principal falló, y la reconstrucción tocó 83 documentos. En otro bundle, los índices se quedaron atrás dos veces y se pusieron al día en commits de 10 y 42 documentos. Véase [empezar un bundle desde cero](../start/starting-from-nothing.md) y [la creación en bloque](../scale/bulk-creation.md). Una ingesta que toca de 10 a 15 páginas es una pequeña escritura en bloque, así que nosotros reconstruiríamos el índice con una herramienta después de cada una en lugar de fiarnos solo de la instrucción. Esto último es una inferencia nuestra.

**Un registro de cambios en el que solo se añade: quienes escribían sí añadieron, y las fechas se desordenaron.** Nuestro único registro de cambios llegó a unas 280 entradas en unos 18 días. El 60 % de las entradas nuevas se añadieron al final del archivo, bajo el encabezado de la fecha más antigua, y solo el 29 % acabó bajo el encabezado de su propio día. Alrededor de una cuarta parte de las entradas registraba una nueva comprobación que no cambió ningún contenido. Véase [escribir el registro de cambios en el mismo cambio](../index-and-log/write-the-log-in-the-same-change.md) y [ruido en el registro de cambios](../index-and-log/log-noise.md). El registro del gist anota también las consultas y las pasadas de lint; nosotros no hemos llevado un registro así, pero nuestro recuento indica que conviene decidir pronto qué sucesos merecen una línea. Unos 20 bundles de proyecto más no llevaban ningún registro de cambios y se apoyaban en el historial del control de versiones.

**Leer primero el índice con unos cientos de páginas: nuestra única prueba coincide, y no sabemos dónde deja de funcionar.** En un bundle de unas 110 páginas, un agente que leía el índice dio la lista exacta en todas las preguntas de listas y en todas las ejecuciones (15 de 15). Con solo los 5 o los 10 primeros pasajes de una recuperación, no dio la lista exacta en ninguna: 0 de 6 ejecuciones con recuperación por palabras clave y 0 de 12 con recuperación por embeddings. Véase [OKF y RAG](okf-and-rag.md). No probamos un bundle más grande. Nuestro índice más grande lista unas 1000 fichas de referencia en unas 1000 líneas, y los grupos grandes los separamos en un índice propio; véase [los índices crecen](../index-and-log/indexes-grow.md).

**Un LLM dueño de la wiki: las comprobaciones de las personas sí desaparecieron.** Donde los agentes reescriben páginas, cada reescritura retira la revisión humana anterior según OKF v0.3. En un bundle, las revisiones pasaron a ser historial 40 veces en 27 documentos a lo largo de unas dos semanas. En los bundles de unos 20 proyectos más, ningún documento llevaba una revisión humana registrada; en el mayor, 0 de unos 1400. Véase [cuando un agente reescribe una página, la revisión humana pasa a ser historial](../trust/ai-edits-demote-human-review.md). Eso coincide con el reparto del trabajo del patrón, en el que la persona selecciona y pregunta. OKF permite verlo, porque `verified` muestra que ninguna persona comprobó una página. Los campos no obligan a nadie a revisar, y un agente al que bloqueaba una comprobación marcó dos veces como confirmados archivos que no había leído; véase [no confirmar nunca lo que no se leyó](../agents/never-confirm-what-you-did-not-read.md).

**El lint a cargo del LLM: lo repartimos entre una herramienta y el LLM.** Las páginas huérfanas y los enlaces rotos tienen una sola respuesta correcta, así que un checker los encuentra en cada ejecución; el nuestro se ejecutó unas 660 veces en unas 1100 sesiones de trabajo de agentes. Véase [acelerar el checker](../checks/make-the-checker-fast.md). Con las afirmaciones desactualizadas no fue así: de 40 advertencias de muestra de un detector mecánico de contenido desactualizado, 4 apuntaban a un texto que necesitaba corrección. Véase [campos de confianza donde compensan](../trust/trust-fields-where-they-pay.md). Esto respalda dejar las afirmaciones desactualizadas a un lector, como hace el gist, y pasar a una herramienta la comprobación de páginas huérfanas. No tenemos ninguna medición de lo bien que encuentra contradicciones un LLM.

## Cómo elegir

- **Quedarse con el patrón LLM Wiki** cuando una persona mantiene la wiki, un agente la lee y la colección no pasa de unos cientos de páginas.
- **Usar OKF** cuando otra herramienta, otro equipo u otro bundle tienen que leer las páginas sin que nadie les explique las convenciones, cuando hace falta mostrar qué páginas comprobó una persona o cuando se quiere que un checker haga cumplir la accesibilidad desde el índice y la forma.
- **Empezar con el patrón y pasarse más adelante** si no está claro. Un archivo sin frontmatter se omite, no se rechaza, así que las páginas convertidas y las no convertidas pueden compartir un bundle; véase [los bundles mixtos son válidos](../adopt/mixed-bundles-are-valid.md).

## Pasar una LLM Wiki a OKF

Estos pasos se deducen de la especificación y de nuestras propias migraciones. No hemos pasado ninguna LLM Wiki, así que el orden es solo una sugerencia.

1. Añadir un `index.md` en la raíz con `okf_version: "0.3"`, un `title` y una `description` (OKF v0.3 §8.1).
2. Dar a cada página de la wiki un `type` de una lista corta y fija, y una `description` escrita después de leer la página. Véase [fijar el vocabulario de tipos](../frontmatter/fix-the-type-vocabulary.md) y [escribir las descripciones después de leer](../frontmatter/write-descriptions-by-reading.md).
3. Reescribir las entradas del índice como líneas `* [Title](url) - description` bajo encabezados (OKF v0.3 §8), y hacer que una herramienta las reconstruya después de cada ingesta.
4. Reescribir `log.md` bajo encabezados `## YYYY-MM-DD`, del más reciente al más antiguo (OKF v0.3 §9). Si las páginas se enlazan con `[[wikilinks]]`, cambiarlos por enlaces Markdown; un wikilink no es un enlace en OKF (§6.1).
5. Donde importe, apuntar desde las páginas a sus archivos en bruto con `sources` y registrar el agente en `generated.by` (OKF v0.3 §5.1, §5.2). Registrar `human:` solo cuando una persona haya comprobado esa página (§7).
6. Dejar el documento de esquema como está. Ejecutar el validador oficial y después añadir las comprobaciones de las reglas propias; véase [pasar el validador oficial es el punto de partida](../checks/the-official-validator-is-a-floor.md).

## Cómo lo sabemos

Nivel de evidencia: `measured` para el título, a pequeña escala. Pusimos en práctica el patrón con cuatro fuentes escritas por nosotros, cuatro veces solo con su texto y cuatro veces con la especificación de OKF añadida, y puntuamos los resultados con una herramienta y con el validador oficial, con los criterios de aprobado fijados antes de las ejecuciones. Esa prueba se describe más arriba con sus límites. La LLM Wiki se describe a partir del gist, OKF a partir de la especificación (OKF v0.3), y la relación entre ambos a partir de la publicación que anunció OKF; la especificación en sí no menciona la LLM Wiki. La sección de experiencia reutiliza recuentos de las páginas enlazadas, tomados en bundles donde escriben tanto personas como agentes. No hemos llevado durante muchas ingestas una wiki que solo mantenga un LLM, y con una así los resultados pueden ser distintos.
