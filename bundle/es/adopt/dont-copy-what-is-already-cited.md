---
type: Practice
title: Apuntar a los registros que ya se citan por número en lugar de copiarlos
description: Cuando un bundle nuevo necesita registros numerados que ya existen, como registros de decisión citados más de 1000 veces, conviene dejarlos donde están y referirse a ellos desde fuera. Una copia crea dos cosas con un mismo ID, y un tipo nuevo con el mismo prefijo hace ambiguos todos los ID.
tags: [adoption, identifiers, decision-records]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/dont-copy-what-is-already-cited.md
x-okfbp-source-sha256: "7aa64a8d9dae41a0ce9edac7c7535e55b7fda657414bad7a2496e035eb301842"
---

# Apuntar a los registros que ya se citan por número en lugar de copiarlos

Si unos registros existentes ya se citan por número, no hay que copiarlos en un bundle nuevo ni crear un tipo de documento nuevo que reutilice su prefijo. El original se mantiene como única copia, y el bundle nuevo apunta a él.

## Qué ocurrió

Teníamos unos 190 registros de decisión, cada uno con un nombre formado por un prefijo y un número, como `DEC-17`. Unos 140 de ellos se citaban desde fuera de su propia carpeta, unas 1200 veces en unos 390 archivos. Un registro de decisión no se edita después de tomar la decisión; cuando una decisión cambia, un registro nuevo la sustituye. El resto del repositorio lo cita por su número y su ubicación.

Después añadimos una herramienta de trazabilidad con su propio bundle. La herramienta identifica cada documento mediante un prefijo de tipo y un número, y ofrece un tipo de registro de decisión que usa el mismo prefijo. Lee esos ID en el texto de los documentos y en los nombres de las pruebas para averiguar qué prueba cubre cada documento.

Esperábamos dos problemas si movíamos o copiábamos los registros existentes al bundle nuevo:

- **Dos cosas con un mismo ID.** `DEC-17` en el directorio antiguo y `DEC-17` en el bundle nuevo serían archivos distintos, o dos copias de un mismo archivo que con el tiempo divergen. Quien citara `DEC-17` podría referirse a cualquiera de los dos.
- **ID mal interpretados.** Incluso sin copiar nada, si se activaba el tipo de decisión propio de la herramienta, esta trataría cada mención existente de `DEC-` en el texto y en los nombres de las pruebas como uno de sus documentos.

## Qué hicimos

Los registros originales se quedaron donde estaban, en un bundle de OKF propio con `type: Decision`. En el bundle de trazabilidad no activamos ningún tipo de registro de decisión, y una prueba automática falla si alguien añade uno.

Cuando un documento del bundle de trazabilidad depende de una decisión, remite al original con un pequeño documento de referencia externa. No lleva resumen propio: contiene solo lo necesario para detectar cuándo cambia el original.

```yaml
---
type: External Reference
title: "DEC-42: Retry outbound mail with backoff"
description: Mirrors the decision record so dependent documents are told when it changes. Read the original.
resource: https://git.example.com/acme/handbook/blob/main/decisions/0042-retry-mail.md
x-acme-kind: pointer
x-acme-fingerprint: "sha256:3f9a1c0e7b2d4a65"
---
```

`resource` es la clave opcional para el asset que describe un concepto (OKF v0.3 §4.1). Hay un detalle que importa cuando el original está en otro bundle del mismo repositorio. Una ruta relativa que se resuelve fuera de la raíz del bundle se trata como externa, y los consumidores no deben leerla como un archivo local ([OKF v0.3 §6](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Se usa una URL, como arriba, o se deja que la herramienta propia resuelva la ruta. No cabe esperar que un consumidor genérico siga `../../decisions/…` fuera del bundle.

## Qué costó y cuándo no conviene hacerlo

- **Un documento pequeño por cada registro referenciado.** Solo se escribe una referencia externa para los registros de los que depende algo del bundle nuevo, no para todos.
- **Solo detección de cambios.** La referencia externa avisa de que el original cambió. No dice qué cambió ni si importa; alguien tiene que leer el original.
- **Una protección que mantener.** Hay que conservar la prueba que prohíbe el tipo duplicado cada vez que cambia la configuración de la herramienta.

Si los registros existentes no se citan en ninguna parte, o sus números no coinciden con ningún prefijo que use la herramienta nueva, moverlos sale más barato que mantener referencias externas a ellos. Si se mueven, las rutas antiguas deben seguir funcionando; véase [Mantener estables las rutas](keep-paths-stable.md).

## Cómo lo sabemos

Nivel de evidencia: `anticipated`. Nunca copiamos los registros, así que no llegamos a ver las colisiones. Las cifras de referencias salen de una búsqueda en el repositorio hecha en el momento de la decisión. El riesgo de ID mal interpretados lo describen las propias indicaciones de la herramienta de trazabilidad para códigos base existentes. La regla sobre las rutas que salen de la raíz del bundle está en la especificación (OKF v0.3 §6).

Esta parte, el tamaño del riesgo, la medimos más tarde. Hoy hay unos 220 registros, citados unas 3200 veces en unos 760 archivos. Dentro del propio bundle de trazabilidad, unas 180 menciones en 56 documentos usan el prefijo de decisión, y hay unas 210 más en unos 120 archivos de prueba. Cada una de ellas es una mención que la herramienta leería como uno de sus propios documentos si su tipo de decisión estuviera activado. Intentamos provocar la colisión en una copia, activando el tipo y copiando dentro los registros, pero la herramienta no cargó las copias en esa forma, así que no pudimos observarla. La afirmación central sigue siendo `anticipated`.
