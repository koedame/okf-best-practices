---
type: Pitfall
title: "Dos mecanismos de huella digital acabaron haciendo el mismo trabajo"
description: "Nuestras páginas de diseño llevaban un hash de los archivos de configuración que describían, y la herramienta de trazabilidad que adoptamos unos tres días después guardaba su propia huella digital del código con el mismo propósito. Eso nos dio dos formas de decir «esta página está atrasada», así que en menos de una hora pasamos 16 de las 17 páginas a la herramienta."
tags: [staleness, fingerprints, extensions]
x-okfbp-nav-title: "Un solo mecanismo de huella digital"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/one-fingerprint-mechanism.md
x-okfbp-source-sha256: "2af779ca5f81ccb2785067ec9c31a8b0434ca7c089e1e72eb4769c57b90b2e5b"
---

# Dos mecanismos de huella digital acabaron haciendo el mismo trabajo

Si en un repositorio dos mecanismos responden a «¿está este documento atrasado respecto a lo que describe?», habrá que acabar manteniendo, sellando y explicando los dos. Conviene elegir uno antes de que se extienda el segundo.

## Qué ocurrió

Teníamos un bundle pequeño de páginas de diseño, unas 16, que describen cómo están configurados nuestros servicios. Cada página llevaba, en una clave de extensión, un hash de los archivos de configuración a partir de los cuales se había escrito. Cuando un archivo de configuración cambiaba y el hash ya no coincidía, el conjunto de pruebas fallaba y las integraciones se detenían hasta que alguien releía la página y registraba el hash nuevo.

Unos días después adoptamos una herramienta de trazabilidad para la documentación de nuestro código. También registra, en el frontmatter de cada documento, una huella digital del código que ese documento describe, e informa de desfase cuando el código cambia: hacía el mismo trabajo. Unos tres días después de introducir el esquema de hashes, nos dimos cuenta de que teníamos:

- dos tipos de huella digital en dos lugares del frontmatter,
- dos comandos para registrar «lo releí y sigue siendo correcto»,
- dos mensajes de fallo para el mismo tipo de problema, redactados de forma distinta.

## Qué hicimos

Pasamos las 16 páginas de diseño a la herramienta de trazabilidad como nodos de documento, sin cambiar el texto del cuerpo. El frontmatter pasó de nuestro hash propio a la huella digital de la herramienta:

```yaml
# before: our own hash in an extension key
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged, and which files configure them.
sources:
  - id: queue-config
    resource: ../../deploy/queue.yaml
x-acme-sha256: "e3b0c44298fc1c14"
---
```

```yaml
# after: one fingerprint, owned by the traceability tool
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged, and which files configure them.
x-acme-id: queue-layout
x-acme-fingerprint: "sha256:5d1c09a7e2b4f318"
---
```

Mantuvimos el punto de entrada que las personas y los agentes ya usaban. El comando de comprobación sigue fallando cuando un archivo de configuración cambia y su página no se ha puesto al día, pero ahora lee por dentro la huella digital de la herramienta. El comando para registrar una página releída tampoco cambió. Solo cambió el formato almacenado, que ahora es el hash corto de la herramienta.

Si la herramienta no puede ejecutarse, no puede leer su resultado o tiene la detección desactivada, la comprobación no da las páginas por vigentes, sino que detiene la integración (véase [Los checkers deben fallar de forma segura](../checks/checkers-must-fail-closed.md)).

Descartamos una alternativa. La herramienta tiene un tipo de documento para arquitectura, pero ese tipo espera enlaces a requisitos ascendentes y a pruebas de integración. Nuestras páginas de diseño no tenían ninguno de los dos, así que cada página habría mostrado varias advertencias permanentes, y la única manera de silenciarlas habría sido escribir documentos ascendentes solo para satisfacer la comprobación.

## Qué costó y cuándo tiene sentido tener dos

El cambio supuso tocar 16 páginas, modificar el interior de la comprobación y cambiar el formato de la huella digital. Además, no fue completo: otra página más, una lista de comprobación, también llevaba el hash antiguo y se quedó con él. Dos semanas después sigue teniendo el hash antiguo, y la comprobación sigue leyendo los dos formatos. Cuando se piensa retirar un segundo mecanismo, sus últimos usuarios tienden a mantenerlo vivo. El cambio también ató las páginas de diseño a la versión de la herramienta: una versión que cambie cómo se calculan las huellas digitales debe esperar hasta que las páginas estén migradas (véase [Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle](../versions/gate-upgrades-on-your-own-bundle.md)).

Tener dos mecanismos está bien cuando responden a preguntas distintas. Mantuvimos a la vez un detector de contenido desactualizado basado en el historial, que avisa cada semana (véase [El contenido desactualizado se puede detectar con el historial, sin hashes en el frontmatter](staleness-from-history.md)), y una huella digital que bloquea integraciones en unas pocas páginas de diseño: hacen trabajos distintos con distinta fuerza. El problema era tener dos mecanismos para las mismas páginas, con la misma fuerza y para la misma pregunta.

Antes de añadir un hash o una huella digital al frontmatter, conviene enumerar qué responde ya a «¿está atrasada esta página?» para esas páginas. Cómo construir la propia huella digital se trata en [Calcular la huella digital sobre el contenido normalizado](../extensions/fingerprint-normalized-content.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Ocurrió una vez, con un conjunto de unas 16 páginas. No medimos cuánto habría costado mantener ambos.

Lo que sigue se midió en el historial de commits: el esquema de hash funcionó durante 2,7 días antes de que la herramienta de trazabilidad llegara al repositorio, y las páginas se pasaron 36 minutos después de la herramienta, de modo que los dos mecanismos convivieron en la rama principal mucho menos de una hora. Justo antes del cambio, diecisiete páginas llevaban el hash antiguo; 16 se pasaron y una se quedó. Durante esos 2,7 días, alrededor de 1 de cada 5 commits de la rama principal, unos 90 de unos 430, tocaron las páginas de diseño. La afirmación central, que dos mecanismos para un mismo trabajo obligan a mantener los dos, sigue siendo una experiencia, no una medición.
