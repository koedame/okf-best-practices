---
type: Practice
title: Mientras los originales sigan en su sitio, apuntar a los registros citados por número en lugar de copiarlos
description: Cuando un bundle nuevo necesita registros numerados que ya existen y que se quedan donde están, como registros de decisión citados más de 1000 veces, conviene referirse a ellos desde fuera. Una copia crea dos cosas con un mismo ID. Cuando hay que borrar los originales, copiar equivale a mover, y un bundle movió unos 130 registros y borró los originales el mismo día.
tags: [adoption, identifiers, decision-records]
x-okfbp-nav-title: "Apuntar a los registros citados"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/dont-copy-what-is-already-cited.md
x-okfbp-source-sha256: "8528c8f9a67f5642e8e93af5b9185fc7ee8728fcaa25a1fb5fa78eea226aa33d"
---

# Mientras los originales sigan en su sitio, apuntar a los registros citados por número en lugar de copiarlos

Si unos registros existentes ya se citan por número, no hay que copiarlos en un bundle nuevo ni crear un tipo de documento nuevo que reutilice su prefijo. El original sigue siendo la única copia y el bundle nuevo apunta a él. Esto vale cuando los originales se quedan: si hay que borrarlos, ya no queda nada a lo que apuntar y la copia pasa a ser el original.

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

## Cuando los originales tienen que desaparecer

De los unos 20 bundles de proyecto que examinamos más tarde, dos sí copiaron sus registros numerados, porque los originales iban a desaparecer. Los dos proyectos habían decidido que los documentos internos dejarían de estar en sus repositorios públicos de código.

- **Un bundle** copió unos 100 registros de decisión y 30 reglas de desarrollo de su repositorio público, y esa misma mañana se borraron los documentos internos del repositorio público. La copia y el original coexistieron durante 1 hora y 23 minutos. El bundle se declaró fuente de verdad 13 minutos después del borrado.
- **El bundle más grande** copió los registros de decisión de dos repositorios junto con unos 1000 documentos más, y los originales se borraron seis minutos después de la importación.

Ninguno de los dos bundles acabó con dos cosas bajo un mismo ID, porque solo sobrevivió una de ellas. El segundo riesgo, el de los ID mal interpretados, seguía siendo real, y los dos lo resolvieron de la misma manera. Le dieron al tipo de decisión del bundle un prefijo distinto del que usaban el código y los documentos antiguos, y conservaron los números: el registro 42 siguió siendo el 42, con un prefijo nuevo. Con el prefijo antiguo, la comprobación que informa de los archivos fuente que nombran documentos del bundle se habría llenado de falsos positivos por cada mención antigua. El bundle más grande tenía además números que se solapaban entre sus dos repositorios, así que usó dos prefijos, uno por repositorio, y después eliminó del código todas las menciones a ID de documentos. El más pequeño conservó los títulos copiados, de modo que algunos títulos de documentos siguen empezando por el prefijo antiguo.

En [Sacar documentos de un repositorio público](moving-documents-out-of-a-public-repository.md) se explica cómo hacer un traslado así sin que haya un intervalo en el que no mande ninguna de las dos copias. Cuando, después del traslado, el código y el bundle siguen en repositorios separados, los números que el código ya usa pueden chocar con los ID del bundle; véase [Un segundo bundle para el mismo proyecto se distancia del primero si no se decide cómo se relacionan](two-bundles-for-one-project.md).

## Qué costó y cuándo no conviene hacerlo

- **Un documento pequeño por cada registro referenciado.** Solo se escribe una referencia externa para los registros de los que depende algo del bundle nuevo, no para todos.
- **Solo detección de cambios.** La referencia externa avisa de que el original cambió. No dice qué cambió ni si importa; alguien tiene que leer el original.
- **Una protección que mantener.** Hay que conservar la prueba que prohíbe el tipo duplicado cada vez que cambia la configuración de la herramienta.

Si el original se queda pero no se puede descargar en cada comprobación, o cambia sin aviso, es mejor un espejo con ID propio y una huella digital guardada; véase [Reflejar una fuente externa con su huella digital y dejar que el checker avise cuando la fuente cambió](../staleness/mirror-outside-sources-with-a-fingerprint.md). Si los registros existentes no se citan en ninguna parte, o sus números no coinciden con ningún prefijo que use la herramienta nueva, moverlos sale más barato que mantener referencias externas a ellos. Si se mueven, las rutas antiguas deben seguir funcionando; véase [Mantener estables las rutas](keep-paths-stable.md). Si los originales se van a borrar, como en la sección anterior, conviene copiarlos, cambiar el prefijo en lugar de los números y terminar el traslado en el mismo día.

## Cómo lo sabemos

Nivel de evidencia: `measured`, sobre una copia del repositorio; en nuestro trabajo real nunca copiamos los registros. Las cifras de referencias salen de una búsqueda en el repositorio hecha en el momento de la decisión. El riesgo de ID mal interpretados lo describen las propias indicaciones de la herramienta de trazabilidad para códigos base existentes. La regla sobre las rutas que salen de la raíz del bundle está en la especificación (OKF v0.3 §6).

El tamaño del riesgo lo medimos más tarde. Hoy hay unos 220 registros, citados unas 3200 veces en unos 760 archivos. Dentro del propio bundle de trazabilidad, unas 180 menciones en 56 documentos usan el prefijo de decisión, y hay unas 210 más en unos 120 archivos de prueba. Cada una de ellas es una mención que la herramienta leería como uno de sus propios documentos si su tipo de decisión estuviera activado. Después provocamos la colisión en una copia desechable del repositorio. Activamos el tipo de decisión con el prefijo antiguo y copiamos unos 230 registros dentro del bundle, con su cuerpo completo, cada uno con los campos de ID de la herramienta puestos a su número antiguo. La herramienta los cargó todos. Entonces:

- **Un número, dos documentos.** En 59 documentos ya existentes del bundle, la herramienta leyó 114 menciones de un número de decisión como si nombraran su propia copia nueva, y propuso enlazar con esa copia. Antes de las copias no leía ninguna de ellas así.
- **Un cambio en el original pasó inadvertido.** Cambiamos el título de un registro original. La herramienta no informó de nada nuevo, porque nada le decía que la copia procedía de allí.
- **Los nombres de las pruebas no se malinterpretaron.** Los hallazgos sobre las pruebas no cambiaron, así que el segundo riesgo que esperábamos, ID mal interpretados en los nombres de las pruebas, no apareció en esta prueba.

Las copias añadieron también hallazgos sobre la propia copia: 232 documentos sin sellar, 232 copias sin una fuente nombrada y unas 260 diferencias de redacción. Estos desaparecen con una copia cuidadosa; los dos resultados de arriba, no. Fue un solo bundle y una sola forma de copiar. La herramienta también puede avisar cuando una copia se desfasa, si la copia nombra su fuente; eso no lo probamos.

Los otros bundles no ponen a prueba esa afirmación, porque en ninguno de los dos se quedó el original. Muestran lo que ocurre en el caso contrario. Los tiempos proceden del historial del bundle y del historial del repositorio público. Las decisiones sobre los prefijos y su motivo están escritas como comentarios en la configuración de cada bundle. En los dos bundles, la comprobación de ID mal interpretados no informa de nada hoy, y en el más grande una búsqueda en el código encuentra 0 menciones a ID de documentos. No contamos cuántos falsos positivos habría producido el prefijo antiguo; el comentario de configuración del bundle más pequeño calcula que cientos.
