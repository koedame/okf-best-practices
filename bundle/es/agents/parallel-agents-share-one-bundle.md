---
type: Pitfall
title: "Cuando dos tareas cambiaron un mismo documento poco detallado con menos de una hora de diferencia, 3 de cada 4 veces reescribieron la misma huella digital"
description: "Cuando varios agentes trabajan en paralelo, una huella digital guardada en el frontmatter se convierte en un estado compartido. En nuestros documentos de diseño poco detallados, cuando otra tarea cambiaba el mismo documento en menos de una hora, los dos cambios reescribían la misma entrada de huella digital en 3 de cada 4 casos, y reproducirlos desde una misma base dio un conflicto en el 84 %. Conviene mantener las huellas digitales de revisión fuera de los documentos poco detallados y hacer que el checker detecte los números de archivo duplicados."
tags: [agents, concurrency, fingerprints]
x-okfbp-nav-title: "Agentes en paralelo en un bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/parallel-agents-share-one-bundle.md
x-okfbp-source-sha256: "354fbe89729aa1505a2903b3b11aeaf6cb96b36852fb92f57d925c9ce6b7683f"
---

# Cuando dos tareas cambiaron un mismo documento poco detallado con menos de una hora de diferencia, 3 de cada 4 veces reescribieron la misma huella digital

Cuando varios escritores cambian los mismos documentos en paralelo, todo lo que una herramienta escribe en el frontmatter con cada cambio se convierte en algo que se disputan. Conviene decidir qué documentos llevan ese estado antes de ejecutar agentes en paralelo.

**Lo que medimos** es esa disputa en un conjunto de documentos poco detallados, reproduciendo nuestro propio historial. Las colisiones de numeración que se describen abajo nos ocurrieron y las contamos, pero no medimos con qué frecuencia se producirían en otros casos.

## Qué ocurrió

En nuestra configuración trabajan a la vez varios escritores: agentes que van sacando tareas de una cola y una sesión interactiva con una persona. Pueden tocar los mismos archivos al mismo tiempo, y sus cambios se encuentran en la rama principal.

Nuestra herramienta de trazabilidad guarda huellas digitales en el frontmatter de cada documento: lo que el documento vio por última vez del código que describe. Cuando el código cambia, la herramienta informa de desfase, y registrar una revisión reescribe la huella digital.

Uno de los planes era cubrir todo el repositorio con documentos de arquitectura poco detallados, uno por directorio, cada uno con huellas digitales de revisión. Previmos que cada cambio concurrente provocaría entonces desfase en un documento compartido, y que cada agente en paralelo intentaría reescribir la misma huella digital del frontmatter para eliminarlo. Por esa razón descartamos el plan.

No evitamos el problema en todas partes. Nuestros documentos de diseño a nivel de sistema también son poco detallados: cada uno describe varios archivos de código y de configuración, registra sus huellas digitales y pide una revisión cuando cambian. En esos documentos sí se produjo la disputa que habíamos previsto. En unas dos semanas, el 59 % de los cambios que recibieron solo reescribía huellas digitales. La mayoría de los commits que los tocaban (el 64 %) tocaban tres o más a la vez, porque una sola edición de un archivo compartido mueve las huellas digitales de todos los documentos que lo describen. Y 26 de cada 100 cambios en uno de estos documentos llegaron menos de una hora después de un cambio en el mismo documento hecho por otra tarea. En los resúmenes de módulo, medidos del mismo modo, la cifra fue de unos 2 de cada 100, y en los registros de decisión, de alrededor de 1.

## Qué mostró una reproducción de nuestro historial

Más adelante reprodujimos esos encuentros durante un periodo más largo, unos 1400 cambios en 16 documentos de diseño poco detallados. Tomamos cada par de cambios consecutivos en un mismo documento, hechos por tareas distintas con menos de una hora de diferencia. Aplicamos el segundo cambio a la versión anterior al primero, como si las dos tareas hubieran partido de la misma base.

