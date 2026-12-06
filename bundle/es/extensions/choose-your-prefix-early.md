---
type: Pitfall
title: Renombrar un prefijo de extensión obliga a reescribir todas las páginas y todas las herramientas
description: Pusimos a nuestra primera clave de extensión el nombre de un repositorio y dos días después la renombramos con el de la organización, lo que afectó a 17 páginas, al checker y a sus pruebas. Conviene elegir de una vez el nombre del productor en x-<producer>-<name>, antes de que la primera página lo lleve.
tags: [extensions, frontmatter, naming]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/choose-your-prefix-early.md
x-okfbp-source-sha256: "5a1de870e809e283bb20bc6fdf3ca3deebeb905691cfb363650f2110e594d899"
---

# Renombrar un prefijo de extensión obliga a reescribir todas las páginas y todas las herramientas

El prefijo de una clave de extensión forma parte de cada página que la lleva y de cada herramienta que la lee. Conviene decidir la parte del productor de `x-<producer>-<name>` antes de que la primera página la use, y darle el nombre de quien produce el bundle, no el del repositorio en el que da la casualidad de que está.

## Qué ocurrió

Añadimos una clave de hash a las páginas de un pequeño bundle de registros de diseño. Cada página registraba el hash del archivo de configuración que describe, de modo que un checker pudiera saber cuándo cambiaba el archivo y la página no. Le dimos a la clave el nombre del repositorio donde estaba el bundle, algo como `x-notes-sha256`.

Dos días después fijamos el nombre de actor que usan nuestras páginas en `generated.by`, un actor `team:` con el nombre de la organización ([OKF v0.3 §7](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). El prefijo de la clave y el nombre del actor ya no coincidían: uno decía «repositorio» y el otro «organización». Renombramos la clave para que ambos nombraran al mismo productor.

El renombrado afectó a:

- 17 páginas del bundle (solo el nombre de la clave; los valores de hash no cambiaron),
- el checker que lee y escribe la clave,
- las pruebas del checker,
- dos registros de decisión que mencionaban la clave por su nombre.

Fue un solo commit y se incorporó sin problemas. Salió barato solo porque lo hicimos pronto.

## Qué hicimos

Ahora elegimos primero el nombre del productor y usamos el mismo nombre en todos los lugares donde el bundle dice quién lo hizo.

```yaml
---
type: Design Record
title: Backup schedule
description: Which jobs back up which volumes, and how often.
generated:
  by: team:acme
x-acme-sha256: 3f1c9a0e5b7d2c48
---
```

Las reglas que seguimos:

- **La parte del productor nombra a quien produce el bundle.** Una organización, un equipo o una herramienta con un nombre estable. No un repositorio, un directorio o un nombre de proyecto que pueda renombrarse o fusionarse.
- **Un solo nombre de productor por productor.** Si el actor `team:` dice `acme`, las claves dicen `x-acme-…`. Así un lector puede ver que la clave y el actor proceden del mismo lugar.
- **Decidir antes de que la primera página lleve la clave.** El costo de un renombrado es una edición por cada página que lleva la clave, más todas las herramientas y pruebas que la nombran. En nuestro caso fueron 17 páginas. El prefijo de nuestra herramienta de trazabilidad, que llegó unas dos semanas antes de que hiciéramos el recuento, ya está en unos 2700 archivos de un repositorio (unas 16 000 líneas) y en unos 650 de otro.

Un renombrado a medias es peor que ninguno, y falla sin avisar. En una copia de los documentos de la propia herramienta, renombramos el prefijo solo en las páginas y dejamos la herramienta sin cambios. Antes del renombrado, el lint de la herramienta informaba de 0 errores y nombraba unos 180 documentos en sus resultados. Después, el lint seguía informando de 0 errores, pero nombraba 1 documento: la herramienta ya no reconocía ninguna de las páginas como suya. La única señal fueron unas 530 advertencias del lado de las pruebas, que decían que había pruebas que apuntaban a ID de documento que la herramienta no conocía.

La especificación solo recomienda la forma: «Producers SHOULD name their own keys `x-<producer>-<name>`» (los productores DEBERÍAN nombrar sus propias claves `x-<producer>-<name>`), y promete que las versiones futuras «will not define keys that start with `x-`» (no definirán claves que empiecen por `x-`) (OKF v0.3 §4.1). Qué cuenta como productor se deja a criterio de cada equipo.

## Qué cuesta y cuándo no vale la pena

Elegir un nombre cuesta una conversación, una sola vez. La decisión que nos saltamos fue «¿quién es el productor?», y la respuesta no era obvia al principio: el bundle vivía en un repositorio, lo escribían personas y agentes, y lo leía un checker. Al final, el nombre que importaba era el que ya usábamos para la autoría.

Si las claves están en un puñado de páginas y solo las lee un script, un renombrado posterior es una búsqueda y sustitución breves. No conviene retrasar un primer bundle para debatir un prefijo. Conviene retrasarlo solo el tiempo necesario para responder a «¿quién diría un desconocido que hizo esto?».

Un renombrado tiene además un costo más discreto que no llegamos a sufrir: las herramientas fuera de nuestro control que ya leen la clave antigua. Los consumidores no deben rechazar claves desconocidas (OKF v0.3 §4.1, §11), así que una clave antigua en la copia de otra persona se ignora en lugar de rechazarse. Los datos que contiene se pierden para quien lea con el nombre nuevo.

## Cómo lo sabemos

Nivel de evidencia: `measured`. El renombrado nos ocurrió una vez, a pequeña escala, y contamos las páginas y los archivos de ese commit: cambiaron 22 archivos. El tamaño que tendría hoy un renombrado sale de contar una vez, en el control de versiones, los archivos y las líneas que llevan el prefijo de nuestra herramienta de trazabilidad. El renombrado a medias lo probamos una vez, en una copia, ejecutando el lint de la herramienta antes y después. No llevamos a cabo un renombrado completo con el tamaño actual, así que no tenemos una cifra del tiempo que llevaría.

Un problema relacionado nos afectó más tarde, cuando la misma clave de hash y la huella digital de otra herramienta acabaron haciendo el mismo trabajo: véase [Dos mecanismos de huella digital acabaron haciendo el mismo trabajo](../staleness/one-fingerprint-mechanism.md). Para saber por qué un actor `team:` nunca cuenta como revisión humana, véase [Un actor team nunca es una revisión humana, así que conviene elegir antes los nombres de actor](../trust/team-is-not-human.md).
