---
type: Practice
title: Usar solo draft, stable y deprecated, y ser estricto solo con stable
description: OKF trata cualquier valor de status distinto de los tres que define como no vigente, así que un valor propio saca la página del conocimiento vigente sin avisar. Conservamos los tres valores, marcamos las propuestas sin decidir con una clave de extensión, dejamos que las páginas draft incumplan reglas con advertencias, y convertimos esas advertencias en errores cuando una persona revisa la página y pasa a ser stable.
tags: [trust, lifecycle, status]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/three-status-values.md
x-okfbp-source-sha256: "f6d1c7832a4e29b6865bee1236cf1f9731b1f75b7f36b38e76a2caf8dfda718b"
---

# Usar solo draft, stable y deprecated, y ser estricto solo con stable

`status` tiene tres valores en OKF, y cualquier otro hace que una página desaparezca de lo que los consumidores tratan como vigente. Conviene ceñirse a los tres. Los demás estados van en claves de extensión, y `draft` sirve para permitir el trabajo en curso mientras las páginas `stable` cumplen todas las reglas.

## Qué dice la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define que `status` toma uno de los valores `draft`, `stable` o `deprecated`, y un `status` ausente significa `stable`. Un valor desconocido no es stable: los consumidores dejan la página fuera cuando se limitan al conocimiento vigente. `superseded_by` es una sola ruta y solo tiene significado cuando el estado es `deprecated`. Cuando se mueve o se elimina un concepto, debería quedar un concepto obsoleto breve en la ruta antigua (OKF v0.3 §5.4). La especificación incluye «unknown `status` is not stable» entre las aclaraciones de v0.3 (OKF v0.3 §13.2).

Por tanto, un equipo que inventa `status: proposed` o `status: in-review` no ha añadido un estado. Ha ocultado esas páginas a cualquier consumidor que filtre por conocimiento vigente.

## Qué hicimos

**Solo tres valores.** Nuestros documentos de trazabilidad nunca llevan un cuarto valor. Una propuesta que no se ha decidido recibe en su lugar una clave de extensión:

```yaml
---
type: Requirement
title: Retry failed jobs at most five times
description: A job that fails five times is moved to the dead-letter queue and reported.
status: draft
x-acme-awaiting-review: true
---
```

La página sigue visible para todos los consumidores de OKF como borrador, y nuestras propias herramientas pueden encontrar las propuestas por la clave de extensión.

**Flexibles con draft, estrictos con stable.** Nuestra herramienta de trazabilidad comprueba cada documento frente a las reglas del proyecto (secciones obligatorias, enlaces a documentos ascendentes, cobertura de pruebas). Para un documento `draft`, una infracción de regla es una advertencia, incluso cuando la regla es de nivel error. Aparece en las listas pero no detiene la compilación. Cuando una persona revisa el documento y registra la revisión, la herramienta lo pasa a `stable`, y desde entonces las mismas infracciones son errores.

| Estado | Infracciones de regla | Quién lo cambia |
|---|---|---|
| `draft` | advertencias; se listan y la compilación continúa | lo escriben así agentes y personas |
| `stable` | errores; la compilación falla | una persona, al registrar una revisión |
| `deprecated` | fuera de cobertura y de reglas; se notifican los enlaces que llegan a él | quien lo sustituye, con `superseded_by` cuando una sola página lo sustituye |

**Avisar al revisor antes de la revisión.** Una revisión cambia lo que hace fallar la compilación. Cuando pedimos a alguien que revise un documento, se lo decimos primero: «cuando revises esto, sus carencias empezarán a hacer fallar la compilación». Un revisor que no lo sepa podría aprobar una página y poner en rojo la rama principal para todos.

**Empezar flexibles y endurecer después.** Todos los documentos de trazabilidad que creamos al adoptar la herramienta estaban sin revisar, así que ninguno podía detener la compilación hasta que una persona lo revisara. La herramienta también permite que un proyecto empiece con un perfil de reglas más ligero y suba el rigor más adelante.

**Declarar obsoleto, no borrar.** Un documento sustituido se queda en su sitio con `status: deprecated`. La cobertura y las reglas lo omiten, los enlaces que llegan a él se notifican para poder moverlos al sucesor, y el historial sigue siendo legible. Véase [Escribir superseded_by relativo a la página, no al repositorio](../links/superseded-by-needs-bundle-paths.md) para saber cómo apuntar al sucesor.

## Qué cuesta y cuándo no conviene hacerlo

- Los tres valores no pueden expresar «en revisión», «aprobado por el área legal» ni «bloqueado». Esos van en claves de extensión, que los consumidores de OKF genéricos ignoran.
- Las páginas draft pueden acumular advertencias que nadie lee. El rigor llega solo con la revisión, así que un bundle en el que nadie revisa se queda flexible para siempre.
- Como un `status` ausente significa `stable` (OKF v0.3 §5.4), una página escrita sin estado ya está sujeta a todas las reglas. Si una herramienta genera páginas, conviene que escriba `status: draft` de forma explícita.

Si no se ejecutan reglas sobre las páginas, la diferencia de rigor entre draft y stable no importa. La primera regla sí: no inventar valores de status.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. Son reglas de diseño construidas sobre la definición de `status` de la especificación (OKF v0.3 §5.4). No medimos qué efecto tenía un valor de status propio en un consumidor; lo evitamos porque la especificación dice qué ocurre.
