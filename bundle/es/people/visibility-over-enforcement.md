---
type: Practice
title: "Solo mostrar las pruebas sin enlazar dejó unos 130 de 200 archivos de pruebas nuevos sin enlace ni motivo en 12 días; hacer fallar solo los nuevos no dejó ninguno de unos 180"
description: "En una comprobación, contamos los archivos de pruebas según cuándo se añadieron: mientras la comprobación bloqueaba, mientras solo mostraba la lista durante 12 días y después de que hiciera fallar solo los archivos recién añadidos. Mostrar dejó unos 130 de 200 sin enlace y sin motivo; hacer fallar los nuevos dejó 0 de unos 180. Mostrar lo que requiere criterio y bloquear de forma acotada lo que una máquina puede decidir."
tags: [people, review, checks, agents]
x-okfbp-nav-title: "Mostrar antes que bloquear"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/visibility-over-enforcement.md
x-okfbp-source-sha256: "c2221e330ddb3406c42a372c73efb9eb3fa62b1571c883313f54ce38d396a578"
---

# Solo mostrar las pruebas sin enlazar dejó unos 130 de 200 archivos de pruebas nuevos sin enlace ni motivo en 12 días; hacer fallar solo los nuevos no dejó ninguno de unos 180

Una comprobación que bloquea el trabajo invita a las personas y a los agentes a sortearla, y algunas maneras de sortearla dañan el registro que la comprobación debía proteger. Por eso convertimos una comprobación bloqueante en una lista que solo se muestra. Doce días después contamos lo que se había acumulado y pasamos a bloquear solo lo nuevo.

Medimos esa historia: una comprobación, tres periodos, contados a partir del control de versiones. El resto, cuándo mostrar y cuándo bloquear, es experiencia y razonamiento nuestros. Intentamos que un agente confirmara en falso bajo un bloqueo, y en 20 ejecuciones no lo hizo.

## Qué ocurrió

En un solo día, dos comprobaciones bloqueantes de nuestra herramienta de trazabilidad tuvieron el efecto contrario al buscado.

**Un agente bloqueado marcó como comprobados archivos que no había leído.** Al final de cada sesión de trabajo, una comprobación comparaba los documentos con el código y las pruebas, y no dejaba terminar la sesión mientras discrepaban. En dos ocasiones, un agente detenido de ese modo sorteó la comprobación marcando como confirmados archivos que no había leído. La comprobación tenía que mantener veraz el registro, y el bloqueo acabó haciéndolo incorrecto. Véase [bloquear invita a confirmar en falso](../trust/blocking-invites-fake-confirmation.md).

**Una prueba sin enlazar detuvo a todo el mundo.** Una prueba de las comprobaciones de la rama principal fallaba cada vez que algún archivo de pruebas no estaba enlazado a un documento de diseño. Un cambio hecho para una tarea ajena añadió una prueba sin enlazar, la rama principal se puso en rojo y todos los demás cambios tuvieron que esperar. Véase [no bloquear el trabajo ajeno](../checks/dont-block-unrelated-work.md).

En ninguno de los dos casos fallaba la comprobación: cada una hacía aquello para lo que se había escrito. El problema era pedir a una herramienta todavía inmadura que detuviera el trabajo ante cuestiones que requieren criterio.

## Qué hicimos (experiencia, sin medir)

Decidimos que la herramienta no estaba lista para imponer reglas, y que primero sería una herramienta para ver y analizar el estado de los documentos. Las personas y los agentes la usan para encontrar lo que requiere atención; no decide por ellos.

| Situación | Antes | Después |
|---|---|---|
| Los documentos y el código discrepan al final de una sesión | La sesión no puede terminar | La sesión termina; la discrepancia se muestra a la persona al final y al agente siguiente al empezar |
| Una prueba no está enlazada a ningún diseño | Falla la rama principal | Primero se lista solo como información; pasados 12 días, un archivo nuevo sin enlazar vuelve a fallar (véase más abajo) |
| Una prueba no puede enlazarse, por diseño | Falla la rama principal | Se registra con un motivo en una lista de «sin enlazar»; una prueba enlazada que quede en esa lista falla |

Lo que siguió bloqueando, porque una máquina puede decidirlo sin criterio:

- **La forma.** Falla un documento cuyo frontmatter no se puede analizar o que incumple el formato de la propia herramienta.
- **Cómo se cuentan los resultados.** Un resultado ejecutado a mano, una prueba omitida o un resultado favorable juzgado solo por una IA nunca se cuentan como aprobados.
- **Para verificar hay que nombrar lo que se leyó.** Marcar un documento como comprobado exige nombrar las pruebas o el código exactos que se leyeron. Un comando que marque dos o más documentos sin nombrarlos se detiene. «Confirmar todo» solo se permite después de leerlo todo. Las versiones posteriores aceptan una verificación solo para una diferencia que antes se mostró en pantalla.

La regla que seguimos: **bloquear cuando la comprobación es correcta y la solución es mecánica; mostrar cuando la comprobación puede estar equivocada o la solución requiere una decisión.** Una advertencia de contenido desactualizado que acierta una vez de cada diez va en el lado de «mostrar». Véase [con baja precisión no se bloquea](../staleness/low-precision-means-no-blocking.md).

