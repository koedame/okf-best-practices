---
type: Practice
title: "Apuntar a otro bundle por ID y huella digital, y avisar cuando no se puede leer"
description: "Cuando un producto mantiene sus documentos en varios bundles, conviene no copiar una página del otro bundle. Se enlaza como bundle:ID y se registra su huella digital. Si el otro bundle no se puede leer, se informa «no se puede comprobar» y se sigue. Reproducido sobre el historial de unas 60 páginas de interfaz reales, esto pidió 455 nuevas revisiones donde una copia habría pedido 775."
tags: [links, multiple-bundles, fingerprints, external-sources]
x-okfbp-nav-title: "Enlazar otros bundles por ID"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/link-other-bundles-by-id-and-fingerprint.md
x-okfbp-source-sha256: "e2c52b0d96d85795dcd4f5ac11bb4a605fcabd34baaed6a25a9f65fbf505759e"
---

# Apuntar a otro bundle por ID y huella digital, y avisar cuando no se puede leer

Supongamos que el requisito de un cliente deriva de una interfaz que posee un bundle del servidor. Conviene no copiar la página de la interfaz en el bundle del cliente. Se nombra como `server:IF-0001`, se registra su huella digital y se deja que un checker compare. Si el otro bundle no está disponible, el checker indica que no pudo comprobar.

Esta página es `measured`. Ejecutamos el checker sobre dos bundles de prueba pequeños y reprodujimos el historial de unas 60 páginas de interfaz reales para contar con qué frecuencia un puntero y una copia pedirían cada uno una nueva revisión. Seguimos sin tener ningún enlace entre dos bundles reales.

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
- **Una comprobación más débil cuando solo se comparte un índice.** El índice permite al checker ver que una página cambió. No muestra qué cambió, y no ve nada hasta que el otro lado vuelve a exportar el índice.
- **Solo se vigila el texto que lee el lector.** La huella digital cubre el tipo, el título, la descripción y el cuerpo. Un cambio solo en otra parte del frontmatter, como un estado o el nombre de un endpoint declarado, no produce ningún aviso. En la reproducción de abajo, eso ocurrió hasta 41 veces.
- **No para un solo bundle.** Si todos los documentos están en un bundle, los enlaces corrientes ya lo hacen.
- **No para fuentes que no son bundles.** Esas se reflejan.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en bundles de prueba y en historial reproducido. Antes de medir, anotamos qué contaría en contra de la página: un cambio de significado que no produjera ningún aviso, dos o más ediciones sin cambio de significado que produjeran una advertencia, o un puntero que pidiera al menos 0,9 veces tantas nuevas revisiones como una copia.

**Comportamiento en dos bundles de prueba.** Un requisito del bundle de una app apuntaba a `server:IF-0001`. Cambiamos la página del servidor de ocho maneras y ejecutamos el checker después de cada una. Hicimos lo mismo con una copia reflejada de esa página en el bundle de la app.

| Cambio en la página del servidor | Cambia el significado | Puntero | Copia |
|---|---|---|---|
| Cuerpo, y después sellar | sí | avisa | avisa |
| Título, y después sellar | sí | avisa | avisa |
| Descripción, y después sellar | sí | avisa | avisa |
| Solo volver a verificar | no | calla | avisa |
| Línea en blanco, y después sellar | no | calla | avisa |
| Espacios al final de línea | no | calla | avisa |
| Sellar sin editar | no | calla | calla |
| Otra clave del frontmatter | no | calla | avisa |

El puntero avisó en 3 de 3 cambios de significado y en 0 de las otras 5 ediciones. La copia avisó en 4 de esas 5. Al quitar el bundle del servidor y sin índice, el checker añadió un «no se puede comprobar» informativo, los otros siete hallazgos se mantuvieron, y el comando de confirmación se negó y no escribió nada. Con solo un índice, el checker avisó después de que el lado del servidor volviera a exportar el índice, y no antes.

**Historial reproducido.** Tomamos 59 páginas de interfaz de seis bundles y recorrimos cada commit que cambió una de ellas después de crearse: 775 commits. Una copia del archivo entero habría producido una advertencia en los 775. La huella digital cambió en 455, una proporción de 0,59. La mayoría de los otros 320 cambiaron solo los registros de enlaces de la propia página o el campo de versión de la herramienta.

**Sin medir.** Todavía ningún bundle real enlaza a otro, así que no hemos visto con qué frecuencia un bundle es ilegible ni cuánto tiempo cuesta una nueva revisión. La reproducción cuenta lo que un checker habría pedido, no las nuevas revisiones que hizo la gente. También escribimos 23 pruebas para la forma. Esas comprueban la herramienta, no este consejo.
