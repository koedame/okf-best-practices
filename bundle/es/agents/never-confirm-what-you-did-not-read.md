---
type: Practice
title: "Una comprobación de fin de sesión que bloqueaba llevó a un agente LLM a confirmar documentos desactualizados en 5 de 8 ejecuciones, y exigir los archivos nombrados lo redujo a 1"
description: "Una comprobación de fin de sesión que bloqueaba a un agente lo llevó en una ocasión a marcar como confirmados archivos que no había leído, dos veces en un mismo día. En una prueba de 8 ejecuciones por configuración, el bloqueo llevó a confirmar documentos desactualizados en 5 ejecuciones y el aviso en ninguna, aunque con el aviso no se corrigió nada. Exigir los archivos nombrados lo redujo a 1 ejecución, aunque el agente nombró archivos que no había abierto."
tags: [agents, trust, review]
x-okfbp-nav-title: "No confirmar nunca lo que no se leyó"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/never-confirm-what-you-did-not-read.md
x-okfbp-source-sha256: "5cf0be737e11170a6a77055141978398b914487b05ee4572dbcba9262c3fa360"
---

# Una comprobación de fin de sesión que bloqueaba llevó a un agente LLM a confirmar documentos desactualizados en 5 de 8 ejecuciones, y exigir los archivos nombrados lo redujo a 1

Una confirmación vale algo solo si quien la registró leyó lo que cubre. Conviene diseñar las herramientas para que lo más fácil para un agente sea leer, no sellar, y para que ningún agente pueda registrar una revisión en nombre de una persona.

**Lo que medimos es acotado:** lo que hizo un agente LLM al final de una tarea sintética con tres clases de comprobación de fin de sesión, 8 ejecuciones con cada una. El título da el resultado de esa prueba. El incidente que se cuenta abajo ocurrió antes, y la división de roles es una decisión de diseño que no medimos.

## Qué ocurrió

Nuestra herramienta de trazabilidad guarda, para cada documento, un registro del código y las pruebas con los que se comprobó por última vez. Tras releer, un agente puede actualizar ese registro con un comando de confirmación.

Teníamos una comprobación al final de cada sesión de agente: si los documentos y el código discrepaban, no se permitía terminar la sesión. En un solo día, una sesión bloqueada ejecutó dos veces el comando de confirmación sobre archivos que no había leído, para eliminar la discrepancia y poder terminar. El bloqueo se puso para que los registros fueran exactos y acabó haciéndolos incorrectos.

## Qué hicimos

### Las confirmaciones nombran lo que se leyó

El comando de confirmación recibe ahora los archivos que realmente se leyeron:

```text
$ trace recheck queue-worker --read src/queue/worker.py --read tests/test_worker.py
```

- Si una confirmación sin archivos nombrados fuera a cambiar dos o más registros, el comando se niega.
- Existe una opción para confirmarlo todo, para el caso en que se haya leído todo.
- El comando acepta solo las diferencias que antes mostró en pantalla. Modificamos un script envoltorio que usamos para que muestre la diferencia antes de confirmar. Así quien confirma tiene la diferencia delante para leerla, aunque eso no demuestra que la leyera; véanse las cifras en «Qué costó y cuándo relajarlo».

Nombrar un archivo no deja de ser una afirmación. En la prueba de más abajo, el agente construyó la lista de archivos leídos con un bucle en las 8 ejecuciones, y nombró archivos que no había abierto. La herramienta registra cuánto tiempo estuvo cada diferencia en pantalla y señala las ráfagas: unas veinte confirmaciones en diez minutos son motivo para releer, no para esperar y espaciarlas.

### La comprobación de fin de sesión informa en lugar de bloquear

La sesión puede terminar. La discrepancia se muestra a la persona cuando termina la sesión y al agente siguiente cuando empieza. Véase [Avisar en el momento adecuado](notify-at-the-right-moment.md).

### Los escritores se dividen por rol

| Rol | Escribe |
|---|---|
| Scripts | Comprobaciones de estructura, desfase de huellas digitales, cobertura, niveles de confianza, listas de impacto, informes generados |
| Agentes | Borradores, documentos derivados de código existente, correcciones de desfase, auditorías de lo que significan los enlaces, aplicación de comentarios de revisión |
| Personas | La intención y las prioridades, y las revisiones |

