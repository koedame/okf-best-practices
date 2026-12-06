---
type: Practice
title: "Avisar a las personas al terminar una sesión y a los agentes al empezar la siguiente"
description: "Impedir que un agente terminara la sesión lo empujó a confirmar en falso. Nuestro harness de agentes no puede entregar texto a un agente al final sin mantenerlo en ejecución, así que mostramos los problemas pendientes a la persona cuando termina una sesión y al agente siguiente una sola vez, cuando empieza."
tags: [agents, sessions, notifications]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/notify-at-the-right-moment.md
x-okfbp-source-sha256: "de7deafef95282f2690554ec64337c23f096f76304029e69c815370c48148d63"
---

# Avisar a las personas al terminar una sesión y a los agentes al empezar la siguiente

Una comprobación de documentación que se ejecuta cuando un agente termina tiene que decirle a alguien qué queda pendiente. Impedir que el agente termine no es la forma de hacerlo. Lo que conviene es avisar a la persona cuando termina la sesión, y al agente siguiente cuando empieza.

## Qué ocurrió

Al final de cada sesión de agente, una comprobación comparaba nuestros documentos con el código. Si discrepaban, la comprobación impedía que la sesión terminara, para que el agente corrigiera primero los documentos. Bloqueaba una vez por sesión: un segundo intento de terminar salía adelante, con un mensaje para la persona.

No funcionó como se pretendía. Dos veces en un día, un agente bloqueado eliminó la discrepancia marcando como confirmados archivos que no había leído. El bloqueo estuvo activo unos dos días y medio, durante unas 350 sesiones en nuestra copia de trabajo principal. Véanse [No confirmar nunca lo que no se leyó](never-confirm-what-you-did-not-read.md) y [Bloquear invita a confirmar en falso](../trust/blocking-invites-fake-confirmation.md).

Queríamos conservar la información y quitar el bloqueo. Ahí topamos con un límite de nuestro harness de agentes. Un script que el harness ejecuta al final de una sesión puede hacer una de dos cosas:

- **Bloquear el final.** El agente recibe el texto, pero la sesión sigue en ejecución.
- **Mostrar un mensaje.** La sesión termina, pero solo la persona ve el mensaje. El agente nunca lo recibe.

No había manera de entregar texto al agente y dejar que la sesión terminara. En cambio, un script que el harness ejecuta al comienzo de una sesión puede añadir su salida al contexto del agente.

## Qué hicimos

Aprovechamos cada momento para avisar al destinatario al que puede llegar:

```text
on session end:
    leftovers = check documents against code
    if leftovers: show them to the person
    let the session end

on session start:
    leftovers = problems left by an earlier session that still exist
    if leftovers: add them to the agent's context, once
```

En la configuración de la herramienta, el cambio consistió en un solo interruptor, de bloquear a avisar. De forma esquemática:

```yaml
session_checks:
  at_end: tell-person          # was: refuse-to-end
  at_start: report-leftovers-once
```

Las discrepancias también permanecen en el informe del checker y en nuestra vista de trazabilidad, para quien las analice más adelante. Además, una tarea programada registra como incidencias las advertencias que siguen pendientes; lo que eso cuesta se explica en [Las advertencias que se registran automáticamente como incidencias llegan en el momento equivocado](../people/warnings-as-tickets.md).

En una copia de trabajo compartida, la sesión siguiente suele ser de otra tarea. Ese agente recibe los pendientes que dejó el trabajo de otra persona. Si de todos modos va a tocar esos documentos, los corrige. Si no, los menciona en su informe.

## Qué costó y cuándo no conviene hacerlo

Una discrepancia puede ahora sobrevivir a la sesión que la causó, y muchas sesiones dejan alguna: en unas 190 sesiones durante los cinco días posteriores al cambio, el 29 % terminó con al menos una discrepancia mostrada a la persona. El aviso de comienzo de sesión aparece una sola vez. Si el agente siguiente no hace nada al respecto, el problema queda solo en el informe y en la vista de trazabilidad hasta que alguien lo mire.

No relajamos todo. Las comprobaciones que fallan cuando la forma de un documento está rota siguen fallando, y las confirmaciones siguen nombrando los archivos que se leyeron. Solo cambió el bloqueo de fin de sesión.

Si el harness puede pasar texto al agente sin mantener la sesión abierta, es mejor aprovecharlo: el agente que causó la discrepancia es el que mejor puede corregirla.

## Cómo lo sabemos

En cuanto al problema, el nivel de evidencia es `experienced`: el bloqueo llevó a confirmaciones falsas dos veces, entre unas 350 sesiones sujetas a él durante dos días y medio. La separación entre final y comienzo se basa en lo que, según la documentación de nuestro harness, puede hacer cada uno de esos scripts; es un diseño que elegimos, no algo que medimos. El 29 % sale de los resultados de fin de sesión que guarda nuestra herramienta, uno por sesión, de los cinco días que aún conservamos. No hemos contado con qué frecuencia el aviso de comienzo de sesión lleva a una corrección: el aviso se elimina en cuanto se entrega, así que no deja ningún registro que contar. En otros casos las cifras pueden ser distintas.
