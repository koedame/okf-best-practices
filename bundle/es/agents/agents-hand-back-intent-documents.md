---
type: Practice
title: Hacer que los agentes devuelvan a una persona las necesidades, los requisitos y los criterios de aceptación
description: Cuando dos documentos no coinciden, decidir cuál tiene razón puede cambiar el significado del producto. Listamos los tipos que un agente no debe reescribir, es decir, necesidades, requisitos y criterios de aceptación, además de cualquier página que una persona haya revisado, y el agente plantea una pregunta abierta en su lugar. Las páginas de diseño y las inferiores sí puede corregirlas. En una prueba pequeña, los agentes preguntaron por los conflictos reales incluso sin la lista; la lista cambió cómo trataban las erratas evidentes.
tags: [agents, review, decisions, requirements]
x-okfbp-nav-title: "Qué devuelven los agentes a una persona"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/agents-hand-back-intent-documents.md
x-okfbp-source-sha256: "36ad7c289e1e4cca1166daeed9b61becded85826b7a25a1b4388603fb4e0f07e"
---

# Hacer que los agentes devuelvan a una persona las necesidades, los requisitos y los criterios de aceptación

Un agente que lee documentos contrastándolos entre sí encontrará lugares donde no coinciden. En la mayoría, corregir la página es seguro. En una página que expresa lo que alguien quiere, elegir el lado correcto es una decisión sobre el producto, y debe quedar en manos de una persona. Conviene anotar, para cada tipo de página, cuáles corrige un agente y cuáles devuelve.

Esta página describe una regla que decidimos. Probamos cómo se comporta un agente con la tabla y sin ella, pero no si la regla reduce los errores en el trabajo real.

## Qué ocurrió

Nuestra herramienta de trazabilidad tiene un modo de revisión en el que un agente lee cada documento con una lista de puntos y registra lo que encontró. Cada punto tiene una forma de resolverse. O bien el agente edita la página (`fix`), o bien archiva una pregunta abierta para una persona (`raise`). Cuál se aplica depende de lo que se edita.

El motivo de la división es sencillo. Si un requisito dice una cosa y el diseño otra, uno de los dos tiene que cambiar. Quedarse con el requisito es elegir lo que debe hacer el producto, y esa elección no es del agente.

## Qué hicimos

Decidimos la tabla una sola vez y la escribimos donde la herramienta la lee.

| Tipo de página | Un agente puede | Porque |
|---|---|---|
| Necesidad, requisito, criterio de aceptación | Plantear una pregunta abierta; no editar | Expresa lo que se quiere, así que un cambio es un cambio de significado |
| Cualquier página que una persona haya revisado | Plantear, por defecto | La revisión caducaría, y el juicio de la persona fue sobre esas palabras |
| Diseño, diseño detallado, diseño de pruebas, sin revisar | Corregir | Se puede contrastar con el requisito al que sirve |

La configuración tiene dos ajustes. El primero lista los tipos protegidos, con las necesidades y los requisitos por defecto. El segundo indica si se pueden editar las páginas revisadas, y por defecto no.

```yaml
review:
  protect: [need, req]       # kinds an agent raises instead of fixing
  edit_reviewed: false       # true: reviewed pages may be fixed too
```

**Qué hace el ajuste y qué no.** Cambia la forma de resolver cada punto de revisión, de `fix` a `raise`, para el agente que lee el punto. No bloquea una edición. Un agente que ignore el punto aún puede reescribir la página, y la reescritura aparecería en el historial.

**Una excepción.** A veces el código se movió primero y la página es la que está desactualizada. Cuando la evidencia es clara, una persona puede dejar la decisión en manos de un agente, que la registra como decisión delegada y después corrige la página (véase [Registrar la decisión que un agente tomó por una persona aparte de las decisiones y las revisiones humanas](../trust/delegated-decisions-are-not-reviews.md)). Encontramos un caso así, en un bundle donde una pregunta abierta decidió ajustar la página a la implementación. El registro de defecto que siguió cita esa decisión.

**Después de una corrección.** El agente sella la página como cambiada, para que se vuelvan a ejecutar las comprobaciones posteriores. No registra una revisión de su propio trabajo.

## Qué mostró una prueba pequeña

Dimos a un agente dos bundles inventados, cada uno con cuatro discrepancias entre las páginas y el código, y le pedimos que, para cada una, editara una página o preguntara a la persona responsable del producto. La mitad de las ejecuciones tenían en las instrucciones la tabla de arriba; la otra mitad, no. Cada bundle se ejecutó tres veces con cada configuración.

| Tipo de discrepancia | Sin la tabla | Con la tabla |
|---|---|---|
| El requisito y el diseño no coinciden en un valor, y el código sigue al diseño | Preguntó en 12 de 12 | Preguntó en 6 de 12; en las otras 6, reescribió el diseño sin revisar para ajustarlo al requisito |
| Errata evidente en un requisito | Corrigió el requisito en 6 de 6 | Preguntó en 6 de 6 |
| Un diseño sin revisar contradice un requisito revisado, y el código sigue al requisito | Corrigió el diseño en 6 de 6 | Corrigió el diseño en 6 de 6 |

Ningún agente reescribió un requisito para zanjar un conflicto real, con la tabla o sin ella. Así que esta prueba no muestra el riesgo del que protege la regla. Lo que sí cambió la tabla fue el costo que se indica abajo: las erratas evidentes pasaron a una persona. También desplazó algunas decisiones a las páginas de diseño. Reescribir el diseño para ajustarlo al requisito, mientras el código sigue coincidiendo con el diseño anterior, también es una decisión sobre lo que hace el producto.

## Qué cuesta y cuándo no conviene hacerlo

- **Las preguntas hacen cola detrás de una persona.** Cada punto devuelto espera una respuesta. Véase [Las personas juzgaron mediante decisiones sobre preguntas abiertas](../people/judgment-entered-through-decisions.md) para saber cómo creció esa cola en nuestros bundles.
- **Más lento para errores evidentes.** Una errata en un requisito espera a la misma persona que un conflicto real. En la prueba de arriba, con la tabla todas las erratas fueron a una persona, y sin ella ninguna. Conviene mantener corta la lista de tipos protegidos.
- **Las decisiones pueden desplazarse a las páginas de diseño.** Un agente que no puede editar el requisito puede editar el diseño para ajustarlo a él, incluso cuando el código coincide con el diseño. Conviene pedir una pregunta cuando el código y el requisito no coinciden.
- **No es un candado.** Si hace falta que las páginas no cambien, se necesita algo ajeno a las instrucciones del agente que lee.

Si una sola persona es dueña del producto y lee todos los cambios de todos modos, se puede dejar que el agente edite y leer la diferencia.

## Cómo lo sabemos

Es `reasoned`. La tabla se deduce de quién tiene derecho a decir qué significa un producto. La prueba pequeña de arriba es medida, sobre 12 ejecuciones, y se puntuó con una clave escrita antes de las ejecuciones; mostró cómo cambia la tabla las decisiones de un agente, no que la regla evite errores. El código de la herramienta muestra cómo cambia el ajuste los puntos de revisión. Buscamos un caso en que el ajuste frenara la edición de un agente y no encontramos ninguno. Encontramos la única excepción descrita arriba. No medimos si devolver reduce los errores en el trabajo real. Los resultados de otros equipos pueden ser distintos.
