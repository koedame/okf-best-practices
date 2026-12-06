---
type: Practice
title: Poner los campos de confianza solo en las páginas que deben mantenerse al día con una fuente
description: Al añadir sources y un hash del contenido a todas las páginas (unas 215) no encontramos nada que el historial de versiones no detectara ya, y de una muestra aleatoria de 40 advertencias, 36 no necesitaban ninguna corrección. Conservamos sources, generated y verified en un solo bundle de 17 páginas de diseño que siguen 11 archivos de configuración, y una prueba falla cuando uno de esos archivos cambia y su página no.
tags: [trust, sources, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/trust-fields-where-they-pay.md
x-okfbp-source-sha256: "fdf6dcc1db84e61b0b003cd13135a89e739b55dabd059aca9f093ad0bc46fb9b"
---

# Poner los campos de confianza solo en las páginas que deben mantenerse al día con una fuente

Los campos de procedencia y de confianza de OKF son opcionales. Conviene escribirlos donde una herramienta vaya a actuar sobre ellos y omitirlos en el resto. En nuestras páginas, ponerlos en todas partes no aportó nada que el historial de versiones no nos diera ya.

## Qué define la especificación

Todo lo de esta parte de [la especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) es opcional (OKF v0.3 §5).

| Clave | Qué dice la especificación |
|---|---|
| `sources` | Una lista. Cada entrada necesita `resource`: una URL o una ruta del bundle que se pueda seguir, o la descripción de un ámbito que no se puede seguir. `id`, `title`, `author`, `usage_count` y `last_modified` son opcionales. Las fuentes aportan señales, no puntuaciones. Para citar una fuente en una afirmación concreta, se usa su `id` como etiqueta de nota al pie. (§5.1) |
| `generated` | `{ by, at }`, con `by` obligatorio. `generated.at` es el último cambio significativo del contenido; los espacios en blanco, el formato y las reparaciones de enlaces no lo actualizan. (§5.2) |
| `verified` | Una lista de eventos `{ by, at }`, con ambas claves obligatorias; un evento al que le falte una se ignora. Un solo evento puede escribirse como mapeo. (§5.2) |
| nivel de confianza | Se calcula a partir de los eventos `verified` vigentes. Véase [Un actor team nunca es una revisión humana](team-is-not-human.md). (§5.3) |
| `status`, `stale_after` | Ciclo de vida. Véanse [Usar solo draft, stable y deprecated](three-status-values.md) y [Dejar stale_after vacío salvo que la fecha de revisión sea real](stale-after-or-history.md). (§5.4, §5.5) |

Los instantes son date-times RFC 3339 o fechas completas. Un date-time sin desplazamiento horario no es válido, y `generated.at` y `verified[].at` deberían ser date-times (OKF v0.3 §5). No hay ninguna clave para un hash del contenido. Un hash va en una clave de extensión llamada `x-<producer>-<name>` (OKF v0.3 §4.1).

## Qué ocurrió

Queríamos saber cuándo una guía práctica se queda atrás respecto de los scripts y la configuración que describe. Una idea era dar a cada página un hash de cada archivo del que depende y señalar la página cuando un hash dejara de coincidir.

Lo probamos con unos cinco meses de historial (unos 2200 commits). Añadir `sources` con un hash a todas las páginas supuso tocar unas 215 páginas y añadir unas 3800 líneas de frontmatter. El resultado:

- Un detector que tomaba del historial de versiones la última edición de cada página, y del cuerpo las rutas de archivo como dependencias, produjo los mismos candidatos. Los hashes del frontmatter no aportaron nada que el detector no encontrara ya.
- De unas 1900 advertencias, leímos una muestra aleatoria de 40. Cuatro (10 %) apuntaban a un texto que se había quedado incorrecto o incompleto. El otro 90 % no necesitaba ninguna corrección.

Por eso no añadimos campos de confianza a esas páginas.

Pocos días después tuvimos el problema contrario en otro lugar. Mientras se movían servicios entre máquinas, en cada uno de tres cambios se pasó por alto un ajuste o un registro que otro componente leía, porque nada mostraba en un solo sitio dónde estaba cada estado y quién lo leía. Aquí sí compensaba asumir el costo de un enlace estricto y obligatorio entre la página y el archivo.

## Qué hicimos

Pusimos los campos de confianza en un solo bundle: 17 páginas de diseño que describen cómo está montado el sistema. Cada página lista los archivos de configuración en los que se basa, con un hash en una clave de extensión:

```yaml
---
type: Design Record
title: Where job state lives
description: Which machine holds each queue and lock, and which services read them.
sources:
  - id: compose
    resource: https://git.example.com/acme/ops/blob/main/compose.yaml
    x-acme-sha256: "4be1c07f9a2d3e58"
generated: { by: "team:acme", at: "<time of last meaningful change>" }
verified:
  - { by: "team:acme", at: "<time of last check>" }
---
```

Funciona gracias a dos reglas:

- **Todo archivo de configuración de una lista fija de 11 debe aparecer en los `sources` de alguna página.** Un archivo estructural nuevo sin página hace fallar la prueba.
- **Cuando cambia un archivo de la lista y el hash de su página no coincide, falla la batería completa de pruebas.** La corrección consiste en volver a leer la página, corregirla, registrarla con nuestro comando de sellado y añadir una línea a `log.md`.

![Los campos de confianza se pusieron solo donde un desajuste debe detener el trabajo.](trust-fields-where-they-pay.svg)

Todos los demás bundles llevan `type`, `title` y `description`, y ningún campo de confianza. Su contenido desactualizado se detecta a partir del historial de versiones; véase [Dejar stale_after vacío salvo que la fecha de revisión sea real](stale-after-or-history.md).

## Qué cuesta y cuándo no conviene hacerlo

- Un cambio solo en un comentario de un archivo de la lista también hace fallar la prueba. Entonces hay que volver a leer la página y sellarla. Lo aceptamos: volver a leer 1 de 17 páginas es barato, y queríamos «siempre» en lugar de «casi siempre».
- Las páginas sin hashes no pueden comprobarse por sí solas. Si se entrega una sola página a otra organización o herramienta sin acceso al historial, nada en ella demuestra que esté al día. Si surge esa necesidad, conviene añadir `sources` con un hash a esas páginas.
- Si las páginas no están en control de versiones, el historial no puede sustituir a los campos, y la comparación anterior no se aplica.

Poner los campos en todas partes tiene además un costo que llega más tarde: cuesta quitarlos. Un bundle de proyecto da un hash de contenido a cada uno de sus unos 210 documentos, y `sources` a 156 de ellos. La mayoría de esas fuentes apuntaban a archivos de otro repositorio. Después, los archivos se sacaron de ese repositorio y se llevaron al bundle, y las fuentes se dejaron como estaban. Ahora 147 de 160 fuentes apuntan a archivos que ya no existen, y el checker del bundle no informa de ellas. Las propias reglas del bundle las conservan a propósito: quitarlas marcaría para una nueva comprobación unos 310 enlaces a esos documentos. Los campos se quedan porque quitarlos sale caro, no porque algo los use.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en una sola ocasión: una reproducción de unos 2200 commits a lo largo de unos cinco meses, unas 215 páginas y una muestra aleatoria de 40 advertencias. Las páginas seguían OKF v0.2 en aquel momento. Las reglas del bundle de diseño tienen nivel `experienced`: están en vigor desde entonces, y la prueba falla cuando cambia un archivo de la lista. El bundle de proyecto con fuentes muertas se contó una vez, resolviendo cada valor de `resource` que contiene, unos 12 días después de crearse. Un segundo bundle de proyecto, más grande, muestra el mismo patrón: unos 800 de sus documentos llevan `sources`, y unas 640 de esas fuentes apuntan a archivos que se eliminaron de otro repositorio; los cambios los siguen detectando sus enlaces con tipo y siete entradas que vigilan documentos que siguen guardados en otro sitio.

Los resultados de cada equipo dependerán de cuántas de sus páginas repiten el contenido de archivos que cambian a menudo.
