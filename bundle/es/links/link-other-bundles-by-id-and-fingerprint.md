---
type: Practice
title: "Apuntar a otro bundle por ID y huella digital, y avisar cuando no se puede leer"
description: "Cuando un producto mantiene sus documentos en varios bundles, conviene no copiar una página del otro bundle. Se enlaza como bundle:ID y se registra su huella digital. Si el otro bundle no se puede leer, se informa «no se puede comprobar» y se sigue. Lo decidimos, pero nunca lo usamos en un bundle real."
tags: [links, multiple-bundles, fingerprints, external-sources]
x-okfbp-nav-title: "Enlazar otros bundles por ID"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/link-other-bundles-by-id-and-fingerprint.md
x-okfbp-source-sha256: "aef40bf74764f95d4dc096c80ebe02dfe477b0c2e39d1f4d40260d54a32dc232"
---

# Apuntar a otro bundle por ID y huella digital, y avisar cuando no se puede leer

Supongamos que el requisito de un cliente deriva de una interfaz que posee un bundle del servidor. Conviene no copiar la página de la interfaz en el bundle del cliente. Se nombra como `server:IF-0001`, se registra su huella digital y se deja que un checker compare. Si el otro bundle no está disponible, el checker indica que no pudo comprobar.

Es una decisión que tomamos y construimos. No la hemos usado en un bundle real, así que la página recoge el razonamiento y lo que no probamos.

## El problema

Un producto con un servidor y una app puede mantener dos bundles. El requisito de la app necesita como ascendente la página de interfaz del servidor. Los enlaces y el grafo del bundle de la especificación van entre conceptos de un mismo bundle (OKF v0.3 §6.4), y una ruta que se resuelve fuera de la raíz del bundle cuenta como externa (OKF v0.3 §6). Un enlace corriente no puede cruzar.

La primera solución provisional es copiar la página de la interfaz en el bundle de la app. Entonces cada cambio del original desfasa la copia, y cada actualización es manual. Véase [Reflejar una fuente externa con su huella digital y dejar que el checker avise cuando la fuente cambió](../staleness/mirror-outside-sources-with-a-fingerprint.md). Eso encaja con fuentes que no son bundles.

## Qué decidimos

Un enlace puede nombrar un bundle: `<bundle>:<ID>`. Registra la huella digital de la otra página, calculada a partir de su tipo, título, descripción y cuerpo normalizado. El registro está en el mismo campo que usa un enlace dentro de un bundle para la última versión leída.

```yaml
# app bundle, requirements/REQ-30.md
x-acme-links:
  - rel: derives
    to: "server:IF-0001"
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
```

```yaml
# checker config: where to read each bundle
bundles:
  server:
    path: ../server-docs          # a checkout of the other bundle
  vendor:
    index: vendor-index.json      # an index, when the body cannot be shared
```

Así se comporta:

- **Una página modificada genera una advertencia.** El checker marca el enlace cuando la página del otro bundle se modificó y se selló. Una nueva verificación sin cambio de contenido, o una edición de una línea en blanco, no lo hace.
- **Un bundle ilegible se informa como ilegible.** El checker informa «no se puede comprobar», en un nivel informativo, y las demás comprobaciones continúan. El comando de confirmación se niega a escribir nada, porque no se puede confirmar lo que no se leyó.
- **Un bundle privado puede compartir un índice.** Un comando de exportación escribe un archivo con IDs, huellas digitales, estados y títulos, sin texto del cuerpo. El otro lado puede comprobar contra ese archivo.
- **El lado propietario lee el cambio.** El cambio del otro bundle se lee en ese bundle, y después se confirma el enlace. Nunca se debe confirmar un enlace a algo que no se leyó.

El espejo se reserva para material externo que no tiene bundle, como un archivo de diseño, una especificación de API externa o un documento de un cliente. Una página que vive en otro bundle tiene un propietario, y un puntero permite que ese propietario siga siéndolo.

## Qué cuesta y cuándo no conviene hacerlo

- **Una ruta o un índice por bundle.** Cada otro bundle necesita un lugar desde el que leerlo, y ese lugar debe mantenerse al día.
- **Una comprobación más débil cuando solo se comparte un índice.** El índice permite al checker ver que una página cambió. No muestra qué cambió.
- **No para un solo bundle.** Si todos los documentos están en un bundle, los enlaces corrientes ya lo hacen.
- **No para fuentes que no son bundles.** Esas se reflejan.

## Cómo lo sabemos

Esto es `reasoned`. Añadimos la forma y escribimos 23 pruebas para ella. Lo decidimos porque la alternativa, copias que se actualizan a mano, escala mal. No medimos esa afirmación.

No tenemos ningún caso de uso. Ninguno de nuestros bundles declara otro bundle, y ningún enlace del campo de enlaces de la herramienta nombra una página de otro bundle. La exportación del índice tampoco tiene registro de uso. No sabemos con qué frecuencia se dispara la advertencia, con qué frecuencia un bundle es ilegible, ni si el trabajo de recomprobación baja frente a un espejo.
