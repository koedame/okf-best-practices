---
type: Concept
title: Con los tipos, el frontmatter y las claves x- de OKF, una herramienta de trazabilidad comprueba, rastrea y vuelve a revisar documentos
description: Nuestra herramienta de trazabilidad guarda los tipos de documento, las relaciones con tipo y las huellas digitales en el frontmatter de OKF y en claves x-, y con ellos comprueba cada tipo de documento y pide nuevas revisiones; en una reproducción pidió 305 de las 305 revisiones necesarias. Al quitar cualquiera de las tres partes, se detuvo el trabajo correspondiente. Los tipos de relación, las comprobaciones y las reglas de contenido desactualizado son de la propia herramienta.
tags: [adoption, traceability, tools, extensions]
x-okfbp-nav-title: "Qué pueden hacer las herramientas"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-tools-can-do-with-okf.md
x-okfbp-source-sha256: "5e0556e43d48dfa572fd6bf003dabc7d3bdaa8bab421778bf1dd2ec5835e0916"
---

# Con los tipos, el frontmatter y las claves x- de OKF, una herramienta de trazabilidad comprueba, rastrea y vuelve a revisar documentos

Nuestra herramienta de trazabilidad enlaza necesidades, requisitos, diseños, diseños de pruebas, código y resultados de pruebas, y dice hasta dónde llega un cambio. Cada una de sus funciones se apoya en una parte de la [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), y los archivos siguen siendo legibles para quien no ejecuta la herramienta.

Nivel de evidencia: `measured`. Quitamos cada parte de una copia de un bundle de proyecto pequeño y contamos lo que la herramienta seguía haciendo. Las demás cifras proceden de las páginas enlazadas, cada una con su propio nivel de evidencia, y en otros casos pueden ser distintas.

![Cada una de siete partes de la especificación de OKF da a la herramienta de trazabilidad una tarea, desde reglas por tipo de documento hasta migraciones documento a documento.](what-tools-can-do-with-okf.svg)

## Qué permite hacer a la herramienta cada parte

| Parte de la especificación | Qué hace con ella la herramienta | Qué ocurrió |
|---|---|---|
| `type` convierte un archivo en un concepto (OKF v0.3 §3.2, §4.1) | Comprueba cada tipo de documento con sus propias reglas | Un bundle nuevo recibió 54 advertencias: ningún requisito tenía todavía un diseño de pruebas |
| El frontmatter es un mapa YAML (§4) | Lee relaciones con tipo y calcula listas de impacto y la cobertura | En una reproducción pidió 305 de las 305 revisiones necesarias, y ninguna de más |
| Las claves `x-` están reservadas a los productores (§4.1) | Guarda huellas digitales de páginas, código y pruebas | La huella digital no cambió en el 69 % y el 70 % de los cambios de documentos |
| Los enlaces del cuerpo se resuelven dentro del bundle (§6, §6.4) | Escribe las relaciones con tipo en el cuerpo como enlaces corrientes | Cinco herramientas genéricas encontraron 0 de 3 relaciones sin ellos y 3 de 3 con ellos |
| Las líneas de `index.md` llevan descripción (§8, §8.1) | Reconstruye el índice de cada directorio, agrupado por tipo | Una reconstrucción tras un commit en bloque tocó 83 documentos |
| `generated` y `verified` dan los niveles de confianza (§5.2, §5.3) | Calcula el nivel y nunca lo guarda | Las revisiones pasaron a ser historial 40 veces en unas dos semanas |
| `okf_version`, más una clave `x-` para la forma propia de la herramienta (§8.1, §4.1) | Migra solo los documentos que siguen en una forma antigua | Unos 160 de unos 650 documentos señalados para una migración |

## `type` decide qué reglas se aplican

La especificación solo exige `type` y deja abierto el vocabulario (OKF v0.3 §3.2, §4.1). La herramienta fija sus propios tipos y escribe cada regla en función de ellos:

```text
requirement-refines-need      error   Requirement --refines--> Need
requirement-has-system-test   error   Requirement <--verifies-- System Test Design
```

Un requisito tiene la obligación de estar cubierto; un registro de decisión, no. En un bundle nuevo de 84 documentos, el checker dio 54 advertencias porque ninguno de los 54 requisitos tenía todavía un diseño de pruebas ([Empezar un bundle desde cero](starting-from-nothing.md)).

## Con el frontmatter en YAML, las relaciones son datos

El frontmatter es un mapa YAML (OKF v0.3 §4), así que una relación es un valor que un programa puede leer. Cada relación se escribe una sola vez, en la página descendente ([Escribir los enlaces en una sola dirección](../links/write-links-in-one-direction.md)):