| | Documentos de diseño poco detallados | Resúmenes de módulo | Registros de decisión (sin huellas digitales) |
|---|---|---|---|
| Pares con menos de una hora de diferencia | unos 360 (el 25 % de los cambios) | 23 (el 3 %) | 43 (el 8 %) |
| Los dos cambios reescribieron la misma entrada de huella digital | 75 % | 11 de 23 | ninguno |
| Reproducir desde una misma base dio un conflicto | 84 % | 11 de 23 | 38 de 43 |
| El conflicto estaba solo en líneas de huellas digitales | 72 % de los pares | 5 de 23 | ninguno |

La mediana del intervalo dentro de un par de documentos poco detallados fue de unos 20 minutos. Un solo archivo compartido mueve las huellas digitales de todos los documentos que lo describen, así que dos tareas sin relación reescriben la misma entrada. Con una ventana de 24 horas en lugar de una hora, los documentos poco detallados dieron unos 900 pares, y el 79 % reescribió la misma entrada. Los registros de decisión tuvieron conflictos en el texto del cuerpo, y la mayoría de esos pares estaban en un único registro largo.

Un segundo problema, relacionado con este, sí llegó a ocurrir. Nuestros registros de decisión y documentos de diseño tienen nombres de archivo numerados. Las tareas en paralelo elegían el número siguiente listando el directorio en su propio estado de trabajo, de modo que dos tareas con títulos distintos tomaron el mismo número. Tres veces acabaron dos de nuestros registros de decisión con el mismo número. En dos de esas ocasiones, la pareja se corrigió en menos de un día; en la otra, siguió así unos seis meses, hasta que se añadió la comprobación que se describe más abajo.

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

Una revisión que se pasa por alto cuesta tiempo. Una vez, dos cambios se integraron sin volver a registrar las huellas digitales a las que afectaban, y la rama principal estuvo en rojo 2 horas y 39 minutos hasta que la revisión se puso al día. La comprobación después del rebase se añadió a raíz de aquello.

Renumerar tras una colisión cambia un nombre de archivo, y cualquier enlace al nombre antiguo debe cambiar en el mismo commit.

Si solo un escritor cambia estos documentos cada vez, la disputa por las huellas digitales desaparece. Las copias de trabajo separadas no la eliminan; la trasladan al momento en que los cambios se encuentran. La reproducción de arriba es ese caso, y la mayoría de los pares siguieron teniendo conflictos. Por eso nuestro paso de integración vuelve a comprobar las huellas digitales después del rebase. La colisión de numeración aparece siempre que dos ramas eligen números de forma independiente.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título. Reprodujimos unos 360 pares de cambios de nuestro propio historial en un conjunto de 16 documentos poco detallados, y contamos cuántos reescribían la misma entrada de huella digital y cuántos habrían tenido conflicto. La reproducción es contrafáctica: nuestro historial muestra los cambios una vez resueltos, así que no puede mostrar si la segunda tarea vio de verdad la primera, ni cuántos conflictos hubo en el momento del rebase. Los resúmenes de módulo dan solo 23 pares, demasiado pocos para una tasa. No ejecutamos el plan descartado, así que no podemos decir cuánto peor habría sido, y no contamos las sobrescrituras dentro de una misma copia de trabajo compartida.

Vivido (`experienced`), sin medir: la colisión de numeración apareció tres veces en nuestros registros de decisión, y una vez la rama principal estuvo en rojo 2 horas y 39 minutos. El primer recuento de la disputa abarcó unos 240 commits en unas dos semanas, con las proporciones de «Qué ocurrió». La cifra de «menos de una hora después de otra tarea» de esa sección mide con qué frecuencia los escritores coincidieron en el mismo documento; la reproducción mide lo que hicieron cuando coincidieron.

Más adelante contamos también a qué cambio seguía cada actualización de una huella digital, sobre unas 1200 actualizaciones en los documentos poco detallados durante unas tres semanas y media. El 57 % se hizo en el mismo commit que el cambio de código, y el 30 %, en la misma tarea justo después. El 9 %, unas 110, reescribió una huella digital para un código que había cambiado otra tarea, con una mediana de unas 12 horas después. En los resúmenes de módulo, donde el desfase solo informa, lo hizo el 42 % de unas 510 actualizaciones, normalmente más de medio día después. Así que los documentos que bloquean hacen que cada tarea limpie su propio desfase, y los que solo informan lo dejan para quien pase después. En otros casos las cifras pueden ser distintas con otra herramienta, otro bundle u otra forma de repartir el trabajo.
