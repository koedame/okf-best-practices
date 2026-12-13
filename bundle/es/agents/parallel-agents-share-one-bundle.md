---
type: Pitfall
title: "Varios agentes en paralelo en una misma copia de trabajo compiten por las mismas huellas digitales"
description: "Cuando varios agentes trabajan en la misma copia de trabajo, una huella digital guardada en el frontmatter se convierte en un estado compartido que cada cambio concurrente reescribe. En nuestros documentos de diseño poco detallados, el 59 % de los cambios solo reescribía huellas digitales. Conviene mantener las huellas digitales de revisión fuera de los documentos poco detallados y hacer que el checker detecte los números de archivo duplicados, que los escritores en paralelo sí llegaron a crear."
tags: [agents, concurrency, fingerprints]
x-okfbp-nav-title: "Agentes en paralelo en un bundle"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/parallel-agents-share-one-bundle.md
x-okfbp-source-sha256: "91ef13240f20ff7aa33e4a1c69d42f3d9614ee7dcb43f908a0ea5d321d1d4e66"
---

# Varios agentes en paralelo en una misma copia de trabajo compiten por las mismas huellas digitales

Cuando varios escritores comparten una copia de trabajo, todo lo que una herramienta escribe en el frontmatter con cada cambio se convierte en algo que se disputan. Conviene decidir qué documentos llevan ese estado antes de ejecutar agentes en paralelo.

## Qué ocurrió

En nuestra configuración trabajan a la vez en la misma copia de trabajo varios escritores: agentes que van sacando tareas de una cola y una sesión interactiva con una persona. Pueden tocar los mismos archivos y el mismo índice del control de versiones al mismo tiempo.

Nuestra herramienta de trazabilidad guarda huellas digitales en el frontmatter de cada documento: lo que el documento vio por última vez del código que describe. Cuando el código cambia, la herramienta informa de desfase, y registrar una revisión reescribe la huella digital.

Uno de los planes era cubrir todo el repositorio con documentos de arquitectura poco detallados, uno por directorio, cada uno con huellas digitales de revisión. Previmos que cada cambio concurrente provocaría entonces desfase en un documento compartido, y que cada agente en paralelo intentaría reescribir la misma huella digital del frontmatter para eliminarlo. Por esa razón descartamos el plan.

No evitamos el problema en todas partes. Nuestros documentos de diseño a nivel de sistema también son poco detallados: cada uno describe varios archivos de código y de configuración, registra sus huellas digitales y pide una revisión cuando cambian. En esos documentos sí se produjo la disputa que habíamos previsto. En unas dos semanas, el 59 % de los cambios que recibieron solo reescribía huellas digitales. La mayoría de los commits que los tocaban (el 64 %) tocaban tres o más a la vez, porque una sola edición de un archivo compartido mueve las huellas digitales de todos los documentos que lo describen. Y 26 de cada 100 cambios en uno de estos documentos llegaron menos de una hora después de un cambio en el mismo documento hecho por otra tarea. En los resúmenes de módulo, medidos del mismo modo, la cifra fue de unos 2 de cada 100, y en los registros de decisión, de alrededor de 1.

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

Si en una copia de trabajo solo escribe una persona o un agente cada vez, o cada agente trabaja en su propia copia de trabajo y los cambios se encuentran solo al integrarse, la disputa por las huellas digitales casi desaparece. La colisión de numeración no: aparece siempre que dos ramas eligen números de forma independiente.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Los dos problemas nos ocurrieron, y los contamos en nuestro historial de versiones. La colisión de numeración apareció tres veces en nuestros registros de decisión. La disputa por las huellas digitales apareció en nuestros documentos de diseño a nivel de sistema, que llevan las huellas digitales que el plan descartado habría extendido por todas partes: unos 240 commits en unas dos semanas, con las proporciones de arriba. No ejecutamos el plan descartado, así que no podemos decir cuánto peor habría sido. Nuestro historial muestra los cambios una vez resueltos, así que no pudimos contar los conflictos de integración en sí; la cifra de «menos de una hora después de otra tarea» mide con qué frecuencia los escritores coincidieron en el mismo documento, no con qué frecuencia chocaron.

Más adelante contamos también a qué cambio seguía cada actualización de una huella digital, sobre unas 1200 actualizaciones en los documentos poco detallados durante unas tres semanas y media. El 57 % se hizo en el mismo commit que el cambio de código, y el 30 %, en la misma tarea justo después. El 9 %, unas 110, reescribió una huella digital para un código que había cambiado otra tarea, con una mediana de unas 12 horas después. En los resúmenes de módulo, donde el desfase solo informa, lo hizo el 42 % de unas 510 actualizaciones, normalmente más de medio día después. Así que los documentos que bloquean hacen que cada tarea limpie su propio desfase, y los que solo informan lo dejan para quien pase después. En otros casos las cifras pueden ser distintas.
