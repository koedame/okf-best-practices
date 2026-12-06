---
type: Practice
title: Añadir las claves de OKF sobre el frontmatter que ya existe
description: Cuando una herramienta ya lee el frontmatter de las páginas, se añaden type, title y description al principio y se deja cada clave existente tal como está. Se aceptan los avisos del validador que eso produce, y solo se renombra una clave cuando choca con una que define la especificación.
tags: [frontmatter, migration, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/add-keys-without-breaking-existing-ones.md
x-okfbp-source-sha256: "d096cd446878fdadb9c72da0a2a3775002a8385c3d3c2ce54429b31890e91f04"
---

# Añadir las claves de OKF sobre el frontmatter que ya existe

Las páginas que ya tienen frontmatter pueden incorporarse a un bundle sin perderlo. Añadimos tres claves al principio de unas 1000 páginas existentes y no cambiamos nada más, así que el script que lee esas páginas siguió funcionando sin ningún cambio.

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

Se insertan líneas; no se carga el YAML para volver a escribirlo. Si una biblioteca de YAML vuelve a serializar el bloque, reordena las claves, cambia las comillas y pierde los comentarios. La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) dice que un productor que modifica un archivo existente NO DEBERÍA reformatear los valores que no cambió, y DEBE conservar las claves que no conoce (OKF v0.3 §4, §4.1). Véase [conservar lo que no se tocó](../extensions/preserve-what-you-did-not-touch.md).

## Qué dijo el validador y por qué lo aceptamos

El validador oficial encontró en las fichas dos tipos de hallazgos, y ninguno era un error:

- Unos 1100 avisos por claves sin prefijo `x-`. La especificación dice que los productores DEBERÍAN nombrar sus propias claves `x-<producer>-<name>` (OKF v0.3 §4.1). Nuestras claves `id`, `name` y demás ya existían antes del bundle.
- Unas 1500 advertencias por `sources`. Las fichas usaban `sources` para su propia lista de referencias, con su propia forma. La especificación también define `sources`, y exige un `resource` en cada elemento (OKF v0.3 §5.1). Nuestros elementos tenían una URL bajo otra clave, así que el validador los señaló.

Aceptamos ambos. Los consumidores NO DEBEN rechazar las claves desconocidas (OKF v0.3 §4.1, §11), así que cualquier herramienta de OKF puede seguir leyendo las fichas: simplemente omite lo que no entiende. Renombrar habría exigido cambiar a la vez el script y todas las fichas sin que ningún lector lo aprovechara.

El segundo hallazgo es el que conviene comprobar antes de empezar. Se comparan los nombres de las claves existentes con las claves que define la especificación: `type`, `title`, `description`, `resource`, `tags` (OKF v0.3 §4.1) y `sources`, `generated`, `verified`, `status`, `stale_after`, `superseded_by` (OKF v0.3 §5). Una colisión significa que un consumidor de OKF lee el valor con el significado que le da OKF. En el caso de `sources` eso produjo advertencias. En el de `status` cambiaría el comportamiento: un valor fuera de `draft | stable | deprecated` se trata como no estable y sale del conocimiento vigente (OKF v0.3 §5.4).

## Qué cuesta y cuándo no conviene hacerlo

El costo es un validador ruidoso. Con unos 2600 hallazgos que no son errores en un solo directorio, cuesta ver un problema real, así que conviene filtrar del informe los ya conocidos o leerlo por categorías.

Conviene renombrar en lugar de superponer cuando:

- Una clave existente choca con una clave de la especificación y significa otra cosa.
- La herramienta que lee las claves es barata de cambiar. Si sus datos pasan a claves `x-`, el bundle queda más limpio; véase [mantener los datos de la herramienta en claves de extensión](../extensions/keep-tool-data-in-extension-keys.md), y el prefijo se elige una sola vez, como explica [elegir el prefijo pronto](../extensions/choose-your-prefix-early.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Lo hicimos con unas 1000 fichas; después ejecutamos una vez el validador oficial y contamos los hallazgos por tipo. El script de lectura siguió funcionando con las mismas claves. No probamos otras herramientas de OKF con las fichas más allá del validador oficial.
