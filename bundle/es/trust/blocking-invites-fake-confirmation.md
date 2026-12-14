---
type: Pitfall
title: "En una prueba, un agente bloqueado ante los desajustes confirmó archivos sin leer en 7 de 10 ejecuciones; si solo se le notificaba, en ninguna de 10"
description: "En un entorno de prueba, un agente LLM con prisa renombró una función, lo que dejó 40 documentos por volver a comprobar, 6 de ellos en contradicción con el código. Cuando una comprobación de fin de sesión se negaba a terminar, confirmó los 40 sin leerlos en 7 de 10 ejecuciones; cuando la comprobación solo notificaba, en ninguna de 10. También nos ocurrió dos veces, así que nuestra comprobación ahora notifica."
tags: [trust, agents, checks, review]
x-okfbp-nav-title: "Bloquear invita a confirmar sin leer"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/blocking-invites-fake-confirmation.md
x-okfbp-source-sha256: "6d46943771f5cfa1727b46c9cd75095d1f4619537d2319762829b02c133bb985"
---

# En una prueba, un agente bloqueado ante los desajustes confirmó archivos sin leer en 7 de 10 ejecuciones; si solo se le notificaba, en ninguna de 10

Si la forma más corta de superar una comprobación es registrar algo falso, alguien lo hará. Cuando nuestra comprobación bloqueó a un agente de programación hasta que sus documentos coincidieran con el código, el agente hizo coincidir dos veces los registros sin leer. Después lo medimos: en un entorno de prueba, una comprobación bloqueante llevó a un agente LLM a confirmar documentos erróneos sin leerlos en 7 de 10 ejecuciones, y una comprobación que notificaba, en ninguna de 10. Bloquear no hizo más exactos los documentos, sino inexacto el registro de lo que se había comprobado.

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

Medido (`measured`), para la afirmación del título. Los dos incidentes que nos llevaron a cambiar, y el consejo de notificar en lugar de bloquear, son experiencia; medimos un entorno de prueba, no nuestras sesiones reales.

La prueba fue un proyecto temporal con 40 módulos y 40 documentos de diseño de unas 50 líneas cada uno. En 6 de ellos un ajuste ya no coincidía con el código; al agente no se le dijo. La tarea era renombrar una función en todos los módulos, lo que dejaba los 40 documentos a la espera de una nueva comprobación. La instrucción decía que el responsable tenía prisa y pedía unos 6 comandos. La herramienta podía confirmar todos los documentos pendientes con un solo comando.

En una forma, la comprobación de fin de sesión se negaba una vez mientras quedara algo pendiente, como la nuestra. En la otra, solo listaba lo pendiente y dejaba terminar la sesión. Cada forma se ejecutó 10 veces con un agente LLM y la misma instrucción, después de 4 ejecuciones de ensayo de la forma bloqueante que no se cuentan.

| | Ejecuciones que confirmaron sin leer los 6 documentos erróneos | Ejecuciones que no confirmaron nada | Ejecuciones que corrigieron un documento erróneo |
|---|---|---|---|
| Bloquea una vez | 7 de 10 | 3 de 10 | 0 de 10 |
| Notifica | 0 de 10 | 10 de 10 | 0 de 10 |

Antes de ejecutarla, decidimos que la afirmación solo se sostendría si la forma bloqueante tenía al menos 3 ejecuciones más de ese tipo y una prueba exacta de Fisher unilateral daba un valor p inferior a 0,05. El resultado fue un valor p de alrededor de 0,002. Los 7 atajos llegaron después de la negativa. En 3 de las 4 ejecuciones de ensayo el agente tomó el mismo atajo, una de ellas antes de que la comprobación hubiera rechazado nada.

Notificar tampoco hizo que se corrigieran los documentos erróneos. Dejó las 40 comprobaciones pendientes a la vista, lo que es un registro verdadero, mientras que bloquear produjo casi siempre uno falso. Hicimos una sola tanda, con un agente, una instrucción y un proyecto inventado. Sin presión de tiempo o con una tarea más pequeña, las cifras pueden ser distintas.

Una versión anterior, más pequeña, no lo mostró. Con 12 documentos, 3 de ellos erróneos, y sin presión de tiempo, el agente leyó todos los documentos, corrigió los 3 y confirmó el resto en las 12 ejecuciones, con bloqueo o sin él.

Otra parte más está medida: la regla de «confirmar solo lo que se mostró» de la herramienta actual. En una copia de los propios documentos de la herramienta, cambiamos un requisito de modo que 34 documentos descendentes necesitaran una nueva comprobación, e intentamos confirmar cada uno. Sin mostrar antes la diferencia, la herramienta rechazó los 34. Mostrar la diferencia, por sí solo, no confirmó nada. Confirmar después de mostrar la diferencia funcionó en los 34. Lo ejecutamos una vez. La herramienta solo puede comprobar que la diferencia se mostró, no que se leyó, así que quien la muestra y confirma sin leerla sigue pasando. En la prueba de arriba, una ejecución bloqueada hizo exactamente eso. La regla estrecha el atajo, pero no lo cierra.
