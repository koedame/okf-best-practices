---
type: Practice
title: Dar a una pregunta abierta una respuesta provisional, un día de cierre y un responsable
description: Una pregunta que nadie puede responder todavía bloquea todos los requisitos que esperan por ella. Conviene que la pregunta lleve una respuesta provisional, el día en que se cierra y la persona que la cierra, avisar pasado ese día y seguir avisando de una decisión tomada hasta que las páginas que dependen de ella registren que la leyeron.
tags: [people, open-questions, decisions]
x-okfbp-nav-title: "Respuesta provisional y día de cierre"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/give-open-questions-a-provisional-answer-and-a-closing-day.md
x-okfbp-source-sha256: "c26a3791c4a3bd0556f982b2edc0a199907fc4d9f8a5413ad683ee4d60e3da7d"
---

# Dar a una pregunta abierta una respuesta provisional, un día de cierre y un responsable

Cuando una persona todavía no puede responder una pregunta, se anota una respuesta provisional, el día en que deja de ser aceptable y quién la cierra. Mientras tanto, el trabajo que depende de la pregunta puede continuar. Pasado ese día, la herramienta lo señala. Es un diseño que adoptamos, no un resultado que hayamos medido.

## Qué ocurrió

Nuestra herramienta de trazabilidad trata una pregunta abierta como una página propia. Todo requisito que depende de una pregunta sin decidir tiene que esperar. Es la regla por defecto correcta, porque construir sobre una suposición que nadie sabe que lo es oculta la suposición.

El inconveniente es que no siempre hay una respuesta en el momento de hacer la pregunta. Hay que ver un prototipo, esperar a un proveedor o consultar a alguien que está fuera. Mientras la pregunta sigue abierta, todo lo que depende de ella queda bloqueado, y nadie distingue una pregunta en la que se está pensando de una que se olvidó.

## Qué hicimos

A la página de la pregunta le dimos tres campos y una sección.

```yaml
---
type: Question
title: Which storage engine do the workers use
description: The workers need a queue that survives a restart; the choice between two engines is not made.
x-acme-provisional:
  until: 2027-01-15
  owner: human:maintainer
  on-expiry: flag
---

# Which storage engine do the workers use

# Provisional answer

Use the engine already installed on the host. Revisit when the load test is done.
```

Las reglas son pocas.

- **Una respuesta provisional deja seguir el trabajo.** Un requisito que depende de la pregunta deja de estar bloqueado mientras la sección exista y el día no haya pasado.
- **El día siguiente a `until`, la pregunta vuelve a bloquear** y la herramienta emite una advertencia. Emite un único hallazgo por pregunta, sin importar cuántos requisitos esperen por ella.
- **Cerrar sigue siendo cosa de una persona.** `on-expiry: flag` solo advierte. `on-expiry: adopt` permite al responsable convertir la respuesta provisional en la decisión, y solo en una pregunta cuyo responsable es una persona. Ese paso es un comando que alguien ejecuta a propósito. Los comandos de lint y de estado nunca escriben una página.
- **Ninguna herramienta decide por su cuenta.** Un agente no puede dejar una pregunta en un estado en el que parece que hay una decisión que ninguna persona tomó.

La otra mitad trata de lo que ocurre cuando la pregunta ya se resolvió. Una decisión no sirve de nada hasta que las páginas a las que afecta se han leído a la luz de ella. La pregunta resuelta apunta a esas páginas con un enlace. La herramienta advierte mientras una de ellas no tenga registrado que su autor leyó la decisión, o cuando la decisión haya cambiado desde entonces. Registrar la lectura es un solo comando, y con él desaparece la advertencia.

```text
warn  decision-unheard  design/queue.md
      Q-0007 was decided after this page was last confirmed
```

La clave provisional es una clave de extensión (OKF v0.3 §4.1), de modo que una herramienta genérica no aplicará estas reglas. Tiene que aplicarlas el checker propio.

## Qué cuesta y cuándo no conviene hacerlo

- **Tres campos más por pregunta,** y una sección que alguien debe mantener veraz. Una respuesta provisional que nadie lee es una forma de esconder una pregunta abierta.
- **La respuesta provisional puede ser errónea.** El trabajo que avanzó sobre ella puede tener que deshacerse. No hemos medido con qué frecuencia ocurre.
- **No conviene usarlo** cuando las preguntas son pocas y se responden en unos días. Basta con una pregunta abierta sin más.

## Cómo lo sabemos

Es `reasoned`. Los campos provisionales los construimos hace poco y ninguno de nuestros bundles contiene todavía una respuesta provisional. Tampoco hemos visto usar el comando `adopt`. No podemos afirmar que la práctica acelere el trabajo ni que reduzca el retrabajo.

Sí contamos cuánta espera hay que aliviar. En nuestros bundles de proyecto, que son unos 20, 13 de 91 preguntas abiertas siguen abiertas, y bloquean 13 de unos 620 requisitos, cerca del 2 %. En nuestros bundles, hoy, la práctica tiene poco bloqueo que quitar.

También comprobamos, en una copia de un bundle, que la herramienta se comporta como se describe. Una pregunta que bloqueaba dos requisitos dejó de bloquearlos en cuanto tuvo una sección de respuesta provisional, con o sin un día de cierre futuro. Con un día de cierre ya pasado, los dos requisitos volvieron a esperar y la herramienta imprimió una sola advertencia para la pregunta, no una por requisito. Los campos sin la sección no cambiaron nada: la respuesta es la sección.

La advertencia por decisiones que las páginas no han leído lleva funcionando algo más de tiempo. Cuando contamos, no encontró nada de qué avisar en ninguno de los seis bundles que tienen preguntas: todas las páginas a las que apunta una pregunta resuelta habían registrado su lectura. No hemos contado cuánto tiempo siguieron abiertas las advertencias antes de eso.

Véase [Las personas juzgaron mediante decisiones sobre preguntas abiertas, no mediante revisiones](judgment-entered-through-decisions.md) para saber cómo las decisiones hacen cola detrás de una sola persona, y [Los plazos y los hitos no tenían campo, así que un proyecto los guardó en una nota](../limits/deadlines-have-no-field.md) para conocer los límites de las fechas en OKF. [Los agentes no rellenaron las incógnitas con suposiciones, así que conviene elegir dónde registrarlas pensando en el formato](../agents/where-to-record-unknowns.md) trata de qué lugares, dentro y fuera de un bundle, pueden ver los lectores y los validadores de OKF.
