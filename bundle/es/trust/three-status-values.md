---
type: Practice
title: Usar solo draft, stable y deprecated, y ser estricto solo con stable
description: OKF trata cualquier valor de status distinto de los tres que define como no vigente, así que un valor propio saca la página del conocimiento vigente sin avisar. Conservamos los tres valores, marcamos las propuestas sin decidir con una clave de extensión, dejamos que las páginas draft incumplan reglas con advertencias, y convertimos esas advertencias en errores cuando una persona revisa la página y pasa a ser stable.
tags: [trust, lifecycle, status]
x-okfbp-nav-title: "Tres valores de estado"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/three-status-values.md
x-okfbp-source-sha256: "adc804db54e3cdc9241e7853d2656e6fba70cfd37b5bc5b8aa79bc692bee4c44"
---

# Usar solo draft, stable y deprecated, y ser estricto solo con stable

`status` tiene tres valores en OKF, y cualquier otro hace que una página desaparezca de lo que los consumidores tratan como vigente. Conviene ceñirse a los tres. Los demás estados van en claves de extensión, y `draft` sirve para permitir el trabajo en curso mientras las páginas `stable` cumplen todas las reglas.

## Qué dice la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define que `status` toma uno de los valores `draft`, `stable` o `deprecated`, y un `status` ausente significa `stable`. Un valor desconocido no es stable: los consumidores dejan la página fuera cuando se limitan al conocimiento vigente. `superseded_by` es una sola ruta y solo tiene significado cuando el estado es `deprecated`. Cuando se mueve o se elimina un concepto, debería quedar un concepto obsoleto breve en la ruta antigua (OKF v0.3 §5.4). La especificación incluye «unknown `status` is not stable» entre las aclaraciones de v0.3 (OKF v0.3 §13.2).

Por tanto, un equipo que inventa `status: proposed` o `status: in-review` no ha añadido un estado, sino que ha ocultado esas páginas a cualquier consumidor que filtre por conocimiento vigente.

## Qué hicimos

**Solo tres valores.** Nuestros documentos de trazabilidad no deberían llevar un cuarto valor. Cuando lo contamos, una página lo llevaba, de unas 2500 páginas con `status`: `status: superseded`, en una nota que ya había cumplido su función. El script de consumidor publicado junto a la especificación la dejó fuera al limitarse al conocimiento vigente. El validador de la especificación avisó de ella. El checker de nuestra propia herramienta no informó de nada en ese momento, así que la página desapareció sin que nadie lo notara. Desde entonces, el checker avisa de los valores de status fuera de los tres. La página era un borrador antiguo de un texto cuya redacción vigente estaba en otro sitio, así que en este caso dejarla fuera no hizo perder nada. En aquel momento, el checker habría guardado el mismo silencio ante una página que todavía hiciera falta.

Una propuesta que no se ha decidido recibe en su lugar una clave de extensión:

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

**Flexibles con draft, estrictos con stable.** Nuestra herramienta de trazabilidad comprueba cada documento frente a las reglas del proyecto (secciones obligatorias, enlaces a documentos ascendentes, cobertura de pruebas). Para un documento `draft`, una infracción de regla es una advertencia, incluso cuando la regla es de nivel error. Aparece en las listas, pero no detiene la compilación. Cuando una persona revisa el documento y registra la revisión, la herramienta lo pasa a `stable`, y desde entonces las mismas infracciones son errores.

En nuestros bundles, la flexibilidad todavía no ha tenido efecto. En una copia, pasamos a `stable` las unas 2100 páginas en borrador de 21 bundles y volvimos a ejecutar el checker. Los errores se quedaron en 2 y las advertencias subieron de unas 80 a unas 150: todas las reglas de nivel error ya se cumplían, así que ningún error se había quedado retenido como advertencia. El mecanismo en sí funciona como se describe. Cuando subimos todas las reglas a nivel error en cinco bundles, las páginas tal como estaban (casi todas en borrador) no dieron ningún error, y esas mismas páginas en `stable` dieron unos 190.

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
- Las páginas draft pueden acumular advertencias que nadie lee. El rigor llega solo con la revisión, así que un bundle en el que nadie revisa se queda flexible para siempre. Lo hemos visto. El más grande de nuestros bundles de proyecto, de unos 1400 documentos, mantuvo todos los documentos en `draft` durante sus primeros 9 días y unos 180 commits: 0 en stable. Otro, de unos 210 documentos, tenía 0 en stable a los 12 días. En los dos, la parte estricta de esta práctica nunca llegó a activarse.
- Como un `status` ausente significa `stable` (OKF v0.3 §5.4), una página escrita sin estado ya está sujeta a todas las reglas. Si una herramienta genera páginas, conviene que escriba `status: draft` de forma explícita.

Si no se ejecutan reglas sobre las páginas, la diferencia de rigor entre draft y stable no importa. La primera regla, en cambio, sí importa: no inventar valores de status.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Las reglas se basan en la definición de `status` de la especificación (OKF v0.3 §5.4), y medimos qué hace un valor propio.

Tomamos 30 páginas reales con `draft` o `stable`, elegidas al azar entre unas 2900, y dimos a cada una 7 valores propios, uno tras otro: `proposed`, `in-review`, `approved`, `superseded`, `wip`, `Draft` con mayúscula y `stable` con un espacio al final. En los 210 casos, el script de consumidor publicado junto a la especificación dejó la página fuera al limitarse al conocimiento vigente, y el validador de la especificación avisó. Las mismas 30 páginas con `draft`, `stable` o sin `status` siguieron dentro, 90 de 90. Un `status` vacío también siguió dentro, 30 de 30, porque el script lo lee como ausente, lo que significa `stable`. Dimos a nuestro propio checker 4 de los valores propios. Ahora avisa de cada uno, 4 de 4, pero con una advertencia que no hace fallar la compilación. Cada caso se ejecutó una vez.

Las demás partes también están medidas. Contamos los valores de `status` en unas 3750 páginas de nuestros bundles y en el historial de versiones de sus líneas de estado (unas 380 adiciones); llegaron a aparecer dos valores fuera de los tres, y uno sigue ahí. Ejecutamos el script de consumidor y el validador de la especificación, y nuestro propio checker, sobre el bundle que lo contiene, una vez cada uno. Es un ejemplo, no una medición de la frecuencia con que los valores propios causan daño. También ejecutamos una vez el paso de borrador a stable descrito arriba, sobre copias de nuestros bundles. El resultado depende de las reglas de cada proyecto: las nuestras ponen la mayoría de las reglas en nivel de advertencia, así que en un proyecto con más reglas de nivel error la flexibilidad importará más. La ejecución con 210 valores propios descrita arriba es la que pone a prueba la afirmación central.

Cuando más tarde contamos uno por uno los bundles de unos 20 proyectos, el valor propio volvió a aparecer en esa misma página, en un bundle pequeño de notas. Ninguno de los demás bundles cuyos valores de status contamos tenía uno. Los recuentos de documentos draft y stable de los dos bundles más grandes salen del mismo recuento, hecho una vez.
