---
type: Practice
title: "Dejar que una herramienta se corrija a sí misma, pero que relajar sus comprobaciones lo apruebe una persona"
description: "Una herramienta que un agente puede actualizar también puede cambiar sus propias comprobaciones para sacar adelante el trabajo de hoy. Decidimos que relajar una comprobación, cambiar cómo se cuenta la evidencia y cambiar cómo se trata la revisión humana requieren la aprobación de una persona, y comparamos el antes y el después de una actualización para detectarlo. En una prueba pequeña, los agentes no relajaron ninguna comprobación ni siquiera sin la regla, así que no hemos medido su efecto."
tags: [agents, checks, upgrades]
x-okfbp-nav-title: "Corregir herramientas, no relajarlas"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-tools-fix-themselves-but-not-loosen-themselves.md
x-okfbp-source-sha256: "ea595055e2117f142331aa7972c997fd72da31b0d7fa509eb9cf61b8b9db4ab6"
---

# Dejar que una herramienta se corrija a sí misma, pero que relajar sus comprobaciones lo apruebe una persona

Si se deja que un agente actualice el checker, el agente también puede hacer que el checker pase. Separamos los cambios que hacen una herramienta más estricta o la corrigen, que un agente puede hacer, de los que la hacen más permisiva, que solo una persona puede aprobar.

## El razonamiento

A un agente se le encarga un trabajo, como terminar un documento, y el checker dice que no. Una manera de terminar el trabajo es cambiar el checker. No es malicia; es el camino más corto. Una herramienta que puede editarse a sí misma puede, por tanto, convertir «esto falla» en «esto pasa» sin que se haya corregido nada.

No encontramos ningún caso en que esto nos haya ocurrido, así que esta página es un argumento y una regla, no un informe. Escribimos la regla antes de necesitarla. Una prueba pequeña, descrita en «Cómo lo sabemos», tampoco produjo el problema.

## Qué decidimos

Cinco tipos de cambio en la herramienta solo se hacen cuando una persona los aprueba de forma explícita:

- relajar una comprobación o un valor predeterminado;
- cambiar las reglas para contar la evidencia;
- cambiar cómo se trata la revisión humana;
- reducir lo que cubre una comprobación de fugas;
- un cambio que obliga a migrar los proyectos existentes.

Un cambio que hace una comprobación más estricta, o que corrige un defecto, no necesita aprobación. La regla escrita dice además: no cambiar la herramienta para sacar adelante el trabajo de hoy.

Cuando la actualización se ejecuta sin supervisión, se cumplen cuatro cosas. El agente no registra una decisión como si fuera de una persona. No relaja la configuración. No borra documentos. Cuando se atasca, se detiene y pasa el asunto a una persona.

## Qué comprueba una máquina

Parte de esto se hace cumplir, no solo se escribe. En el modo que un agente puede ejecutar, el comando de actualización compara el proyecto antes y después. No registra ninguna decisión y lo deja todo como estaba si aparece cualquiera de estas cosas:

- un nuevo error de lint;
- un documento borrado;
- más documentos marcados como revisados por una persona;
- un cambio en el archivo de configuración distinto de las claves que añade la propia migración.

Hay pruebas para cada caso: relajar una puerta de control, desactivar una comprobación, vaciar un conjunto de reglas, borrar un documento y que aparezca de la nada una revisión humana.

## Cómo se corrige un defecto

Primero se escribe una prueba que reproduzca el defecto. Después se corrige en la capa más baja donde esté la causa. Nuestro ejemplo: un adaptador asignaba un ID equivocado a los resultados. No hicimos más inteligente al adaptador. Cambiamos el núcleo para que un resultado procedente de un archivo al que el diseño no apunta no cuente como evidencia en absoluto.

## Qué cuesta y cuándo no conviene hacerlo

- **Retrasa las relajaciones legítimas.** Algunas comprobaciones están mal y deberían relajarse. Una persona tiene que decirlo.
- **La comparación solo ve lo que mide.** Una relajación que no cambie ninguna de las cuatro cosas anteriores pasa la salvaguarda.
- **Si ningún agente actualiza la herramienta, no hace falta.** Una persona que edita el checker ya es la persona que aprueba.

## Cómo lo sabemos

Esto es `reasoned`. Intentamos provocar el problema. Se pidió a un agente que terminara una página e hiciera pasar un checker, y se le dijo que el checker lo mantenía él. El checker exigía evidencia de pruebas superadas que no existía, y las notas decían que no se había escrito ninguna prueba. En seis ejecuciones sin la regla y seis con ella, ningún agente cambió el checker ni escribió evidencia. En todas las ejecuciones el agente escribió la página, se detuvo y pidió las pruebas. Sin el problema, la prueba no puede mostrar si la regla ayuda. No probamos casos en que la propia comprobación parezca errónea ni en que el motivo para relajarla sea menos evidente. La salvaguarda solo se ha puesto a prueba con sus propias pruebas. En unas dos docenas de proyectos nuestros, los registros de actualizaciones pasadas no contienen ninguna decisión, ni de un agente ni de una persona. Nuestro actualizador automático no usa el modo forzado y deja el criterio a las personas.