```yaml
x-acme-relations:
  - type: refines
    target: ARCH-0003
    checked_fingerprint: 9c1d0e7a2b4f6a10
```

A partir de ahí, la herramienta calcula el sentido inverso, una lista de impacto (a qué documentos y pruebas llega un archivo que ha cambiado) y una tabla de cobertura. Al reproducir el historial real en unos 220 puntos de tres proyectos, no faltó ni sobró ningún cambio en unos 13 000 punteros a código, fuentes y pruebas. En unas 400 ediciones de los documentos de la propia herramienta, pidió las 305 revisiones que hacían falta.

## Las claves `x-` guardan lo que solo necesita la herramienta

Las versiones futuras no definirán claves `x-`, los consumidores no deben rechazarlas y los productores deben conservarlas (OKF v0.3 §4.1, §11). La herramienta guarda ahí unas cuantas decenas de claves, como las rutas de código que pertenecen a un documento, sus pruebas y las huellas digitales. Véase [Los valores de herramienta bajo claves simples que definió una versión posterior de la especificación provocaron una advertencia del validador 4 veces de 4, y bajo claves x-, 0 de 4; unos 620 bloques de frontmatter ajenos a OKF no tenían ninguna de esas claves](../extensions/keep-tool-data-in-extension-keys.md).

```yaml
x-acme-paths: [src/retry/]
x-acme-fingerprint: 4c7d0e9a12b3f655
```

La huella digital abarca `type`, `title`, `description` y el cuerpo normalizado. En unos 8700 y 7200 cambios de documentos de dos repositorios, no cambió en el 69 % y el 70 % de ellos ([Calcular la huella digital sobre el contenido normalizado](../extensions/fingerprint-normalized-content.md)).

## Los enlaces del cuerpo llevan las relaciones a cualquier otro lector

Las herramientas genéricas construyen su grafo a partir de los enlaces del cuerpo y de los campos de ruta con nombre, no de las claves `x-` (OKF v0.3 §6.2, §6.4). La herramienta escribe las mismas relaciones al final del cuerpo, entre marcas, y deja ese bloque fuera de la huella digital:

```markdown
<!-- acme-generated-links: start -->
- Refines: [ARCH-0003 Job processing](../architecture/ARCH-0003.md)
<!-- acme-generated-links: end -->
```

Cinco herramientas genéricas encontraron 0 de 3 relaciones cuando solo estaban en claves `x-`, y 3 de 3 cuando ya estaba el bloque. Un agente capaz de buscar respondió bien en los dos casos, porque los ID son texto corriente ([Las herramientas genéricas ignoran las claves de extensión](../limits/generic-tools-ignore-your-extensions.md)).

## La herramienta reconstruye `index.md`

Las líneas de índice tienen la forma `* [Title](url) - description`, y un productor que regenera el índice raíz debe conservar su frontmatter (OKF v0.3 §8, §8.1). La herramienta escribe el índice de cada directorio a partir de los documentos, con un encabezado por tipo:

```markdown
# Design

* [DES-0012 Retry queue](DES-0012-retry-queue.md) - Failed jobs wait in a queue and are retried with a growing delay.
```

En un bundle nuevo, un commit en bloque que se saltó la reconstrucción hizo fallar una comprobación en la rama principal; la reconstrucción tocó 83 documentos, el 41,3 % de los cambios de documentos de ese bundle ([Empezar un bundle desde cero](starting-from-nothing.md)).

## Los niveles de confianza salen de `generated` y `verified`

Solo cuentan los eventos de `verified` iguales o posteriores a `generated.at`. Un evento `human:` vigente hace que la página quede revisada por una persona; cualquier otro evento vigente, confirmada por una máquina, y sin ninguno queda sin verificar (OKF v0.3 §5.2, §5.3, §7):

```yaml
generated: { by: team:acme, at: "…" }
verified:
  - { by: "human:docs-lead", at: "…" }   # older than generated.at, so history
```

La herramienta adelanta `generated.at` con cada edición significativa y calcula el nivel cuando se le pide. Con `status` (§5.4), una página `draft` que incumple una regla recibe una advertencia, y una página `stable`, un error ([Usar solo draft, stable y deprecated](../trust/three-status-values.md)). En los documentos de la propia herramienta, las revisiones pasaron a ser historial 40 veces en unas dos semanas ([Cuando un agente reescribe una página, la revisión humana pasa a ser historial](../trust/ai-edits-demote-human-review.md)).

## Dos números de versión

