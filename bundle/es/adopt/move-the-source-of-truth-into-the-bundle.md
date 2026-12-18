---
type: Practice
title: "Al llevar una fuente de verdad a un bundle, quitar la clave y la red de los llamadores"
description: Llevamos páginas de persona y unas 120 notas de fuentes de un servicio de notas alojado a un bundle en un solo commit. Los llamadores ahora solo leen archivos, el contenedor perdió uno de sus cuatro secretos y la copia antigua se quedó, marcada como el lado desactualizado si las dos difieren.
tags: [adoption, migration, source-of-truth]
x-okfbp-nav-title: "Llevar una fuente de verdad al bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/move-the-source-of-truth-into-the-bundle.md
x-okfbp-source-sha256: "6802749948b67d16110421065168e100c9f9ad8e3ad8ccfc59f854707422d44c"
---

# Al llevar una fuente de verdad a un bundle, quitar la clave y la red de los llamadores

Copiar las páginas fuera de un servicio alojado es solo la mitad del traslado. La otra mitad es cambiar lo que las lee. Hay que apuntar todos los llamadores a los archivos, quitar la credencial y los identificadores del servicio que los llamadores necesitaban, y dejar por escrito que la copia antigua pasa a ser el lado desactualizado. El borrado de la copia antigua corresponde a su responsable.

## Qué ocurrió

Un bot de chat y un script pequeño construían respuestas de referencia a partir de páginas de persona y de una base de datos de notas de fuentes. Todo estaba en un servicio alojado de toma de notas. Cada llamada necesitaba una clave de API y una ida y vuelta por la red, y la clave había que montarla en el contenedor del bot.

Llevamos el contenido a un bundle en un solo commit. Tocó unos 160 archivos y añadió unas 6500 líneas. El registro de decisión daba las cifras, unas 120 notas de fuentes y 4 páginas de persona, y recontamos ambas en el bundle. El mismo commit cambió también los llamadores:

- **El script solo lee archivos.** Su cabecera dice ahora que la fuente de verdad son los archivos y que el servicio no se usa.
- **El contenedor recibe el directorio, de solo lectura, y pierde el secreto.** El bot recibía cuatro archivos de secretos, uno por uno. Después del commit recibió tres. En lugar del cuarto recibió el directorio del bundle con un montaje de solo lectura.
- **Los identificadores del servicio salieron de la configuración.** El ID de la página y el ID de la base de datos de la copia antigua se borraron del archivo de configuración compartido, y la lista de rutas que un agente puede leer incorporó el directorio del bundle en lugar del archivo de secretos.

## Qué hicimos

El cambio del montaje, en un archivo compose inventado:

```yaml
services:
  chat-bot:
    volumes:
      # before: the key for the hosted service, mounted as a single file
      # - ./secrets/notes-service.json:/app/secrets/notes-service.json:ro
      # after: the bundle's directory, read-only
      - ./personas:/app/personas:ro
```

El registro de decisión del traslado tiene cuatro partes que se pueden copiar:

1. **Los llamadores leen archivos, no el servicio.** Sin clave, sin API y sin red en la ruta de lectura.
2. **El contenedor ve el directorio de solo lectura y pierde el secreto que ya no necesita**, en el mismo commit que el traslado.
3. **La copia antigua se queda, marcada.** El registro dice: «el texto trasladado es una copia de las páginas alojadas; si difieren, las páginas alojadas están desactualizadas». No borramos las páginas antiguas. Borrarlas es un paso aparte y corresponde a quien administra el servicio.
4. **El efecto secundario se deja escrito antes de que ocurra.** Un cambio de montaje solo surte efecto cuando se vuelve a crear el contenedor, y hasta entonces las llamadas fallan. El registro lo dice, para que el primer fallo no sorprenda.

## Por qué lo trasladamos y qué costó

Los motivos que dejamos en el registro de decisión son `reasoned`, no medidos:

- **Los llamadores que no necesitan clave ni red son más fáciles de comprobar**, y una prueba puede ejecutarlos.
- **El contenedor recibe menos.** Se le entregó un secreto menos.
- **El contenido era Markdown largo.** La vía antigua recorría los bloques del servicio a través de su API y los convertía de nuevo en texto. Un archivo no necesita ese paso.
- **Hay un lugar menos que guarde texto de terceros.**

Costos y precauciones:

- **El cambio en el contenedor surte efecto solo cuando se vuelve a crear.** Hasta entonces todas las llamadas fallan, porque el directorio aún no es visible. Lo dejamos escrito de antemano en el registro.
- **Los llamadores tienen que cambiar en el mismo commit que el contenido.** Si solo se traslada el texto, los llamadores conservan su clave y la red, y existen dos copias sin nada que diga cuál manda. Véase [Declarar en cada página qué lado se corrige cuando no coincide con lo que describe](../trust/declare-which-side-gets-fixed.md).
- **Borrar el lado antiguo no nos correspondía.** Dijimos que está desactualizado y dejamos el borrado a su responsable. Hasta entonces existen las dos copias, y quien encuentre la antigua puede fiarse de ella.

Esto no es lo mismo que [sacar documentos de un repositorio público](moving-documents-out-of-a-public-repository.md), que trata de dónde pueden estar los documentos. Aquí la pregunta es qué necesitan los llamadores cuando los documentos son archivos.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Un commit hizo el traslado y leímos su diff: el montaje, el archivo de configuración y el registro de decisión. Recontamos las notas y las páginas de persona en el bundle. La cuenta de secretos, de cuatro a tres, está en un comentario que cambió ese mismo diff.

Más tarde comprobamos los llamadores a ambos lados de ese commit. En los 8 archivos de llamadores que tocó el commit, el servicio alojado aparecía nombrado en 33 líneas de 5 archivos antes, y en 2 líneas de comentario de 1 archivo después, las dos para decir que ya no se usa. Luego sacamos cada lado a una carpeta temporal y ejecutamos 5 veces el llamador que devuelve una página de persona: una para la lista y una por persona. Ninguna ejecución tenía red ni variables de entorno, así que no había ninguna clave a su alcance. Antes del traslado falló 5 de 5 veces con un error de la API; después del traslado devolvió la página 5 de 5 veces.

No medimos si los llamadores pasaron a ser más fáciles de probar, si el cambio de permisos hizo algo más seguro ni con qué frecuencia fallaron las llamadas después del traslado. Tampoco comprobamos cuándo se usó por última vez la copia alojada, así que no afirmamos que nadie la leyera.
