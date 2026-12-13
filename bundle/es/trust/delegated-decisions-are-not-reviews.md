---
type: Practice
title: Registrar la decisión que un agente tomó por una persona aparte de las decisiones y las revisiones humanas
description: Cuando una persona deja una decisión en manos de un agente, conviene guardar en un campo propio quién la dejó, quién decidió y cuándo. Hay que rechazar la decisión de un agente que no nombre a ninguna persona y nunca contarla como revisión. De 58 decisiones de nuestros bundles, 22 se dejaron en manos de otro, y cada una nombra a la persona que lo hizo.
tags: [trust, decisions, agents, review]
x-okfbp-nav-title: "Decisiones delegadas no son revisiones"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/delegated-decisions-are-not-reviews.md
x-okfbp-source-sha256: "4112c4f89eea7ce13df66ef78125e293ed05dc57c9d2447fb06545dfb7c68d7f"
---

# Registrar la decisión que un agente tomó por una persona aparte de las decisiones y las revisiones humanas

A veces el dueño dice «decide tú» y un agente resuelve una pregunta abierta. Esa decisión no es la del dueño ni la revisión de nadie. Conviene darle un registro propio que diga quién la dejó, quién decidió y cuándo. Si ninguna persona la dejó, la decisión no se registra.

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

Es `experienced`. Contamos una vez los registros de decisión en los bundles de nuestros proyectos, con una búsqueda en el frontmatter de las preguntas abiertas. De 58 decisiones registradas, 36 son decisiones propias de personas y 22 nombran a una persona en `delegated-by`. Esas 22 están en tres bundles: 14, 7 y 1. En 21 de ellas decidió un agente, en un plazo de aproximadamente una semana; la otra se registró con un nombre de equipo. No encontramos ninguna decisión de un agente sin `delegated-by`.

Ese recuento no demuestra que el comando rechazara nada en el uso real. No guardamos ningún registro de cuántas veces lo hizo, y no hemos comparado la calidad de las decisiones delegadas con la de las del dueño.

Hay dos partes medidas, y no llegan a la afirmación del título, así que la página sigue en `experienced`.

- **El comando mantiene separados los registros.** En proyectos temporales, dimos al comando la decisión de un agente de 3 formas que debía rechazar: sin `delegated-by`, con `delegated-by: "human:"` y sin id, y con un actor `team:`. Rechazó las 3 y no escribió nada. Aceptó una delegación correcta. La herramienta la contó como delegada, no como revisada por una persona, y el script de escaneo oficial siguió calificando la página como sin verificar. Cada caso se ejecutó una vez.
- **Los lectores sin el registro no adivinaron.** Dimos a un agente LLM 6 preguntas resueltas, 3 por el dueño y 3 por un agente, y le preguntamos quién decidió y si una persona lo aprobó. Con el registro, nombró a quien decidió en 18 de 18 respuestas. Con solo `status: stable` y una línea «Decision:», respondió «desconocido» a las 36 preguntas. Nunca afirmó que decidiera el dueño ni que lo aprobara una persona. Esperábamos que los lectores sobreinterpretaran una decisión sin más datos, y fijamos un umbral para eso antes de las ejecuciones. No lo hicieron, así que no podemos decir que el registro evite una confusión. Sí da al lector una respuesta que la página de otro modo no tiene. Fueron 3 ejecuciones por forma, con un solo modelo.

Las cifras de otros equipos pueden ser distintas.

Véase también [Las personas juzgaron mediante decisiones sobre preguntas abiertas, no mediante revisiones](../people/judgment-entered-through-decisions.md), sobre cómo llegaron las decisiones a nuestros bundles.
