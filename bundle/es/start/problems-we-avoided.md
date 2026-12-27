---
type: Concept
title: "Riesgos al migrar a OKF: cuatro problemas que vimos venir y la precaución que tomamos ante cada uno"
description: "¿Qué problemas de adoptar OKF se pueden evitar antes de que ocurran? Previmos y evitamos cuatro: un commit de migración que oculta páginas desactualizadas, cambios de nombre que rompen referencias, archivos OKF que el agente carga en cada llamada y una fusión que deja un par de registros sin comprobar. Para cada uno: qué evitamos, por qué, qué hicimos y qué medimos en copias, repeticiones o ensayos."
tags: [adoption, migration, evidence]
x-okfbp-nav-title: "Problemas que evitamos"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/problems-we-avoided.md
x-okfbp-source-sha256: "f8b2671143b91a8f220227db9c80ec45cd449a20b08155577a335722285e275d"
---

# Riesgos al migrar a OKF: cuatro problemas que vimos venir y la precaución que tomamos ante cada uno

Algunos problemas cuestan menos si se previenen que si se arreglan. Estos cuatro los previmos al adoptar OKF o al construir nuestra herramienta sobre él. Ante cada uno tomamos una precaución antes de que nos costara algo.

Esta página es `anticipated`: nunca pagamos esos costos, así que no podemos demostrar cuánto habrían sido. Sí medimos cada uno en una copia, una repetición del historial, una rama de ensayo o un bundle de prueba. Las cifras muestran lo que pasó allí, no lo que habría pasado en el trabajo diario.

![En repeticiones, copias y ensayos, cada opción evitada salió peor que la elegida.](problems-we-avoided.svg)

| Problema previsto | La opción que evitamos | La que elegimos |
|---|---|---|
| Las páginas desactualizadas salen de la lista de revisión el día de la migración | Se pierden 59 de unas 160 candidatas (fecha por el último commit) | Se listan unas 160 candidatas (fecha por el último cambio del cuerpo) |
| Un reordenamiento durante la migración rompe referencias | Unas 390 referencias rotas, unas 170 sin avisar (sin el prefijo numérico en unos 220 registros) | Ninguna rota (ningún archivo renombrado) |
| Los archivos OKF se cargan en cada llamada del agente | Unos 90 KB de texto siempre cargado | Unos 65 KB |
| Una fusión deja un par de registros que nadie comprobó | 20 de 20 fusiones de prueba pasaron en silencio | 0 de 20 |

## El commit de migración oculta las páginas desactualizadas

**Lo que evitamos.** Fechar cada página por el commit más reciente que la tocó, mientras se añade frontmatter a todas las páginas.

**Por qué.** Nuestro detector de contenido desactualizado lee el historial de git. Un commit que solo añade frontmatter parecería una edición nueva, y las páginas anticuadas saldrían de la lista de revisión.

**Lo que hicimos.** Antes de migrar, cambiamos el detector para fechar cada página por el último commit que cambió su cuerpo.

**Lo que medimos después.** Repetimos el historial con la regla antigua. Al final del día en que se migraron las guías prácticas, se habían perdido 59 de unas 160 candidatas (36 %). La mayoría volvió en pocos días: diez días después la diferencia era de 2.

Evidencia: `anticipated`. Los detalles están en [los commits que solo cambian el frontmatter ocultan las páginas desactualizadas](../frontmatter/frontmatter-only-commits-hide-stale-pages.md).

## Un reordenamiento rompe referencias

**Lo que evitamos.** Reagrupar y renombrar archivos en la misma pasada que añade el frontmatter.

**Por qué.** Los archivos de instrucciones, los scripts y otras páginas apuntan a las páginas por su ruta. Una referencia olvidada solo aparece cuando alguien la sigue.

**Lo que hicimos.** Añadimos a cada página el frontmatter y una línea en el índice, sin renombrar ningún archivo.

**Lo que medimos después.** En una copia, quitamos el prefijo numérico de unos 220 registros de decisiones. Eso rompería unas 390 referencias, y nuestro checker no avisaría de unas 170.

Evidencia: `anticipated`. Los detalles están en [conservar los nombres y las ubicaciones de los archivos al migrar](../adopt/keep-paths-stable.md).

## Cada llamada del agente paga los archivos OKF

**Lo que evitamos.** Dar forma OKF, con un índice, al directorio de reglas que el agente carga en cada llamada.

**Por qué.** El texto que se carga en cada llamada se vuelve a leer cada vez, y lo limitamos a 65 000 bytes.

**Lo que hicimos.** Dejamos ese directorio fuera de OKF: sin frontmatter y sin `index.md`.

**Lo que medimos antes de decidir.** En una rama de ensayo, la forma OKF con índices subió el texto siempre cargado de unos 65 KB a unos 90 KB. Nunca usamos esa configuración en el trabajo diario y no medimos su efecto en las respuestas.

Evidencia: `anticipated`. Los detalles están en [mantener los índices fuera del contexto que se carga siempre](../index-and-log/indexes-in-always-loaded-context.md).

## Una fusión deja un par que nadie comprobó

**Lo que evitamos.** Registrar los dos datos solo por separado: la versión de la página de origen contra la que se leyó un enlace y la huella digital del cuerpo de la propia página.

**Por qué.** Por la forma en que se escriben los registros, vimos que una rama podía actualizar el primero y otra el segundo. Tras la fusión ambos parecen vigentes, aunque nadie los leyó juntos.

**Lo que hicimos.** Nuestra herramienta añade al enlace un hash del par, al que llamamos seal. El checker avisa de un enlace cuyo seal ya no coincide.

**Lo que medimos después.** En 20 fusiones de prueba en las que sobrevivieron ambos registros, un checker sin seal no dijo nada ninguna vez. Con el seal, ninguna de las 20 pasó en silencio. Nunca lo hemos visto ocurrir en una fusión real.

Evidencia: `anticipated`. Los detalles están en [una fusión puede dejar un par de registros que nadie comprobó juntos](../links/a-merge-can-leave-a-pair-nobody-checked.md).

## No todas las previsiones se cumplieron

Mirar hacia delante también engaña. Los índices crecieron más de lo que esperábamos ([los índices crecen más de lo previsto](../index-and-log/indexes-grow.md)). También esperábamos que renombrar las pruebas existentes rompiera más de lo que mostró un recuento posterior ([enlazar las pruebas existentes desde fuera](../adopt/tie-existing-tests-from-outside.md)). Un problema previsto es un motivo para medir, no un hecho.

## Antes de migrar

1. Si algo fecha las páginas a partir del historial de versiones, hacer que ignore los commits que solo cambian el frontmatter.
2. Migrar sin mover ni renombrar archivos. Reordenar más tarde, en un cambio aparte.
3. Listar los archivos que el agente carga en cada llamada y dejarlos, junto con su índice, fuera del bundle.
4. Si la herramienta registra revisiones, preguntarse qué puede dejar la fusión de dos ramas y probarlo en un repositorio desechable.

## Cómo lo sabemos

La afirmación del título es `anticipated`: tomamos cada precaución antes de que el problema nos costara algo, así que el costo en el trabajo real no está demostrado. Las cifras vienen de las páginas enlazadas arriba, que indican cómo se contó cada una, a qué escala y cuántas veces. Son recuentos de un solo equipo sobre su repositorio, su herramienta y sus bundles de prueba. Elegimos estos cuatro porque de cada uno hay una medición posterior; no contamos cuántas previsiones hicimos en total.
