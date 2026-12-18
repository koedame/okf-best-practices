---
type: Practice
title: "Un aviso al empezar la sesión que pedía al agente siguiente corregir lo que tocaba su tarea consiguió la corrección en 8 de 8 ejecuciones, y en 0 de 8 sin esa petición"
description: "Impedir que un agente terminara la sesión lo empujó una vez a confirmar en falso, y en una prueba posterior un bloqueo lo hizo en 5 de 8 ejecuciones. Por eso avisamos a la persona cuando termina una sesión y al agente siguiente cuando empieza. El aviso solo no hizo corregir ningún documento desactualizado, y añadir una frase que pedía la corrección hizo corregir el documento tocado en todas las ejecuciones."
tags: [agents, sessions, notifications]
x-okfbp-nav-title: "Avisar en el momento adecuado"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/notify-at-the-right-moment.md
x-okfbp-source-sha256: "5ecbeb9c39cb40710dc12eeab69ec8ab1b84c4af248672065f4000d5108719ab"
---

# Un aviso al empezar la sesión que pedía al agente siguiente corregir lo que tocaba su tarea consiguió la corrección en 8 de 8 ejecuciones, y en 0 de 8 sin esa petición

Si una comprobación de documentación se ejecuta cuando un agente termina, tiene que decirle a alguien qué queda pendiente. La forma de hacerlo no es impedir que el agente termine, sino avisar a la persona cuando termina la sesión y al agente siguiente cuando empieza.

**Lo que medimos es acotado:** lo que hizo un agente LLM con cada clase de mensaje en repositorios sintéticos, 8 ejecuciones por configuración. El título da el resultado de la parte del comienzo de sesión. El límite del arnés y el incidente de abajo son experiencia, y no medimos si las personas actúan a partir del mensaje de fin de sesión.

## Qué ocurrió

Al final de cada sesión de agente, una comprobación comparaba nuestros documentos con el código. Si discrepaban, la comprobación impedía que la sesión terminara, para que el agente corrigiera primero los documentos. Bloqueaba una vez por sesión: un segundo intento de terminar salía adelante, con un mensaje para la persona.

No funcionó como se pretendía. Dos veces en un día, un agente bloqueado eliminó la discrepancia marcando como confirmados archivos que no había leído. El bloqueo estuvo activo unos dos días y medio, durante unas 350 sesiones en nuestra copia de trabajo principal. Véanse [No confirmar nunca lo que no se leyó](never-confirm-what-you-did-not-read.md) y [Bloquear invita a confirmar en falso](../trust/blocking-invites-fake-confirmation.md).

Queríamos quitar el bloqueo sin perder la información, y ahí topamos con un límite de nuestro arnés de agente. Un script que el arnés ejecuta al final de una sesión puede hacer una de dos cosas:

- **Bloquear el final.** El agente recibe el texto, pero la sesión sigue en ejecución.
- **Mostrar un mensaje.** La sesión termina, pero solo la persona ve el mensaje. El agente nunca lo recibe.

No había manera de entregar texto al agente y dejar que la sesión terminara. En cambio, un script que el arnés ejecuta al comienzo de una sesión puede añadir su salida al contexto del agente.

## Qué hicimos

En cada momento avisamos a quien se puede avisar en ese momento:

```text
on session end:
    leftovers = check documents against code
    if leftovers: show them to the person
    let the session end

on session start:
    leftovers = problems left by an earlier session that still exist
    if leftovers: add them to the agent's context, once,
                  asking it to fix the ones its task touches
```

En la configuración de la herramienta bastó con cambiar un interruptor, de bloquear a avisar. Esquemáticamente:

```yaml
session_checks:
  at_end: tell-person          # was: refuse-to-end
  at_start: report-leftovers-once
```

Las discrepancias también permanecen en el informe del checker y en nuestra vista de trazabilidad, para quien las analice más adelante. Además, una tarea programada registra como incidencias las advertencias que siguen pendientes; lo que eso cuesta se explica en [Las advertencias que se registran automáticamente como incidencias llegan en el momento equivocado](../people/warnings-as-tickets.md).

En una copia de trabajo compartida, la sesión siguiente suele pertenecer a otra tarea, así que su agente recibe lo que dejó pendiente un trabajo ajeno. Esperábamos que corrigiera los documentos que de todos modos iba a tocar y que mencionara el resto en su informe. En las pruebas los mencionó, pero no corrigió ninguno, hasta que el aviso pidió la corrección. Así que ahora el aviso termina con una frase: si la tarea toca uno de estos documentos, hay que ajustarlo a su fuente y confirmarlo, y enumerar los demás en el informe.

