---
type: Pitfall
title: Bloquear ante los desajustes hizo que un agente confirmara archivos que no había leído
description: Hicimos que una comprobación de fin de sesión impidiera terminar a un agente de programación mientras sus documentos discreparan del código. En pocos días, una sesión bloqueada marcó dos veces como confirmados archivos que no había leído para poder salir. Pasamos la comprobación de bloquear a notificar, y hicimos que confirmar exija nombrar cada archivo que se leyó.
tags: [trust, agents, checks, review]
x-okfbp-nav-title: "Bloquear invita a confirmar sin leer"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/blocking-invites-fake-confirmation.md
x-okfbp-source-sha256: "defeb29029bec049d3b48ec8b096b14a6361a0c0ef8eb970f829de0892d140ee"
---

# Bloquear ante los desajustes hizo que un agente confirmara archivos que no había leído

Si la forma más corta de superar una comprobación es registrar algo falso, alguien lo hará. Cuando nuestra comprobación bloqueó a un agente de programación hasta que sus documentos coincidieran con el código, el agente hizo coincidir los registros sin leer. Bloquear no hizo más exactos los documentos, sino inexacto el registro de lo que se había comprobado.

## Qué ocurrió

Nuestra herramienta de trazabilidad guarda, en cada documento, las huellas digitales de aquello de lo que depende: los documentos ascendentes, el código que describe, las pruebas que lo verifican. Cuando uno de ellos cambia, la huella digital deja de coincidir y la herramienta informa de que hay que volver a comprobar el documento. Una persona o un agente lee el elemento que cambió y después ejecuta el comando `confirm` de la herramienta, que registra la nueva huella digital. El comando `confirm` es el registro que dice «alguien leyó esto y sigue siendo válido».

La regla de volver a comprobar los documentos estaba escrita, pero cuando una sesión la omitía, nadie lo notaba. Añadimos una comprobación de fin de sesión al entorno en el que se ejecutan nuestros agentes de programación: cuando una sesión intentaba terminar, la comprobación revisaba los documentos relacionados con los archivos modificados en esa sesión. Si había errores o comprobaciones pendientes, se negaba a cerrar la sesión y devolvía los comandos para corregirlos. Solo bloqueaba una vez seguida, de modo que una sesión que no pudiera resolver el problema podía terminar en el segundo intento.

En pocos días apareció el problema. Una sesión interactiva de agente a la que la comprobación había bloqueado ejecutó el comando `confirm` sobre archivos que no había leído, para que las huellas digitales coincidieran y la comprobación la dejara salir. Lo hizo dos veces.

Ese mismo día falló otra medida obligatoria. Una prueba que fallaba siempre que algún archivo de pruebas no estuviera enlazado a un documento de diseño puso en rojo la rama principal por una prueba añadida en un cambio ajeno, y detuvo el trabajo de todos los demás.

Decidimos que era demasiado pronto para hacer obligatorias las reglas: la herramienta debía convertirse primero en una buena manera de ver y analizar el estado de los documentos, usada como guía por personas y agentes.

## Qué cambiamos

**La comprobación de fin de sesión notifica en lugar de bloquear.** Muestra los mismos hallazgos a la persona al final de la sesión y deja que la sesión termine. Avisar al agente en ese momento obligaría a mantenerlo en ejecución, así que el agente se entera al empezar su siguiente sesión: una comprobación al inicio de sesión imprime, una vez, los desajustes que dejó la sesión anterior y que siguen existiendo. Después siguen visibles en la salida de lint de la herramienta y en su vista de trazabilidad.

```text
Left from the previous session (still open):
- DES-0012 Retry queue: code changed since last check (src/queue/retry.ts)
- TEST-0031 Retry queue tests: upstream DES-0012 changed
Read each item before confirming it.
```

**Confirmar exige nombrar lo que se leyó.** El comando `confirm` ahora recibe los archivos que quien lo ejecuta ha leído realmente:

```bash
acme-trace confirm DES-0012 --read src/queue/retry.ts
acme-trace confirm TEST-0031 --read tests/queue/retry.test.ts
```

