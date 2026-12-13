---
type: Practice
title: Las personas juzgaron mediante decisiones sobre preguntas abiertas, no mediante revisiones
description: En los bundles de unos 20 proyectos, ningún documento tenía una revisión humana, y el criterio de las personas entró en cambio como decisiones sobre preguntas abiertas, 18 de 38 en un bundle. Conviene contar con ese camino, registrar cada decisión donde la herramienta la lee y esperar que las decisiones se acumulen detrás de una sola persona.
tags: [people, review, decisions, agents]
x-okfbp-nav-title: "Juicio mediante decisiones"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/judgment-entered-through-decisions.md
x-okfbp-source-sha256: "8f56d889fe0d62c290b9f7734b930ade15145461e50abdcd891e46870da79bcd"
---

# Las personas juzgaron mediante decisiones sobre preguntas abiertas, no mediante revisiones

Cuando contamos los bundles de trazabilidad de unos 20 proyectos, las personas no habían revisado ninguno de sus documentos. Aun así, les habían dado forma al decidir las preguntas abiertas que planteaban los agentes. Si es por ahí por donde el criterio humano llega al bundle, conviene diseñar pensando en ello: escribir preguntas que una persona pueda responder, registrar la respuesta donde la herramienta pueda leerla y vigilar la cola de preguntas con tanta atención como la cola de revisiones.

## Qué ocurrió

**Revisiones: ninguna.** Ningún documento de esos bundles llevaba un evento `verified` humano, ni siquiera en los bundles que habían limitado la revisión humana a las necesidades y los requisitos (0 de 22, 0 de 20, 0 de 18). Véase [Cuando un agente reescribe una página, la revisión humana pasa a ser historial](../trust/ai-edits-demote-human-review.md).

**Decisiones: muchas.** En un bundle de unos 210 documentos, el responsable decidió directamente 18 de 38 preguntas abiertas y dejó 14 a un agente, que registró cada una con el nombre de su propio modelo. En un bundle de unos 90 documentos, una persona tomó 10 decisiones y ninguna revisión. Esas decisiones cambiaron requisitos y diseños, y los agentes llevaron los cambios a los documentos descendentes.

**Quién encontró los defectos: los agentes.** En el bundle de unos 210 documentos, agentes revisores independientes hicieron varias rondas. Una ronda leyó 867 pares de documentos y planteó 226 hallazgos. De los 25 defectos registrados en ese bundle cuando hicimos el recuento, 24 los encontraron agentes y 1 una persona.

**La cola de revisiones no se movió.** En el mismo bundle, una necesidad de nivel superior esperaba una revisión humana, con 171 elementos descendentes: 24 documentos, 95 pruebas y 52 archivos de código. El veredicto de publicación se quedó en «no se puede publicar».

**La cola de decisiones creció.** En el bundle más grande, de unos 1400 documentos, un agente contrastó los documentos entre sí después de trasladarlos. Corrigió él mismo 28 incoherencias y planteó 14 preguntas al responsable, cada una con opciones y una recomendación. Cuatro días después, las 14 seguían sin decidir. Entre todas retenían 49 documentos y 400 pruebas.

**Las decisiones llegaron a ráfagas.** En el bundle de unos 90 documentos, una persona decidió ocho preguntas en unos 40 minutos, siete de ellas en 18 minutos. Después, los agentes volvieron a comprobar los enlaces afectados: 20 nuevas comprobaciones sobre 14 documentos en 10 minutos. El checker que mide los tiempos de las confirmaciones señaló la ráfaga, y cuando contamos, la advertencia seguía abierta sin ningún motivo registrado. Véase [No confirmar nunca lo que no se leyó](../agents/never-confirm-what-you-did-not-read.md).

**Una decisión escrita solo en prosa no contó.** En otro bundle, una pregunta tiene una sección «Decisión» en su cuerpo, pero ningún campo de decisión en su frontmatter. La herramienta sigue contando esa pregunta como abierta.