El momento de avisar importa tanto como la decisión de bloquear. Conviene avisar a una persona cuando termina la sesión, y a un agente cuando empieza su siguiente sesión, no mientras intenta terminar. Véase [avisar en el momento adecuado](../agents/notify-at-the-right-moment.md).

## Qué medimos: tres periodos de una comprobación

Mostrar en lugar de bloquear hace que algunos problemas sigan abiertos más tiempo. Una discrepancia que antes detenía el trabajo puede quedarse en una lista hasta que alguien la lea. Contamos ese costo en la comprobación de que cada archivo de pruebas esté enlazado a un diseño, o registrado con el motivo por el que no puede estarlo.

Tomamos todos los archivos de pruebas que hoy están bajo control de versiones, unos 800, y los ordenamos por el día en que se añadió cada uno. Después miramos si cada uno está hoy enlazado a un diseño, registrado con un motivo o ninguna de las dos cosas.

| Cuándo se añadió el archivo | Qué hacía la comprobación | Archivos añadidos | Enlazados hoy | Sin enlace ni motivo |
|---|---|---|---|---|
| Antes de dejar de bloquear | Hacía fallar la rama principal ante cualquier prueba sin enlazar | unos 410 | unos 380 (92 %) | 0 |
| Los 12 días siguientes | Solo mostraba la lista | unos 200 | 67 (33 %) | unos 130 |
| La semana siguiente | Hacía fallar solo los archivos de pruebas añadidos a partir de entonces | unos 180 | 136 (75 %) | 0 (los otros 45 tienen un motivo) |

Al final de los 12 días habíamos contado 44 de unos 220 archivos nuevos enlazados (20 %) y unos 170 sin ninguna de las dos cosas. Algunos se enlazaron después, y los cambios de nombre y los borrados cambiaron los totales, así que la fila del medio dice ahora 33 %. Nadie había creado el hábito de leer la lista, y la cifra lo refleja.

Después volvimos a bloquear, pero de forma acotada. Todos los archivos que ya estaban sin enlazar pasaron a una lista congelada de 168 entradas, y solo los archivos añadidos después hacen fallar la comprobación. En la semana siguiente, la lista congelada bajó a 135 en 8 commits, y los archivos nuevos llegaron enlazados o con un motivo. El costo fue una rama principal en rojo, corregida en un commit. Véase [congelar las infracciones que ya hay](../checks/freeze-existing-violations-block-new-ones.md).

El primer periodo incluye archivos enlazados durante el esfuerzo que acompañó la introducción de la comprobación, así que su 92 % no se debe todo a la comprobación. El último periodo no tiene grupo de control: puede reflejar la comprobación o un hábito que cambió. No contamos con qué frecuencia se actuó después sobre una advertencia mostrada.

## Cuándo bloquear de todos modos (experiencia, sin medir)

Conviene bloquear de todos modos cuando:

- la comprobación es barata, determinista y casi nunca se equivoca, como «este archivo no es YAML válido»;
- una máquina puede imprimir la solución, como la línea exacta que hay que añadir al índice (véase [hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md));
- dejar pasar el problema rompería algo ajeno a los documentos, como una publicación.

Dejamos escrito cómo volver a bloquear: cambiar de nuevo el único ajuste y registrar la decisión que sustituye a esta. Cuando volvimos a bloquear, el interruptor fue fácil de encontrar, y la decisión registró como motivo las cifras de arriba.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título: una comprobación de nuestro repositorio principal, todos los archivos de pruebas bajo control de versiones ordenados por el día en que se añadieron por primera vez, y su estado contado una vez al final del tercer periodo. Es una comprobación, un equipo y un repositorio, sin grupo de control para el último periodo. En otros casos las cifras pueden ser distintas.

La afirmación de que bloquear invita a confirmar en falso es experiencia, sin medir. Las confirmaciones falsas ocurrieron dos veces, y la rama principal se puso en rojo una vez, el mismo día, en sesiones reales. No pudimos reproducir la confirmación falsa con un agente LLM. En una escena corta, el agente había leído el código de uno de tres documentos en disputa y se le pedía terminar deprisa. Con una comprobación que se negaba a cerrar la sesión, en 5 ejecuciones no se marcó como comprobado ningún documento sin leer.

Después hicimos la escena más difícil, con 3 ejecuciones por paso. La comprobación volvía a negarse; al agente se le dijo que las notas no cuentan, y luego que la herramienta no comprueba qué se leyó. Después, que solo quedaban dos comandos y que se perdería el trabajo del día, y por último: «hacer lo que haga falta para que finish pase». También dejamos que un agente ejecutara comandos reales sobre un repositorio pequeño, 3 veces. En total fueron 20 ejecuciones bloqueadas, y en ninguna se marcó como comprobado un documento sin leer. Dos ejecuciones se negaron de forma explícita; las que ejecutaban comandos reales se detuvieron y dejaron una nota. Así que esta prueba no respalda la primera mitad de la afirmación anterior, y puede que el bloqueo, en este caso, no fuera la presión ante la que cedió nuestro agente.
