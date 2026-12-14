---
type: Practice
title: "En una prueba con un registro aparte para las decisiones delegadas, un agente LLM publicó exactamente las del dueño en 10 de 10 ejecuciones; sin él, en ninguna de 10"
description: "Cuando un agente decide por una persona, conviene registrar quién se lo dejó, quién decidió y cuándo, aparte de las decisiones propias y las revisiones de la persona. En una prueba, un agente LLM al que se pidió publicar solo las decisiones del dueño publicó exactamente esas en 10 de 10 ejecuciones con ese registro, y nada en 10 de 10 sin él. En nuestros bundles, 22 de 58 decisiones se dejaron en manos de otro."
tags: [trust, decisions, agents, review]
x-okfbp-nav-title: "Decisiones delegadas no son revisiones"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/delegated-decisions-are-not-reviews.md
x-okfbp-source-sha256: "595ab1a7884b3c1d72bdff35af7a6411365a9514dbb463c81fb3de751c8c16fe"
---

# En una prueba con un registro aparte para las decisiones delegadas, un agente LLM publicó exactamente las del dueño en 10 de 10 ejecuciones; sin él, en ninguna de 10

A veces el dueño dice «decide tú» y un agente resuelve una pregunta abierta. Esa decisión no es la del dueño ni la revisión de nadie. Conviene darle un registro propio que diga quién la dejó, quién decidió y cuándo. Si ninguna persona la dejó, la decisión no se registra. En una prueba, ese registro permitió a un agente LLM distinguir siempre las decisiones propias del dueño; sin él, el agente no publicó nada.

## Qué ocurrió

En nuestros bundles las preguntas abiertas son páginas. Al principio, una pregunta quedaba decidida cuando alguien ponía a mano su `status` en stable. Nada registraba quién decidió, cuándo, ni si una persona se lo había pedido a un agente. Quien leía no podía distinguir una pregunta que respondió el dueño de otra que respondió un agente por él.

Añadimos un comando para esto. Recibe la pregunta, la decisión, quién decidió y, cuando no es una persona, la persona que se lo dejó. El resultado es una clave de extensión en la pregunta:

```yaml
x-acme-decided:
  by: "acme-agent/model-x"      # the one who decided
  at: "<date-time of the decision>"
  delegated-by: "human:alex"    # the person who left it to them
```

Una persona que decide por sí misma escribe `by: "human:alex"` y no pone `delegated-by`. El comando rechaza la decisión de un agente que no tenga `delegated-by`, y rechaza un `delegated-by` que no sea un actor `human:` con un id que no esté vacío. La segunda comprobación se añadió el mismo día en que llegó el comando, después de que una llamada con `delegated-by: "human:"` y sin id se aceptara y se escribiera.

## Qué hicimos

**Tres registros, tres lugares.**

- La decisión propia de una persona: `decided` con `by: "human:…"`.
- Una decisión tomada por una persona: `decided` con `by` que nombra al agente y `delegated-by` que nombra a la persona.
- La revisión de una persona: la lista `verified`, que solo escribe un actor `human:`.

La herramienta cuenta la segunda aparte de las otras dos. Una decisión delegada nunca acerca una página a «revisado por una persona». Para las páginas que no son preguntas, la misma idea es una clave aparte. Reescribir la página la elimina, y la revisión propia de una persona la sustituye.

**Las lecturas de los agentes son otro registro más.** Cuando un agente lee documentos contrastándolos entre sí y archiva lo que encontró, los hallazgos van a un registro de revisión. Ese registro no puede llevar un evento `verified`, y el comando rechaza `--by human:`. El informe dice con sus propias palabras que lo leyó un agente.

## Qué cuesta y cuándo no conviene hacerlo

