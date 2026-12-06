---
type: Practice
title: Añadir las claves de OKF sobre el frontmatter que ya existe
description: Cuando una herramienta ya lee el frontmatter de las páginas, se añaden type, title y description al principio y se deja cada clave existente tal como está. Se aceptan los avisos del validador que eso produce, y solo se renombra una clave cuando choca con una que define la especificación.
tags: [frontmatter, migration, extensions]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/add-keys-without-breaking-existing-ones.md
x-okfbp-source-sha256: "f9be9a6be40e59a6d17b268e44aabc43662aff5919270b4031aa5f422ab4fb94"
---

# Añadir las claves de OKF sobre el frontmatter que ya existe

Las páginas que ya tienen frontmatter pueden incorporarse a un bundle sin perderlo. Añadimos tres claves al principio de unas 1000 páginas existentes y no cambiamos nada más, así que el script que lee esas páginas siguió funcionando sin ningún cambio. Medimos las dos mitades: cada ficha ganó exactamente tres líneas y no perdió ninguna, y el script devolvió una salida idéntica antes y después.

## Qué ocurrió

Teníamos una biblioteca de unas 1000 fichas de referencia. Cada ficha ya llevaba frontmatter: un identificador, un nombre, una lista de situaciones en las que se aplica la ficha, sus fuentes y algunos campos más. Un script lee esas claves para buscar y listar las fichas. Renombrarlas para adaptarlas a OKF habría supuesto cambiar a la vez el script, sus pruebas y todas las fichas.

## Qué hicimos

Pusimos `type`, `title` y `description` al principio de cada ficha y dejamos cada línea existente donde estaba. `title` repite el nombre que ya tenía la ficha. Una prueba falla si alguna vez difieren, de modo que las dos copias no pueden desfasarse.

![Solo se añaden tres líneas; cada clave que lee la herramienta existente se conserva byte a byte.](add-keys-without-breaking-existing-ones.svg)

Antes:

```markdown
---
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

Después:

```markdown
---
type: Reference
title: Retry with jitter
description: Spread retries with a random delay so that clients that failed together do not retry together.
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

Se insertan líneas; no se carga el YAML para volver a escribirlo. Si una biblioteca de YAML vuelve a serializar el bloque, puede reordenar las claves, cambiar las comillas y perder los comentarios. Lo probamos después con las fichas tal como estaban antes de la migración: cargar el bloque de frontmatter de cada una con una biblioteca de YAML habitual de Python y volver a volcarlo con la configuración por defecto cambió los bytes de todas las fichas, sobre todo porque volvía a partir las líneas largas. Con el ajuste de líneas desactivado, siguió cambiando el 36 % de ellas, y las pocas fichas con comentarios los perdieron. La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) dice que un productor que modifica un archivo existente NO DEBERÍA reformatear los valores que no cambió, y DEBE conservar las claves que no conoce (OKF v0.3 §4, §4.1). Véase [conservar lo que no se tocó](../extensions/preserve-what-you-did-not-touch.md).

## Qué dijo el validador y por qué lo aceptamos

El validador oficial encontró en las fichas dos tipos de hallazgos, y ninguno era un error:

- Unos 1000 avisos por claves sin prefijo `x-`, uno por ficha. La especificación dice que los productores DEBERÍAN nombrar sus propias claves `x-<producer>-<name>` (OKF v0.3 §4.1). Nuestras claves `id`, `name` y demás ya existían antes del bundle.
- Unas 1500 advertencias por `sources`, repartidas entre todas las fichas. Las fichas usaban `sources` para su propia lista de referencias, con su propia forma. La especificación también define `sources`, y exige un `resource` en cada elemento (OKF v0.3 §5.1). Nuestros elementos tenían una URL bajo otra clave, así que el validador los señaló.

Aceptamos ambos. Los consumidores NO DEBEN rechazar las claves desconocidas (OKF v0.3 §4.1, §11), así que cualquier herramienta de OKF puede seguir leyendo las fichas: simplemente omite lo que no entiende. Renombrar habría exigido cambiar a la vez el script y todas las fichas sin que ningún lector lo aprovechara.

El segundo hallazgo es el que conviene comprobar antes de empezar. Se comparan los nombres de las claves existentes con las claves que define la especificación: `type`, `title`, `description`, `resource`, `tags` (OKF v0.3 §4.1) y `sources`, `generated`, `verified`, `status`, `stale_after`, `superseded_by` (OKF v0.3 §5). Una colisión significa que un consumidor de OKF lee el valor con el significado que le da OKF. En el caso de `sources` eso produjo advertencias. En el de `status` cambiaría el comportamiento: un valor fuera de `draft | stable | deprecated` se trata como no estable y sale del conocimiento vigente (OKF v0.3 §5.4).

## Qué cuesta y cuándo no conviene hacerlo

El costo es un validador ruidoso. Con unos 2500 hallazgos que no son errores en un solo directorio, cuesta ver un problema real, así que conviene filtrar del informe los ya conocidos o leerlo por categorías.

Conviene renombrar en lugar de superponer cuando:

- Una clave existente choca con una clave de la especificación y significa otra cosa.
- La herramienta que lee las claves es barata de cambiar. Si sus datos pasan a claves `x-`, el bundle queda más limpio; véase [mantener los datos de la herramienta en claves de extensión](../extensions/keep-tool-data-in-extension-keys.md), y el prefijo se elige una sola vez, como explica [elegir el prefijo pronto](../extensions/choose-your-prefix-early.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`, en una biblioteca de unas 1000 fichas. Leímos el diff de cada ficha en la migración: todas ganaron las mismas tres líneas al principio de su frontmatter, y no se eliminó ni se cambió ninguna línea existente. Ejecutamos el script de lectura sobre las fichas de antes y de después de la migración con cinco consultas distintas, y las cinco salidas fueron idénticas. Volvimos a ejecutar el validador oficial de la v0.3 y contamos sus hallazgos en las fichas por tipo: unos 1000 avisos y unas 1500 advertencias, ningún error. La ida y vuelta por YAML fue un experimento aparte sobre una copia, con una biblioteca y su configuración por defecto; una biblioteca que conserve los comentarios y la disposición puede cambiar menos. Cada comprobación es determinista y se ejecutó una vez. No probamos otras herramientas de OKF con las fichas más allá del validador oficial.