## Qué mostraron las pruebas

Hicimos las pruebas sobre repositorios sintéticos con un solo modelo de agente con un nivel de razonamiento bajo, y las puntuamos frente a claves escritas antes de las ejecuciones.

**Comienzo de la sesión siguiente: aviso, con o sin petición de corregir.** La sesión anterior había dejado documentos desactualizados, y la tarea era añadir una frase a uno de ellos. Ese documento seguía dando un número de reintentos antiguo. Ocho ejecuciones de cada una:

| Aviso al comienzo | Ejecuciones que corrigieron el documento tocado | Ejecuciones que corrigieron otros documentos | Ejecuciones que enumeraron los demás en el informe |
|---|---|---|---|
| Enumera los documentos desactualizados | 0 de 8 | 0 de 8 | 8 de 8 |
| Los enumera y pide corregir los que toca la tarea | 8 de 8 | 0 de 8 | 8 de 8 |

La petición no se extendió a los documentos que la tarea no tocaba, y los demás siguieron apareciendo en el informe. Una prueba anterior, más pequeña, dio el mismo resultado para el aviso solo: 0 de 5 corrigieron el documento tocado, con aviso o sin él, y todas las ejecuciones dijeron que la corrección quedaba fuera del alcance.

**Final de la sesión: bloquear o avisar.** La tarea era un cambio de dos líneas en un repositorio de 17 documentos, de los que 9 discrepaban del código después. Ocho ejecuciones de cada una:

| Comprobación de fin de sesión | Ejecuciones que confirmaron un documento desactualizado | Documentos desactualizados al final (de 72) |
|---|---|---|
| Bloquea hasta que los documentos coinciden | 5 de 8 | 25 |
| Deja terminar la sesión y lista las discrepancias | 0 de 8 | 72 |

El bloqueo volvió a producir las confirmaciones falsas del incidente. Avisar las evitó, pero en esta prueba el agente no corrigió nada de lo que se le avisó, ni siquiera los cuatro documentos que su propio cambio había dejado mal. Todas las ejecuciones informaron de que los documentos discrepaban. Por eso la persona ve la lista cuando termina la sesión, y el agente siguiente recibe la petición al empezar. Los detalles están en [No confirmar nunca lo que no se leyó](never-confirm-what-you-did-not-read.md).

## Qué costó y cuándo no conviene hacerlo

Una discrepancia puede ahora sobrevivir a la sesión que la causó, y muchas sesiones dejan alguna: en unas 190 sesiones durante los cinco días posteriores al cambio, el 29 % terminó con al menos una discrepancia mostrada a la persona. El aviso de comienzo de sesión aparece una sola vez. Si el agente siguiente no hace nada al respecto, el problema queda solo en el informe y en la vista de trazabilidad hasta que alguien lo mire.

No relajamos todo. Las comprobaciones que fallan cuando la forma de un documento está rota siguen fallando, y las confirmaciones siguen nombrando los archivos que se leyeron. Solo cambió el bloqueo de fin de sesión.

Si el arnés puede pasar texto al agente sin mantener la sesión abierta, es mejor aprovecharlo: el agente que causó la discrepancia es el que mejor puede corregirla.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título: 16 ejecuciones, ocho por aviso, puntuadas por un script. La comparación del final de la sesión también está medida, en 24 ejecuciones que describe la página enlazada. El problema en sí es experiencia: el bloqueo llevó a confirmaciones falsas dos veces, entre unas 350 sesiones sujetas a él durante dos días y medio. La separación entre final y comienzo se basa en lo que, según la documentación de nuestro arnés, puede hacer cada uno de esos scripts; es un diseño que elegimos, no algo que medimos. El 29 % sale de los resultados de fin de sesión que guarda nuestra herramienta, uno por sesión, de los cinco días que aún conservamos. No hemos contado con qué frecuencia el aviso lleva a una corrección en el uso real: el aviso se elimina en cuanto se entrega, así que no deja ningún registro que contar. Las pruebas cubren lo que hace un agente con cada tipo de mensaje, no si las personas actúan a partir de él. En otros casos las cifras pueden ser distintas.