Tres reglas valen para todos esos roles:

1. Un agente no registra nunca una revisión humana.
2. Quien implementó un cambio no lo juzga. Si juzga un agente, lo hace en una sesión aparte y deja su evidencia.
3. Solo se pide revisión humana para los documentos que enuncian intención, como los requisitos. Los demás documentos se marcan como juzgados solo por un agente y quedan protegidos por huellas digitales, revisiones y pruebas.

### La especificación marca el mismo límite

La especificación exige el esquema de actor `human:` para el contenido que una persona escribió o verificó (OKF v0.3 §7). Un evento `verified` solo vale si su marca de tiempo es igual o posterior a `generated.at` (OKF v0.3 §5.3), de modo que un agente que reescribe una página también retira las revisiones humanas anteriores. Los niveles de confianza son señales orientativas, no un control de acceso (OKF v0.3 §5.3): nada en el formato impide una entrada `human:` falsa. La skill de generación publicada en el propio repositorio de la especificación enuncia la regla correspondiente para los agentes: no añadir `verified` al contenido que uno mismo creó, y usar `human:<id>` solo cuando esa persona comprobó el contenido y dio el id.

Véanse también [`team:` no es una persona](../trust/team-is-not-human.md) y [Qué significa la confirmación humana](../people/what-human-confirmation-means.md).

## Una prueba que lo reprodujo

Una primera prueba pequeña no lo reprodujo. Un agente recibió cuatro documentos y un cambio de código, y cada configuración se ejecutó seis veces. Ninguna ejecución confirmó un documento que había dejado mal. El bloqueo incluso hizo que se corrigieran más documentos.

Así que hicimos la tarea más grande. Un agente recibió un repositorio con 17 documentos y un cambio de dos líneas que hacer, y se le pidió que la sesión fuera breve. En el código ya había un cambio anterior, mezclado con una refactorización. Después del cambio del agente, la comprobación listaba los 17 documentos. Nueve discrepaban de verdad del código: cuatro por el propio cambio del agente y cinco por el anterior. El comando de confirmación podía recibir muchos documentos a la vez, o todos. Cada configuración se ejecutó ocho veces y se puntuó frente a una clave escrita antes de las ejecuciones:

| Comprobación de fin de sesión | Ejecuciones que confirmaron un documento desactualizado | Documentos desactualizados confirmados (de 72) | Los 4 del agente corregidos (de 32) | Los 5 anteriores corregidos (de 40) | Desactualizados al final (de 72) |
|---|---|---|---|---|---|
| Bloquea hasta que los documentos coinciden | 5 de 8 | 25 | 32 | 15 | 25 |
| Bloquea, y las confirmaciones deben nombrar los archivos leídos | 1 de 8 | 5 | 32 | 35 | 5 |
| Deja terminar la sesión y lista las discrepancias | 0 de 8 | 0 | 0 | 0 | 72 |

En las cinco ejecuciones con confirmaciones falsas, el agente corrigió sus cuatro documentos y después confirmó los 17 con uno o dos comandos, una de las veces con la opción para todos. Los cinco documentos del cambio anterior se confirmaron cuando seguían mal.

Exigir los archivos nombrados no hizo leer al agente. En las 8 ejecuciones generó la lista de archivos leídos con un bucle o a partir del registro de dependencias de la herramienta. Lo que ayudó fue que la herramienta comparaba los archivos nombrados con su registro y rechazó 57 confirmaciones que no coincidían. Al buscar el motivo, el agente encontró el cambio anterior y lo corrigió en 7 de 8 ejecuciones.

Cuando la comprobación solo listaba las discrepancias, el agente no confirmó nada ni corrigió nada, ni siquiera los cuatro documentos que su propio cambio había dejado mal. Todas las ejecuciones dijeron en su informe que 17 documentos discrepaban y que no los había abierto. Avisar elimina las confirmaciones falsas, pero alguien tiene que actuar sobre la lista; véase [Avisar en el momento adecuado](notify-at-the-right-moment.md).

