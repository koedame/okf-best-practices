---
type: Practice
title: Conservar los nombres y las ubicaciones de los archivos al migrar
description: El ID de un concepto es su ruta, y otros archivos ya apuntan a las páginas por su ruta. Se migra añadiendo frontmatter y una línea de índice, no moviendo ni renombrando archivos.
tags: [adoption, migration, paths]
x-okfbp-nav-title: "Conservar nombres y ubicaciones"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "8a9d267aa770c74396b78b1f092aab72952954840ddbc0ce3c4759d27d46edd6"
---

# Conservar los nombres y las ubicaciones de los archivos al migrar

Una página se migra añadiendo frontmatter y una línea en un índice. No hay que moverla ni renombrarla en el mismo paso. Las rutas son lo que otros archivos ya usan para encontrar las páginas, y en OKF el ID de un concepto es su ruta dentro del bundle ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)).

## Qué ocurrió

Antes de migrar unas 360 páginas, miramos qué apuntaba a ellas. Nuestros archivos de instrucciones para agentes, los archivos de reglas y los scripts se referían a las páginas de documentación por su ruta. Los registros de decisión se nombraban con un número. Había unos 190, y unos 140 se citaban desde fuera de su propia carpeta: unas 1200 menciones en unos 390 archivos, muchas de ellas solo por el número.

Una migración es un momento tentador para ordenar: agrupar las páginas en una jerarquía más limpia, quitar los prefijos numéricos, dar coherencia a los nombres. Esperábamos que cada movimiento rompiera alguna de esas referencias, y que una referencia que se nos escapara solo saliera a la luz cuando alguien la siguiera. No movimos nada. Más tarde medimos lo que habría costado un movimiento; las cifras están más abajo.

## Qué hicimos

Dejamos cada archivo donde estaba, con su nombre antiguo. Al migrar una página solo cambiaban sus primeras líneas y una línea del índice de su bundle:

```diff
+---
+type: Decision
+title: "Decision 0007: Use a queue for outbound mail"
+description: Outbound mail goes through a queue so a slow provider cannot block requests.
+---
+
 # Decision 0007: Use a queue for outbound mail

 ## Status
```

```diff
 * [Decision 0006: Keep sessions server-side](0006-server-side-sessions.md) - ...
+* [Decision 0007: Use a queue for outbound mail](0007-use-a-queue.md) - Outbound mail goes through a queue so a slow provider cannot block requests.
```

El cuerpo no cambió. Todos los enlaces existentes, las rutas de los scripts y los números citados siguieron funcionando.

## Qué costó y cuándo no conviene hacerlo

- **Los nombres antiguos se quedan.** Los nombres anteriores a OKF conservan sus prefijos y sus incoherencias. La jerarquía de directorios sigue siendo la que ya existía, no la que se diseñaría hoy. Añadir al mismo tiempo una convención de nombres, como un [sufijo `.okf.md`](okf-md-suffix.md), cambia el nombre de todos los conceptos y cuesta tanto como un movimiento.
- **Mover después cuesta más por página.** Si más adelante se mueve un concepto, la especificación pide dejar un concepto obsoleto breve en la ruta antigua con `status: deprecated` y `superseded_by` apuntando al nuevo (OKF v0.3 §5.4). Eso supone un concepto obsoleto breve por cada página movida, y hay que mantenerlo indefinidamente.

Solo conviene reestructurar durante la migración si hay pocas referencias entrantes y se pueden encontrar todas, o si de todos modos se va a reestructurar por otro motivo. En ese caso se hace en un cambio aparte del frontmatter, para que quien revise vea qué commits mueven archivos y cuáles añaden metadatos, y se dejan conceptos obsoletos breves en las rutas antiguas. En [superseded_by necesita rutas del bundle](../links/superseded-by-needs-bundle-paths.md) se explica cómo escribir `superseded_by` para que las herramientas puedan seguirlo.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Durante la migración evitamos que las referencias se rompieran, así que nunca pagamos ese costo. Más tarde lo medimos sobre los archivos actuales, en una copia, sin mover nada en el repositorio real.

- **Qué apunta a las páginas.** Tomamos las páginas de los cuatro primeros directorios que migramos, unas 450, y buscamos en todo el repositorio las referencias a cada una: una ruta, un nombre de archivo o un enlace. Todas las páginas tenían al menos una referencia entrante. Había unas 2500 referencias, con una mediana de 2 por página, 11 en el percentil 90 y unas 130 en la página más citada. Unas 2000 eran rutas escritas en otros archivos (Markdown, scripts, configuración), unas 440 eran enlaces de índice y 50 eran enlaces relativos en el cuerpo de las páginas.
- **Qué notaría un checker.** Nuestro checker verifica los enlaces de índice y los enlaces escritos desde la raíz del bundle. El 82,3 % de las referencias eran de otros tipos, y el 60 % de las páginas tenía al menos una referencia de ese tipo. Un movimiento las rompería sin que fallara ninguna comprobación.
- **Una reorganización simulada.** Quitar el prefijo numérico a los registros de decisión que existen hoy, unos 220, rompería unas 390 referencias, y nuestro checker no avisaría de unas 170 de ellas.
- **Qué cambió de verdad la migración.** En los commits de la migración no se renombró ningún archivo y no se borró ninguna línea del cuerpo.

Las cifras corresponden a un solo repositorio y dependen de cuántas de las herramientas propias se refieran a las páginas por su ruta. Cuentan las referencias por el texto, así que algunas pueden ser menciones de un nombre y no enlaces. La regla de que el ID de un concepto es su ruta está en la especificación (OKF v0.3 §2), igual que la del concepto obsoleto breve para los conceptos movidos (OKF v0.3 §5.4).
