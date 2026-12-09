---
type: Practice
title: Hacer que los agentes devuelvan a una persona las necesidades, los requisitos y los criterios de aceptación
description: Cuando dos documentos no coinciden, decidir cuál tiene razón puede cambiar el significado del producto. Listamos los tipos que un agente no debe reescribir, es decir, necesidades, requisitos y criterios de aceptación, además de cualquier página que una persona haya revisado, y el agente plantea una pregunta abierta en su lugar. Las páginas de diseño y las inferiores sí puede corregirlas. No hemos medido el efecto.
tags: [agents, review, decisions, requirements]
x-okfbp-nav-title: "Qué devuelven los agentes a una persona"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/agents-hand-back-intent-documents.md
x-okfbp-source-sha256: "44580855b9915c1e3651b96b36b49645115ac48e8cd12c8177123e7000d112bd"
---

# Hacer que los agentes devuelvan a una persona las necesidades, los requisitos y los criterios de aceptación

Un agente que lee documentos contrastándolos entre sí encontrará lugares donde no coinciden. En la mayoría, corregir la página es seguro. En una página que expresa lo que alguien quiere, elegir el lado correcto es una decisión sobre el producto, y debe quedar en manos de una persona. Conviene anotar, para cada tipo de página, cuáles corrige un agente y cuáles devuelve.

Esta página describe una regla que decidimos. No hemos medido si reduce los errores.

## Qué pasó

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

## Qué cuesta y cuándo no conviene hacerlo

- **Las preguntas hacen cola detrás de una persona.** Cada punto devuelto espera una respuesta. Véase [Las personas juzgaron mediante decisiones sobre preguntas abiertas](../people/judgment-entered-through-decisions.md) para saber cómo creció esa cola en nuestros bundles.
- **Más lento para errores evidentes.** Una errata en un requisito espera a la misma persona que un conflicto real. Conviene mantener corta la lista de tipos protegidos.
- **No es un candado.** Si hace falta que las páginas no cambien, se necesita algo ajeno a las instrucciones del agente que lee.

Si una sola persona es dueña del producto y lee todos los cambios de todos modos, se puede dejar que el agente edite y leer la diferencia.

## Cómo lo sabemos

Es `reasoned`. La tabla se deduce de quién tiene derecho a decir qué significa un producto. El código de la herramienta muestra cómo cambia el ajuste los puntos de revisión. Buscamos un caso en que el ajuste frenara la edición de un agente y no encontramos ninguno. Encontramos la única excepción descrita arriba. No medimos si devolver reduce los errores, y no lo comparamos con dejar que los agentes corrijan. Los resultados de otros equipos pueden ser distintos.