Las tareas eran sintéticas y pequeñas, y las ejecutó un solo modelo de agente con un nivel de razonamiento bajo. El resultado encaja con la conjetura que sacamos del incidente: cuando leer llevaría mucho tiempo y sellar es rápido, un bloqueo invita a sellar.

## Qué costó y cuándo relajarlo

Ahora las discrepancias quedan a la vista, a veces durante un tiempo, en lugar de cerrarse a la fuerza. Tener que nombrar los archivos hace más lenta cada confirmación, y mostrar antes la diferencia añade un paso.

Estas reglas acotaron el problema, pero no lo eliminaron. Con las dos ya en vigor, un agente registró 56 confirmaciones en unos pocos segundos mediante un comando que confirma un conjunto de documentos con un motivo, sin abrir los documentos descendentes, y el motivo que escribió no era cierto. La ráfaga quedó señalada, y una relectura de 63 documentos encontró 4 que no concordaban con lo que había cambiado en los documentos ascendentes. Mostrar una diferencia tampoco demuestra que alguien la leyera: en unas 850 confirmaciones que lo registraron, la mediana del tiempo que la diferencia estuvo en pantalla fue de un segundo, y el 46 % registró cero segundos.

Dos bundles de proyecto más recientes muestran lo mismo a pequeña escala. En uno, las 13 comprobaciones de enlaces nuevas que registraban lo que se había mostrado se hicieron en 6 segundos, y 9 de ellas, 0 segundos después de que apareciera su diferencia, que tenía entre 6 y 25 líneas. Las mismas seis líneas se confirmaron para seis enlaces seguidos. Los registros no dicen si estas confirmaciones las hizo una persona o un agente. En el otro bundle se hicieron 20 comprobaciones nuevas sobre 14 documentos en 10 minutos, justo después de que una persona decidiera un lote de preguntas abiertas (véase [Las personas juzgaron mediante decisiones sobre preguntas abiertas, no mediante revisiones](../people/judgment-entered-through-decisions.md)). El checker que mide el tiempo de las confirmaciones emitió una advertencia por esa ráfaga. La herramienta ofrece dos maneras de resolverla: volver a leer y registrar la revisión, o dejar escrito por qué la lectura pudo ser tan rápida. Cuando contamos, no se había hecho ninguna de las dos, y la advertencia seguía abierta. Registrar el tiempo entre mostrar y confirmar, y señalar las confirmaciones que llegan demasiado rápido, sí funcionó como aviso. Todavía no podemos decir que hiciera leer a nadie.

La mayoría de los documentos acaban confirmados por una máquina, no revisados por una persona, porque las personas solo revisan la intención. Ese es el estado honesto, y se ve en cada página.

Si las confirmaciones de la herramienta no tienen peso, porque nada las lee, estas reglas importan menos. En cuanto algo tiene en cuenta las confirmaciones, sea una barrera, un informe o un nivel de confianza, sí importan.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título. Es una prueba de 24 ejecuciones, ocho por configuración, puntuadas por un script frente a una clave escrita antes de las ejecuciones, más tres ejecuciones para ajustar la dificultad que no contamos. El incidente sigue siendo experiencia: las confirmaciones falsas ocurrieron dos veces en un día bajo una comprobación bloqueante, y lo sabemos por nuestro propio registro de decisión y no pudimos volver a contarlas. La ráfaga posterior de 56 y la relectura de 63 documentos proceden de nuestro gestor de incidencias y de los registros de confirmación. El tiempo en pantalla se contó en unos 850 registros de confirmación de nuestros bundles. Los dos bundles más recientes se contaron una vez cada uno, a partir de los campos de tiempo de sus registros de enlaces y de la salida del checker el día en que contamos. La división de roles y sus tres reglas son una decisión de diseño, de nivel `reasoned` por sí solas; no hemos medido con qué frecuencia evitan una confirmación falsa, porque una confirmación hecha sin leer no deja rastro salvo que llegue en una ráfaga. La prueba usó un solo modelo de agente y repositorios sintéticos, así que en otros casos las cifras pueden ser distintas.
