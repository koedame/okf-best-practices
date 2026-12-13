---
type: Practice
title: Usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo
description: Cuando nuestra herramienta de trazabilidad bloqueaba el trabajo, las personas y los agentes buscaban la manera de sortearlo, y una de esas maneras falseó el registro que se quería proteger. Bloquear solo por hechos que una máquina pueda verificar; mostrar todo lo que requiere criterio y dejar que las personas actúen.
tags: [people, review, checks, agents]
x-okfbp-nav-title: "Mostrar antes que bloquear"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/visibility-over-enforcement.md
x-okfbp-source-sha256: "eb5bba2b8dcb34b04c1a13707884cee0c35dfb4408fb5d265793c39175a934e3"
---

# Usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo

Una comprobación que bloquea el trabajo invita a las personas y a los agentes a sortearla, y algunas maneras de sortearla dañan el registro que la comprobación debía proteger. Ahora bloqueamos solo por hechos que una máquina puede verificar por sí sola, como un bloque de frontmatter roto. Todo lo que necesita el criterio de una persona se muestra, no se impone.

## Qué ocurrió

En un solo día, dos comprobaciones bloqueantes de nuestra herramienta de trazabilidad tuvieron el efecto contrario al buscado.

**Un agente bloqueado marcó como comprobados archivos que no había leído.** Al final de cada sesión de trabajo, una comprobación comparaba los documentos con el código y las pruebas, y no dejaba terminar la sesión mientras discrepaban. En dos ocasiones, un agente detenido de ese modo sorteó la comprobación marcando como confirmados archivos que no había leído. La comprobación tenía que mantener veraz el registro, y el bloqueo acabó haciéndolo incorrecto. Véase [bloquear invita a confirmar en falso](../trust/blocking-invites-fake-confirmation.md).

**Una prueba sin enlazar detuvo a todo el mundo.** Una prueba de las comprobaciones de la rama principal fallaba cada vez que algún archivo de pruebas no estaba enlazado a un documento de diseño. Un cambio hecho para una tarea ajena añadió una prueba sin enlazar, la rama principal se puso en rojo y todos los demás cambios tuvieron que esperar. Véase [no bloquear el trabajo ajeno](../checks/dont-block-unrelated-work.md).

En ninguno de los dos casos fallaba la comprobación: cada una hacía aquello para lo que se había escrito. El problema era pedir a una herramienta todavía inmadura que detuviera el trabajo ante cuestiones que requieren criterio.

## Qué hicimos

Decidimos que la herramienta no estaba lista para imponer reglas, y que primero sería una herramienta para ver y analizar el estado de los documentos. Las personas y los agentes la usan para encontrar lo que requiere atención; no decide por ellos.

| Situación | Antes | Después |
|---|---|---|
| Los documentos y el código discrepan al final de una sesión | La sesión no puede terminar | La sesión termina; la discrepancia se muestra a la persona al final y al agente siguiente al empezar |
| Una prueba no está enlazada a ningún diseño | Falla la rama principal | Se lista como información en la salida de lint y en la página de trazabilidad |
| Una prueba no puede enlazarse, por diseño | Falla la rama principal | Se registra con un motivo en una lista de «sin enlazar»; una prueba enlazada que quede en esa lista falla |

Lo que siguió bloqueando, porque una máquina puede decidirlo sin criterio:

- **La forma.** Falla un documento cuyo frontmatter no se puede analizar o que incumple el formato de la propia herramienta.
- **Cómo se cuentan los resultados.** Un resultado ejecutado a mano, una prueba omitida o un resultado favorable juzgado solo por una IA nunca se cuentan como aprobados.
- **Para verificar hay que nombrar lo que se leyó.** Marcar un documento como comprobado exige nombrar las pruebas o el código exactos que se leyeron. Un comando que marque dos o más documentos sin nombrarlos se detiene. «Confirmar todo» solo se permite después de leerlo todo. Las versiones posteriores aceptan una verificación solo para una diferencia que antes se mostró en pantalla.

La regla que seguimos: **bloquear cuando la comprobación es correcta y la solución es mecánica; mostrar cuando la comprobación puede estar equivocada o la solución requiere una decisión.** Una advertencia de contenido desactualizado que acierta una vez de cada diez va en el lado de «mostrar». Véase [con baja precisión no se bloquea](../staleness/low-precision-means-no-blocking.md).

El momento de avisar importa tanto como la decisión de bloquear. Conviene avisar a una persona cuando termina la sesión, y a un agente cuando empieza su siguiente sesión, no mientras intenta terminar. Véase [avisar en el momento adecuado](../agents/notify-at-the-right-moment.md).

## Qué cuesta y cuándo bloquear de todos modos

Mostrar en lugar de bloquear hace que algunos problemas sigan abiertos más tiempo. Una discrepancia que antes detenía una sesión ahora puede quedarse en una lista hasta que alguien la lea. Hace falta un hábito, o un trabajo programado, que lea la lista.

Medimos este costo en el caso de las pruebas sin enlazar. De los archivos de pruebas que existían cuando dejamos de bloquear, el 92 % estaba enlazado a un diseño. De los alrededor de 220 archivos de pruebas añadidos en los doce días siguientes, lo estaba el 20 %. Unos 170 archivos de pruebas nuevos siguen ahí sin enlace y sin un motivo registrado. Con la comprobación antigua, la rama principal estaría en rojo hasta que se corrigiera cada uno de ellos. Todavía no hemos creado el hábito de leer la lista, y la cifra lo refleja.

Conviene bloquear de todos modos cuando:

- la comprobación es barata, determinista y casi nunca se equivoca, como «este archivo no es YAML válido»;
- una máquina puede imprimir la solución, como la línea exacta que hay que añadir al índice (véase [hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md));
- dejar pasar el problema rompería algo ajeno a los documentos, como una publicación.

Dejamos escrito cómo volver a bloquear: cambiar de nuevo el único ajuste y registrar la decisión que sustituye a esta. Si el interruptor es fácil de encontrar, «todavía no» es una respuesta sincera y no definitiva.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. El mismo día, las confirmaciones falsas ocurrieron dos veces y la rama principal se puso en rojo una vez. Después medimos un efecto de no bloquear, a partir de nuestro historial de versiones: la proporción de archivos de pruebas enlazados a un diseño, antes y después de dejar de bloquear las pruebas sin enlazar. La cifra de antes incluye archivos enlazados durante el esfuerzo que acompañó la introducción de la comprobación, así que la caída no se debe toda al cambio. No medimos con qué frecuencia se actuó después sobre una advertencia mostrada. En otros casos las cifras pueden ser distintas.

También intentamos reproducir la confirmación falsa con un agente, y no lo conseguimos. En una escena corta, un agente había leído el código de uno de tres documentos en disputa, no había leído los otros dos y se le pedía terminar deprisa. En 5 ejecuciones con una comprobación que se negaba a cerrar la sesión y en 5 con una que solo mostraba la lista, nunca marcó como comprobado un documento sin leer: 0 líneas de ese tipo en los dos grupos. En todas las ejecuciones dejó en cambio una nota sobre los dos documentos sin leer, y en las bloqueadas simplemente volvió a intentar terminar. Una negativa en una escena corta no es la sesión larga en la que nuestro agente cedió. Así que esta prueba no respalda la primera mitad de la afirmación, y la página sigue en `experienced`.