**La herramienta decía que nada estaba listo, y el trabajo siguió.** En el bundle más grande, todos los documentos eran borradores y ninguno estaba revisado. La pantalla de estado de la herramienta indicaba 0 elementos listos para empezar y 422 en espera. Aun así, el bundle recibió unos 180 commits en 9 días, porque su configuración no bloquea nada. Un comentario en esa configuración dice que más adelante se decidirá con el responsable dónde bloquear.

## Qué hicimos

**Repartir los hallazgos de las revisiones de agentes según quién puede decidir.** En el bundle de unos 90 documentos, una ronda de revisión de agentes leyó 389 pares de documentos y planteó 96 hallazgos. Los agentes corrigieron los 44 de nivel de diseño. Los 52 que afectaban a requisitos, en cambio, se agruparon en 8 preguntas abiertas para el responsable. Cada registro de revisión dice, en su propio texto, que es una revisión de un agente y que no cuenta como revisión humana. En 12 rondas de este tipo, los registros contienen 537 elementos.

**Escribir preguntas que una persona pueda responder rápido.** Cada pregunta nombra las opciones y cuál se recomienda, así que basta una frase para decidir.

**Registrar la decisión en un campo que la herramienta lee.** Nuestra herramienta de trazabilidad cuenta una pregunta como decidida solo cuando la decisión está en su frontmatter:

```yaml
---
type: Open Question
title: Should a failed job retry more than five times?
description: Decided. Five retries, then the job moves to the dead-letter queue.
status: stable
x-acme-decided:
  by: "human:alex"
  at: "<date-time of the decision>"
---
```

Cuando el responsable deja la elección a un agente, el bundle de unos 210 documentos registra al agente como autor de la decisión, para que el registro no afirme que eligió una persona:

```yaml
x-acme-decided:
  by: "acme-agent/model-x"   # the owner delegated this one
  at: "<date-time of the decision>"
```

**Todavía sin resolver.** La decisión escrita solo en prosa se sigue contando como abierta, nadie ha respondido a la advertencia de la ráfaga y las 14 preguntas sin decidir siguen esperando. Lo contamos tal como está.

## Qué cuesta y cuándo no conviene hacerlo

- **Una decisión no es una revisión.** Una persona que responde una pregunta no ha leído el requisito que cambia. Una comprobación de publicación que exige requisitos revisados sigue bloqueada, como ocurrió aquí.
- **Una persona se convierte en la cola.** Los agentes pueden plantear preguntas mucho más deprisa de lo que un solo responsable puede responderlas. Conviene contar las preguntas abiertas y los documentos que retienen, y mostrar ambas cifras.
- **Las ráfagas parecen prisas.** Una persona que decide ocho preguntas de una sentada desencadena una ráfaga de nuevas comprobaciones. O se espacia el seguimiento leyendo cada cambio, o se registra por qué se pudo leer tan deprisa. Esperar entre confirmaciones no hace que se lean.
- **«Nada está listo» deja de significar algo.** Si la herramienta dice que no hay trabajo listo mientras el trabajo continúa, la gente aprende a ignorarla. Conviene decidir pronto qué debe bloquear, o desactivar esa señal.

Si los documentos necesitan la aprobación de una persona, por ejemplo por motivos normativos, las decisiones sobre preguntas no la sustituyen. Hacen falta revisiones, y revisores.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Leímos una vez el frontmatter de cada documento de cada bundle, entre una y dos semanas después de crearse la mayoría de los bundles, y contamos los eventos `verified`, los campos de decisión, los registros de defectos y quién los escribió. Los tamaños de las colas, el recuento de elementos «listos» y los veredictos de publicación salen de la salida de estado de la herramienta del mismo día; la ráfaga sale de la salida de su checker y de las horas registradas en cada campo de decisión. El reparto de los hallazgos de las revisiones de agentes sale de los registros de revisión y de los mensajes de commit de un bundle.

Contamos solo los juicios registrados. Una persona puede haber leído documentos sin registrarlo. No juzgamos si las decisiones fueron buenas ni si los 24 defectos que encontraron los agentes eran todos reales. La mayoría de los bundles eran recientes, así que estos recuentos describen las primeras semanas de un proyecto. Las cifras de otros casos pueden ser distintas.
