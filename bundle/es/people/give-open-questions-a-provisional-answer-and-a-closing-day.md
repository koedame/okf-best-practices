---
type: Practice
title: "De 69 preguntas abiertas ya decididas, 45 se cerraron en menos de un día; las 13 que siguen abiertas bloqueaban 13 requisitos, y una respuesta provisional los desbloqueó todos hasta que pasó su día"
description: "En unos 20 bundles de proyecto, 45 de 69 preguntas resueltas se decidieron en menos de un día desde que se abrieron, y 9 de las 13 que siguen abiertas llevaban más de una semana esperando. En copias, una respuesta provisional desbloqueó los 13 requisitos que esas preguntas bloqueaban, y un día de cierre ya pasado volvió a bloquearlos. Dar a una pregunta abierta una respuesta provisional, un día de cierre y un responsable."
tags: [people, open-questions, decisions]
x-okfbp-nav-title: "Respuesta provisional y día de cierre"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/give-open-questions-a-provisional-answer-and-a-closing-day.md
x-okfbp-source-sha256: "ca91a888a3331ee017e1c00c0995ba0671ed68d49a1e01ca6f4036c5c9f08212"
---

# De 69 preguntas abiertas ya decididas, 45 se cerraron en menos de un día; las 13 que siguen abiertas bloqueaban 13 requisitos, y una respuesta provisional los desbloqueó todos hasta que pasó su día

Cuando una persona todavía no puede responder una pregunta, se anota una respuesta provisional, el día en que deja de ser aceptable y quién la cierra. Mientras tanto, el trabajo que depende de la pregunta puede continuar. Pasado ese día, la herramienta lo señala.

Medimos cuánto tiempo siguieron abiertas las preguntas en nuestros bundles, y qué hace el mecanismo con las preguntas que están abiertas ahora. Si la práctica acelera el trabajo o reduce el retrabajo no está medido; esa parte es razonamiento nuestro.

## Qué medimos

**Cuánto tiempo siguieron abiertas las preguntas.** En nuestros bundles de proyecto, que son unos 20, el historial de versiones contiene 91 páginas de pregunta. Nueve se añadieron ya decididas. De las 82 que se añadieron abiertas, 69 se han decidido desde entonces:

| Tiempo desde que se abrió hasta que se decidió | Preguntas |
|---|---|
| Menos de medio día | 37 |
| De medio día a un día | 8 |
| Más de un día, hasta una semana | 10 |
| Más de una semana (la más larga, unos 8 días) | 14 |

Las 13 que siguen abiertas llevaban esperando entre unos 4 y unos 20 días cuando contamos, 9 de ellas más de una semana. Juntas bloqueaban 13 de unos 620 requisitos, cerca del 2 %. La mayoría de las preguntas no necesita una respuesta provisional; unas pocas esperan lo suficiente para que importe.

**Qué hace el mecanismo.** En copias de los seis bundles que tienen preguntas abiertas, dimos una sección de respuesta provisional a cada una de las 11 preguntas que bloqueaban algún requisito. Con un día de cierre futuro, los 13 requisitos dejaron de esperar. Con un día de cierre ya pasado, los 13 volvieron a esperar. En las 10 preguntas de 10 en las que se ejecutó el lint, la herramienta imprimió exactamente una advertencia por pregunta, no una por requisito. En la undécima, el lint se detuvo para todo el bundle por un error ajeno, así que no imprimió nada para esa pregunta.

## Qué ocurrió

Nuestra herramienta de trazabilidad trata una pregunta abierta como una página propia. Todo requisito que depende de una pregunta sin decidir tiene que esperar. Es la regla por defecto correcta, porque construir sobre una suposición que nadie sabe que lo es oculta la suposición.

El inconveniente es que no siempre hay una respuesta en el momento de hacer la pregunta. Hay que ver un prototipo, esperar a un proveedor o consultar a alguien que está fuera. Mientras la pregunta sigue abierta, todo lo que depende de ella queda bloqueado, y nadie distingue una pregunta en la que se está pensando de una que se olvidó.

## Qué hicimos (razonamiento, sin medir)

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

Medido (`measured`), para la afirmación del título. Los tiempos salen del historial de versiones: una pregunta se abrió con el commit que la añadió abierta, y se decidió con el primer commit posterior que la marcó como decidida. Una pregunta puede decidirse en una conversación antes de que nadie lo registre, así que son tiempos hasta el registro, no hasta la decisión. El mecanismo se ejecutó una vez sobre copias, así que ninguno de nuestros bundles reales contiene todavía una respuesta provisional. En otros casos las cifras pueden ser distintas.

No hemos visto usar el comando `adopt`. No podemos afirmar que la práctica acelere el trabajo ni que reduzca el retrabajo, ni con qué frecuencia una respuesta provisional resulta errónea.

En una comprobación anterior sobre una copia de un bundle, los campos sin la sección no cambiaron nada: la respuesta es la sección.

La advertencia por decisiones que las páginas no han leído lleva funcionando algo más de tiempo. Cuando contamos, no encontró nada de qué avisar en ninguno de los seis bundles que tienen preguntas: todas las páginas a las que apunta una pregunta resuelta habían registrado su lectura. No hemos contado cuánto tiempo siguieron abiertas las advertencias antes de eso.

Véase [Las personas juzgaron mediante decisiones sobre preguntas abiertas, no mediante revisiones](judgment-entered-through-decisions.md) para saber cómo las decisiones hacen cola detrás de una sola persona, y [Los plazos y los hitos no tenían campo, así que un proyecto los guardó en una nota](../limits/deadlines-have-no-field.md) para conocer los límites de las fechas en OKF. [Los agentes no rellenaron las incógnitas con suposiciones, así que conviene elegir dónde registrarlas pensando en el formato](../agents/where-to-record-unknowns.md) trata de qué lugares, dentro y fuera de un bundle, pueden ver los lectores y los validadores de OKF.
