---
type: Pitfall
title: "Varios agentes en paralelo en una misma copia de trabajo compiten por las mismas huellas digitales"
description: "Cuando varios agentes trabajan en la misma copia de trabajo, una huella digital guardada en el frontmatter se convierte en un estado compartido que cada cambio concurrente reescribe. Mantuvimos las huellas digitales de revisión fuera de los documentos poco detallados y añadimos al checker la detección de números de archivo duplicados, que los escritores en paralelo sí llegaron a crear."
tags: [agents, concurrency, fingerprints]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/parallel-agents-share-one-bundle.md
x-okfbp-source-sha256: "44d380bfed7b62eb9ddd55c7ff5730fd7904fe9f4ce66cc3e1b80719b3518789"
---

# Varios agentes en paralelo en una misma copia de trabajo compiten por las mismas huellas digitales

Todo lo que una herramienta escribe en el frontmatter en cada cambio pasa a ser objeto de disputa cuando varios escritores comparten una misma copia de trabajo. Conviene decidir qué documentos llevan ese estado antes de ejecutar agentes en paralelo.

## Qué ocurrió

Nuestra configuración tiene varios escritores a la vez en la misma copia de trabajo: agentes que avanzan por una cola de tareas y una sesión interactiva con una persona. Pueden tocar los mismos archivos y el mismo índice del control de versiones al mismo tiempo.

Nuestra herramienta de trazabilidad guarda huellas digitales en el frontmatter de cada documento: lo que el documento vio por última vez del código que describe. Cuando el código cambia, la herramienta informa de desfase, y registrar una revisión reescribe la huella digital.

Uno de los planes era cubrir todo el repositorio con documentos de arquitectura poco detallados, uno por directorio, cada uno con huellas digitales de revisión. Previmos que cada cambio concurrente provocaría entonces desfase en un documento compartido, y que cada agente en paralelo intentaría reescribir la misma huella digital del frontmatter para eliminarlo. Por esa razón descartamos el plan.

Un segundo problema, relacionado, sí ocurrió. Nuestros registros de decisión y documentos de diseño tienen nombres de archivo numerados. Las tareas en paralelo elegían el número siguiente listando el directorio en su propio estado de trabajo, de modo que dos tareas con títulos distintos tomaron el mismo número. En un momento dado, dos de nuestros registros de decisión compartían un número.

## Qué hicimos

Dividimos la cobertura según cuánto estado compartido lleva cada documento:

```text
src/                      covered by module overviews: one per feature area,
                          drift is informational, no recheck asked
src/billing/              detailed design documents only where change is happening,
                          drift asks for a recheck
```

Los resúmenes de módulo siguen describiendo cada área, pero un cambio en el código no obliga a nadie a reescribir su huella digital. Los documentos detallados, que sí lo exigen, existen solo donde hay trabajo activo, de modo que menos escritores coinciden en el mismo archivo. Véanse [Los documentos poco detallados reciben avisos informativos de desfase, no advertencias](../staleness/coarse-documents-coarse-alerts.md) y [Empezar donde hay cambios](../adopt/start-where-change-happens.md).

Las huellas digitales registradas dependen de los bytes exactos del archivo. Cuando se hace rebase de un cambio sobre la rama principal, los bytes pueden cambiar, así que nuestro paso de integración vuelve a comprobar las huellas digitales después del rebase.

Para las colisiones de numeración, el checker falla cuando dos páginas comparten un número en el nombre de archivo, e imprime en una sola línea todos los nombres que colisionan:

```text
duplicate number 0042: decisions/0042-queue-retries.md, decisions/0042-cache-keys.md
```

Al enumerar todos los nombres, la comprobación salta sea cual sea el archivo que se modifique después. También se ejecuta después del rebase, que es cuando dos ramas paralelas se encuentran por primera vez. Nuestra herramienta de trazabilidad informa del mismo problema con sus propios ID, y el documento más reciente se renumera. Véase [Los escritores en paralelo repiten números de secuencia](../links/parallel-writers-collide-on-numbers.md).

## Qué costó y cuándo no preocuparse

La mayor parte del código está cubierta solo por documentos poco detallados, así que el desfase ahí no se informa en el momento en que ocurre. Es una contrapartida que aceptamos a propósito.

Renumerar tras una colisión cambia un nombre de archivo, y cualquier enlace al nombre antiguo debe cambiar en el mismo commit.

Si en una copia de trabajo solo escribe una persona o un agente cada vez, o cada agente trabaja en su propia copia de trabajo y los cambios se encuentran solo al integrarse, la disputa por las huellas digitales casi desaparece. La colisión de numeración no: aparece siempre que dos ramas eligen números de forma independiente.

## Cómo lo sabemos

Esta página mezcla dos niveles. La disputa por las huellas digitales tiene nivel `anticipated`: la vimos venir y elegimos una estructura que la evita, así que nunca medimos su costo. La colisión de numeración tiene nivel `experienced`: ocurrió, y la encontramos en nuestros registros de decisión. El frontmatter declara el más débil de los dos.
