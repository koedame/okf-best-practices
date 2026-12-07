---
type: Comparison
title: OKF sobre Markdown sin más aporta tipos, índices y comprobaciones
description: Una página de OKF es una página Markdown corriente con unas líneas de frontmatter. La diferencia es que cada página tiene un tipo, cada directorio puede listar sus páginas y un checker puede hacer cumplir ambas cosas. Si nadie va a leer el índice ni a ejecutar el checker, basta con Markdown sin más.
tags: [markdown, index, checks, comparison]
x-okfbp-nav-title: "OKF y Markdown sin más"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-plain-markdown.md
x-okfbp-source-sha256: "9de67c94d1578e1e89636d114326ad4a4be81a6d7a385be147de39a1bb77e4a1"
---

# OKF sobre Markdown sin más aporta tipos, índices y comprobaciones

OKF no sustituye a Markdown. Un concepto es un archivo Markdown con frontmatter YAML que declara un `type` (OKF v0.3 §3.2, §4.1). Lo que se gana frente al Markdown sin más es un tipo en cada página, un índice de cada directorio y la posibilidad de comprobar ambas cosas con una máquina. El costo es una línea en un índice por cada página y un checker que ejecutar.

Pasamos a OKF unas 360 páginas existentes de Markdown sin más, directorio a directorio, y desde entonces escribimos las páginas nuevas en OKF.

## En qué es mejor el Markdown sin más

- **Sin carga adicional.** Una página nueva es un archivo nuevo. No hay frontmatter que escribir, ni línea de índice que añadir, ni comprobación que superar.
- **Todas las herramientas lo leen igual.** Los renderizadores, las wikis, los generadores de sitios y los límites de tamaño dan por hecho que una página empieza por su contenido. El frontmatter es lo primero que se rompe al enviar un archivo a otro sitio (véase [el frontmatter rompe las exportaciones](../adopt/frontmatter-breaks-exports.md)).
- **Sin sobresaltos entre versiones.** Markdown no cambia sin previo aviso. OKF todavía no ha llegado a la 1.0, y una versión menor puede contener cambios importantes (OKF v0.3 §12). Véase [cuatro cambios importantes en dos actualizaciones](../versions/four-breaking-changes-in-two-upgrades.md).
- **La búsqueda funciona igual de bien.** En nuestra prueba, un agente respondió igual de bien a las mismas 24 preguntas sobre páginas sin más y con forma OKF (véase [OKF y la búsqueda](okf-and-search.md)).

Para un puñado de páginas que mantiene una sola persona, estos puntos suelen pesar más.

## Lo que añade OKF

### Un tipo en cada página

`type` es la única clave que la especificación exige siempre (OKF v0.3 §4.1). La especificación no fija los valores; los consumidores deben aceptar tipos desconocidos. Fijamos un vocabulario propio y reducido, de modo que una herramienta pueda distinguir un registro de decisión de una guía práctica sin leerla. Véase [fijar el vocabulario de tipos](../frontmatter/fix-the-type-vocabulary.md).

### Un índice de cada directorio

Un `index.md` lista los conceptos de un directorio, una línea para cada uno, con la descripción del concepto (OKF v0.3 §8). Exigimos además `title` y `description` en cada página, que la especificación deja como opcionales, para que cada línea del índice diga algo (véase [exigir tres claves](../frontmatter/require-three-keys.md)). Leer un solo índice responde a «¿qué tenemos sobre esto?» sin abrir cada archivo.

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### Cosas que una máquina puede comprobar

El Markdown sin más no tiene ninguna regla que un checker pueda exigir. Con tipos e índices, hay varias. Un checker que escribimos se ejecuta en el conjunto de pruebas y antes de que un cambio entre, y falla ante:

- una página nueva sin frontmatter, o con un `type` fuera de nuestro vocabulario,
- una página a la que no llega ningún índice,
- un enlace de índice que no apunta a nada.

Para una página inaccesible imprime la línea que hay que añadir, no solo el problema:

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

Esta es la diferencia que más nos importó. Antes, «las páginas nuevas necesitan un resumen y deben estar en la lista» era una frase de una guía de contribución. Ahora es una prueba que falla. Véase [todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md).

## El paso de uno a otro es gradual

Un archivo `.md` sin frontmatter, o sin `type`, no es un concepto. Los consumidores lo omiten, y no afecta a la conformidad (OKF v0.3 §3.2). Así que las páginas migradas y las no migradas pueden convivir en el mismo bundle, y se puede convertir un directorio cada vez. Véase [los bundles mixtos son válidos](../adopt/mixed-bundles-are-valid.md). Convertimos unas 360 páginas en una tarde, seis días después de decidirlo: el 99 % de ellas en unas dos horas y media, con varias sesiones de trabajo en paralelo, cada una en sus propios directorios. Hasta que se terminó el último directorio, las páginas convertidas y las no convertidas convivieron sin romper nada.

## Qué cuesta

- **Una línea de índice por página, para siempre.** Cada página que se añade o se elimina cambia un índice. Dos de nuestros índices de documentación pasaron de unas 180 y 220 líneas al terminar el paso a OKF a unas 225 y 230 líneas diez días después, y uno que lista unas 1000 fichas de referencia tiene unas 1000 líneas. Véase [los índices crecen](../index-and-log/indexes-grow.md).
- **Un checker que ejecutar y mantener rápido.** Con unas 1700 páginas, nuestro primer checker tardaba entre 4,0 y 4,9 segundos por ejecución. Véase [acelerar el checker](../checks/make-the-checker-fast.md).
- **Fallos en las herramientas de alrededor.** Una comprobación de tamaño en una página de entrada falló en cuanto se añadió el frontmatter, porque contaba el frontmatter. Las páginas que enviamos a una wiki habrían mostrado su frontmatter como texto, así que primero cambiamos las herramientas de envío. Ambos casos fueron arreglos en las herramientas que rodean al bundle, no en el bundle (véase [OKF frente a una wiki](okf-and-a-wiki.md)).
- **Ninguna mejora en la exactitud de las respuestas** para las preguntas que la búsqueda ya resuelve.

## Cuándo quedarse con Markdown sin más

Conviene quedarse con Markdown sin más si nadie va a leer los índices, nadie va a ejecutar el checker o las páginas son tan pocas que el listado de un directorio basta para saber qué existe. Conviene pasar a OKF cuando se quiere que una regla como «cada página está en la lista y resumida» la haga cumplir una prueba y no la memoria.

## Cómo lo sabemos

Nivel de evidencia: `experienced`, con algunas cifras. El número de páginas, el tiempo que llevó el paso y los recuentos de líneas de los índices están medidos a partir de nuestro historial. Ese mismo día añadimos también frontmatter a unas 1100 páginas de otros directorios, la mayoría fichas de referencia, que no entran en la cifra de «unas 360». Las pruebas del checker cubren que falle en los casos enumerados arriba. Cuántas veces detuvo un cambio real no podemos decirlo: en los dos días de registros de pruebas que conservamos, todos los fallos de las comprobaciones del bundle fueron una huella digital de revisión que había que actualizar, y ninguno fue un frontmatter ausente, un tipo desconocido, una página inaccesible ni un enlace roto. No medimos el tiempo de lectura ni la tasa de hallazgo antes y después.