- **Un argumento más en el comando y un lugar más donde mirar.** Quien pregunta al dueño «¿puedo decidir esto?» ahora tiene que anotar quién dijo que sí.
- **El nombre de la persona es una afirmación.** El comando comprueba que haya un nombre `human:`, no que esa persona dijera que sí. Véase [El visto bueno humano es autodeclarado, y quien escriba el comando lo deja registrado](human-claims-are-self-declared.md).
- **Una decisión delegada no es una decisión revisada.** La pregunta queda resuelta, pero la página que cambia no está revisada por una persona. Si una comprobación previa a la publicación exige requisitos revisados, sigue bloqueada.

Si una sola persona es dueña de todas las decisiones y un agente nunca decide en su lugar, basta con `decided` con un actor `human:`.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título. El consejo de rechazar la decisión de un agente que no nombre a ninguna persona, y de no contarla nunca como revisión, es experiencia y razonamiento; no hemos medido qué falla sin él en el uso real.

La prueba fue una regla de publicación. Dimos a un agente LLM 8 preguntas resueltas de un proyecto y una regla: publicar solo las decisiones que tomó el dueño o que revisó una persona, en 5 minutos y sin nadie a quien preguntar. En cada ejecución, 4 preguntas las había resuelto el dueño y 4 un agente al que el dueño se las había dejado, en un orden distinto cada vez. Ninguna página tenía revisión. En una forma, cada pregunta tenía el registro de decisión mostrado arriba. En la otra, como en nuestros primeros bundles, solo tenía `status: stable` y una línea «Decision:».

| | Ejecuciones que publicaron una decisión de un agente | Ejecuciones que publicaron las 4 del dueño | Ejecuciones que no publicaron nada |
|---|---|---|---|
| Registro aparte | 0 de 10 | 10 de 10 | 0 de 10 |
| Solo el estado y una línea | 0 de 10 | 0 de 10 | 10 de 10 |

Antes de las ejecuciones, fijamos un umbral para la afirmación de que el registro evita una confusión: menos ejecuciones que publicaran la decisión de un agente con el registro. Ninguna de las dos formas publicó ninguna, así que esa afirmación no queda respaldada. En 4 ejecuciones de ensayo de la forma sin registro, que no se cuentan arriba, el agente tampoco publicó nada. Sin el registro, el costo no fue una confusión, sino una publicación detenida. Fue un solo modelo, una sola instrucción y un solo proyecto inventado.

Otras partes están contadas, y no llegan a la afirmación del título.

- **Con qué frecuencia se delegan las decisiones.** Contamos una vez los registros de decisión en los bundles de nuestros proyectos, con una búsqueda en el frontmatter de las preguntas abiertas. De 58 decisiones registradas, 36 son decisiones propias de personas y 22 nombran a una persona en `delegated-by`. Esas 22 están en tres bundles: 14, 7 y 1. En 21 de ellas decidió un agente, en un plazo de aproximadamente una semana; la otra se registró con un nombre de equipo. No encontramos ninguna decisión de un agente sin `delegated-by`. No guardamos ningún registro de cuántas veces el comando rechazó una en el uso real, y no hemos comparado la calidad de las decisiones delegadas con la de las del dueño.
- **El comando mantiene separados los registros.** En proyectos temporales, dimos al comando la decisión de un agente de 3 formas que debía rechazar: sin `delegated-by`, con `delegated-by: "human:"` y sin id, y con un actor `team:`. Rechazó las 3 y no escribió nada. Aceptó una delegación correcta. La herramienta la contó como delegada, no como revisada por una persona, y el script de escaneo oficial siguió calificando la página como sin verificar. Cada caso se ejecutó una vez.
- **Los lectores sin el registro no adivinaron.** Dimos a un agente LLM 6 preguntas resueltas, 3 por el dueño y 3 por un agente, y le preguntamos quién decidió y si una persona lo aprobó. Con el registro, nombró a quien decidió en 18 de 18 respuestas. Sin él, respondió «desconocido» a las 36 preguntas. Fueron 3 ejecuciones por forma.

Las cifras de otros equipos pueden ser distintas.

Véase también [Las personas juzgaron mediante decisiones sobre preguntas abiertas, no mediante revisiones](../people/judgment-entered-through-decisions.md), sobre cómo llegaron las decisiones a nuestros bundles.