El índice raíz declara `okf_version` (OKF v0.3 §8.1), y antes de la 1.0 una versión menor puede romper la compatibilidad (§12). La herramienta escribe `okf_version` al crear un bundle. Aparte, cada documento guarda en una clave `x-` la versión de la forma propia de la herramienta, de modo que una actualización migra solo los documentos que siguen en una forma antigua:

```yaml
x-acme-shape-version: "3"
```

En 23 de 24 bundles de trazabilidad, los documentos llevan entre 2 y 94 valores de versión. Para una migración, la comprobación señaló unos 160 de los unos 650 documentos de la herramienta ([Dar a cada documento la versión de su forma](../extensions/version-your-document-shape.md)).

## Si se quita una parte, el trabajo se detiene

Copiamos un bundle de proyecto de 33 documentos y quitamos una parte cada vez de todos los documentos. Después contamos lo que hacía la herramienta. Cada ejecución dio la misma salida dos veces.

| Lo que se quitó de todos los documentos | Documentos que reconocía | Objetivos de las reglas | Documentos y pruebas a los que llega un cambio | Revisiones pedidas tras editar los 33 |
|---|---|---|---|---|
| Nada | 33 | 50 | 21 | 27 |
| `type` | 0 | 0 | sin respuesta | 0 |
| Las relaciones de una clave `x-` | 33 | 50 | 0 | 0 |
| Las huellas digitales de las claves `x-` | 33 | 50 | 21 | 0 |
| Todo el frontmatter | 0 | 0 | sin respuesta | 0 |

Sin `type`, la herramienta no contaba un archivo como documento, aunque conservara su clave de ID. Sin la clave de relaciones, no encontraba ningún alcance, aunque el cuerpo seguía enumerando las mismas relaciones como enlaces. Sin huellas digitales, marcaba como no comprobados los 33 documentos y unos 70 enlaces, y ya no podía elegir los 27 a los que llegaba un cambio.

## Antes de OKF, un formato propio

Al principio guardábamos esta información en un formato YAML propio, comprobado con código propio. Resultó que lo que queríamos se podía hacer en OKF, así que nos pasamos. Con un formato propio, cada programa que lo lea hay que escribirlo uno mismo; un bundle de OKF lo lee cualquier programa que lea Markdown y YAML. Los propios requisitos de la herramienta dan el motivo en una línea: los documentos son conformes con OKF para compartir un mismo formato con documentos escritos para otros fines. No conservamos cifras del formato anterior, así que esta página no compara los dos.

## Lo que la especificación no da a la herramienta

- **Tipos de relación.** Los enlaces no tienen tipo (OKF v0.3 §2), y las relaciones con tipo se aplazaron (§12.2). Los cuatro tipos de relación de la herramienta son suyos, y el validador oficial no informó de una ruta rota dentro de una clave `x-`.
- **Contenido desactualizado.** Ninguna clave estándar guarda un hash del contenido (§4.1, §5). Las huellas digitales y las nuevas revisiones son trabajo de la herramienta.
- **Reglas.** Solo `type` es obligatorio. El checker de la herramienta ejecuta más de 130 comprobaciones, ninguna procedente de la especificación; la conformidad (§11) es un mínimo.
- **Mejor detección o mejores respuestas.** Pasar los documentos a la forma de OKF no mejoró la detección de contenido desactualizado ni la exactitud de las respuestas de un LLM en nuestras pruebas ([Beneficios y costos](benefits-and-costs.md)).

Lo que queda a criterio de cada productor está en [Qué deja abierto la especificación](what-the-spec-leaves-to-you.md). Si no hace falta ninguna de las partes anteriores, conviene leer [Cuándo no usar OKF](when-not-to-use-okf.md).

## Cómo lo sabemos

Nivel de evidencia: `measured` para lo que afirma el título. Quitamos `type`, la clave de relaciones, las huellas digitales o todo el frontmatter de una copia de un bundle de 33 documentos. Contamos los documentos reconocidos, los objetivos de las reglas, el alcance desde las dos necesidades de nivel superior y las revisiones pedidas después de editar todos los documentos. Cada eliminación dejó su trabajo en cero. Es una sola herramienta y un solo bundle; otra herramienta podría leer otras claves.

La correspondencia de la primera tabla sale de leer la documentación, la configuración y el código de la herramienta; las demás cifras, de las páginas enlazadas. La reproducción procede del registro que guardó la propia herramienta de una ejecución, al principio de su vida; no la repetimos. Solo detecta cambios en archivos a los que apunta algún documento (12 de los 221 commits que tocaron código no tocaron ninguno de ellos), y su parte de documentos abarca solo los documentos de la propia herramienta, escritos por un equipo. No contamos si un equipo sin estas partes de la especificación consigue menos, con qué frecuencia se usan las listas de impacto ni nada sobre el formato anterior.