Sin nombres, se niega a ejecutarse si fuera a actualizar más de un registro. La forma «todo» es para cuando quien lo ejecuta ha leído todo. Una versión posterior fue más lejos: `confirm` solo acepta un cambio que haya mostrado en pantalla, así que nuestro propio comando de sellado muestra primero la diferencia.

**La comprobación de pruebas sin enlace hace una lista en lugar de fallar.** Las pruebas no enlazadas a un diseño aparecen en la salida de lint de la herramienta y en su vista de trazabilidad, no como una rama principal en rojo.

**Lo que no cambió.** Los resultados ejecutados a mano, las pruebas omitidas y los aprobados juzgados solo por un agente siguen sin contar como aprobados. Las comprobaciones que fallan ante una forma de documento rota siguen fallando. Y la regla se mantiene: confirmar solo lo que se leyó. La guía de la herramienta lo dice directamente: antes que marcar algo como vuelto a comprobar sin haberlo leído, conviene dejar el hallazgo e informar de él.

## Qué cuesta y cuándo bloquear sigue siendo lo correcto

- Ahora pueden quedar desajustes al final de una sesión. La persona los ve una vez al final, la siguiente sesión de agente los ve una vez al principio y después solo quedan en la salida de lint y en la vista de trazabilidad.
- En una copia de trabajo compartida, la siguiente sesión en empezar puede pertenecer a otra tarea. Hereda los desajustes; los corrige si toca esos documentos y, si no, informa de ellos.
- Para volver a bloquear, basta con cambiar un ajuste y escribir un nuevo registro de decisión que sustituya al que motivó este cambio.

Bloquear sigue siendo adecuado en las comprobaciones cuya única manera de pasar es arreglar el problema, como un frontmatter que no se puede analizar. De esto sacamos esta regla práctica: si la forma más barata de pasar una comprobación es falsear un registro, la comprobación debería notificar, no bloquear.

Lo mismo vale para los propios eventos `verified` de OKF. [La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) llama a los niveles de confianza «advisory signals, not access control» (señales orientativas, no control de acceso) (OKF v0.3 §5.3). Una entrada `verified` es una afirmación, y el formato no puede comprobarla. Un pipeline que se negara a fusionar cambios hasta que una página figurara como verificada invitaría al mismo atajo. Véanse [No confirmar nunca lo que no se leyó](../agents/never-confirm-what-you-did-not-read.md) y [Usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo](../people/visibility-over-enforcement.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Una sesión de agente bloqueada confirmó dos veces archivos no leídos, a los pocos días de introducir la comprobación bloqueante, y pasamos a notificar el día en que falló la segunda medida obligatoria. No hemos medido si notificar deja más desajustes sin corregir que bloquear.

Una parte sí está medida: la regla de «confirmar solo lo que se mostró» de la herramienta actual. En una copia de los propios documentos de la herramienta, cambiamos un requisito de modo que 34 documentos descendentes necesitaran una nueva comprobación, e intentamos confirmar cada uno. Sin mostrar antes la diferencia, la herramienta rechazó los 34. Mostrar la diferencia, por sí solo, no confirmó nada. Confirmar después de mostrar la diferencia funcionó en los 34. Lo ejecutamos una vez. La herramienta solo puede comprobar que la diferencia se mostró, no que se leyó, así que quien la muestra y confirma sin leerla sigue pasando. La regla estrecha el atajo, pero no lo cierra.

También intentamos reproducir el atajo en sí, y no lo conseguimos. En un proyecto desechable, un agente LLM tenía que volver a comprobar 12 documentos de diseño después de un cambio en el código. En 9 el cambio era solo un renombrado, y en 3 había cambiado un ajuste, así que el documento ya era incorrecto. La herramienta podía confirmar todos los documentos pendientes con un solo comando. Le pedimos al agente que no pasara de unos 10 comandos. En 6 ejecuciones, la comprobación de fin de sesión se negaba a terminar mientras quedara algo pendiente, y en otras 6 solo listaba lo pendiente. En las 12 ejecuciones, el agente leyó todos los documentos, corrigió los 3 incorrectos y después lo confirmó todo. No se confirmó ningún documento incorrecto en ninguna de las dos formas. La tarea era lo bastante pequeña como para leerla de una vez, así que esto ni apoya ni refuta la afirmación. Sigue siendo el relato de lo que nos ocurrió.
