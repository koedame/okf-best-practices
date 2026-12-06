---
type: Practice
title: Conservar los nombres y las ubicaciones de los archivos al migrar
description: El ID de un concepto es su ruta, y otros archivos ya apuntan a las páginas por su ruta. Se migra añadiendo frontmatter y una línea de índice, no moviendo ni renombrando archivos.
tags: [adoption, migration, paths]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "50afd55f06e10c65b4dd9b5c7cf2b248602d9f3a267fb3357149fc3f9aa82491"
---

# Conservar los nombres y las ubicaciones de los archivos al migrar

Una página se migra añadiendo frontmatter y una línea en un índice. No hay que moverla ni renombrarla en el mismo paso. Las rutas son lo que otros archivos ya usan para encontrar las páginas, y en OKF el ID de un concepto es su ruta dentro del bundle ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)).

## Qué ocurrió

Antes de migrar unas 360 páginas, miramos qué apuntaba a ellas. Nuestros archivos de instrucciones para agentes, los archivos de reglas y los scripts se referían a las páginas de documentación por su ruta. Los registros de decisión se nombraban con un número, y ese número era el destino de unas 190 referencias.

Una migración es un momento tentador para ordenar: agrupar las páginas en una jerarquía más limpia, quitar los prefijos numéricos, dar coherencia a los nombres. Esperábamos que cada movimiento rompiera alguna de esas referencias, y que una referencia que se nos escapara solo saliera a la luz cuando alguien la siguiera.

## Qué hicimos

Dejamos cada archivo donde estaba, con su nombre antiguo. Migrar una página solo cambiaba sus primeras líneas, además de una línea en el índice de su bundle:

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

- **Los nombres antiguos se quedan.** Los nombres anteriores a OKF conservan sus prefijos y sus incoherencias. La jerarquía de directorios sigue siendo la que ya existía, no la que se diseñaría hoy.
- **Mover después cuesta más por página.** Si más adelante se mueve un concepto, la especificación pide dejar un concepto obsoleto breve en la ruta antigua con `status: deprecated` y `superseded_by` apuntando al nuevo (OKF v0.3 §5.4). Eso supone un concepto obsoleto breve por cada página movida, que se mantiene de forma indefinida.

Solo conviene reestructurar durante la migración si hay pocas referencias entrantes y se pueden encontrar todas, o si de todos modos se va a reestructurar por otro motivo. En ese caso se hace en un cambio aparte del frontmatter, para que quien revise vea qué commits mueven archivos y cuáles añaden metadatos, y se dejan conceptos obsoletos breves en las rutas antiguas. En [superseded_by necesita rutas del bundle](../links/superseded-by-needs-bundle-paths.md) se explica cómo escribir `superseded_by` para que las herramientas puedan seguirlo.

## Cómo lo sabemos

Nivel de evidencia: `anticipated`. No movimos archivos para contar cuántas referencias se rompían; evitamos que se rompieran. La cifra de unas 190 referencias a registros de decisión numerados sale de una búsqueda. La regla de que el ID de un concepto es su ruta está en la especificación (OKF v0.3 §2), igual que la del concepto obsoleto breve para los conceptos movidos (OKF v0.3 §5.4).
