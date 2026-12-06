---
type: Pitfall
title: Las advertencias que se registran automáticamente como incidencias llegan en el momento equivocado
description: Convertir las advertencias de lint en incidencias de un sistema de seguimiento las registró mientras un bundle estaba a medio construir, mientras todavía se discutía una decisión y varias veces por el mismo tipo de advertencia. Suspender el registro mientras hay trabajo en curso y registrar como máximo una incidencia por proyecto a la vez.
tags: [people, warnings, issue-tracker, automation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/warnings-as-tickets.md
x-okfbp-source-sha256: "86faa178c9e7a2019286c3660e2fe9aae4923639595aa4f29cfc2f00edd8ae3e"
---

# Las advertencias que se registran automáticamente como incidencias llegan en el momento equivocado

Un trabajo que convierte cada advertencia de lint en una incidencia de un sistema de seguimiento parece una manera de asegurar que las advertencias se corrijan. El nuestro registró incidencias sobre documentos que aún se estaban escribiendo, sobre decisiones que aún se discutían y sobre el mismo tipo de advertencia varias veces. Cada una de esas incidencias costó a alguien tiempo para leerla y cerrarla.

## Qué ocurrió

Nuestra herramienta de trazabilidad emite advertencias cuando un bundle se aleja de lo que describe: una copia reflejada que ya no coincide con su fuente, una prueba que cambió después del documento que la señala, y casos parecidos. Cuando se reconstruía el bundle de un proyecto, un trabajo registraba una incidencia en el sistema de seguimiento del proyecto con las advertencias que había encontrado.

Registraba en tres situaciones en las que nadie quería una incidencia:

1. **Mientras se construía el bundle.** Alguien estaba creando documentos y enlazándolos en varios pasos. A mitad de camino, el bundle está lleno de advertencias que los pasos siguientes resolverán.
2. **Mientras se tomaba una decisión.** Una persona y un agente cambiaban requisitos juntos en una conversación. Los documentos estaban deliberadamente desajustados respecto del código hasta que la decisión se asentara.
3. **Por el mismo tipo de advertencia, muchas veces.** Había varias incidencias abiertas por un solo tipo de advertencia, que describían un único estado subyacente.

En los tres casos, la advertencia era correcta. La incidencia no era útil. Una advertencia describe el estado de los archivos; una incidencia pide a una persona que actúe. No son lo mismo en todo momento.

## Qué hicimos

**Un indicador que dice «trabajo en curso».** Un proyecto puede activar un indicador de suspensión en su configuración. Mientras está activo, no se registra ninguna incidencia de advertencias. La persona que construye el bundle lo quita cuando terminan los enlaces.

```yaml
# acme-trace.yaml (project configuration)
hold_warning_issues: true   # remove when the bundle is linked; until then no warning issues are filed
```

**Las señales de actividad suspenden el registro, incluso sin el indicador.** El trabajo omite un proyecto en esa ejecución, y vuelve a intentarlo en la siguiente, si se cumple alguna de estas condiciones:

```text
skip_this_run(project) if any of:
  a commit touched the bundle on the main branch in the last 30 minutes
  the working copy has uncommitted changes in the bundle
  the project has an issue in progress
```

**Una incidencia por proyecto, con todos los tipos juntos, y sin demasiada frecuencia.** Un proyecto tiene como máximo una incidencia de advertencias abierta, que abarca todos los tipos de advertencia. Solo se registra una nueva cuando no hay ninguna abierta y han pasado al menos siete días desde la última.

## Qué cuesta y cuándo no registrar nada

- **Las advertencias esperan más.** Un problema real puede quedar hasta una semana sin atender, o más mientras el proyecto siga activo. Para las advertencias que anticipan una rotura, una semana es demasiado lenta; conviene convertirlas en una comprobación que falle (véase [hacer cumplir con comprobaciones, no con prosa](../checks/enforce-with-checks-not-prose.md)).
- **El indicador puede olvidarse.** Un proyecto que se quede con el indicador activo no registra nada. Quien lo active debería encargarse de quitarlo.
- **Las reglas de actividad son suposiciones.** Los treinta minutos y los siete días fueron elecciones nuestras, no valores óptimos medidos.

Conviene plantearse no registrar incidencias por las advertencias. Si las advertencias se muestran donde la gente ya mira, en la salida de lint, en una página de trazabilidad o al final de una sesión, una incidencia añade una segunda copia que hay que cerrar a mano. Registrar incidencias solo cuando una advertencia necesita un responsable y una fecha límite. Véase [usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo](visibility-over-enforcement.md).

## Cómo lo sabemos

`experienced`: cada uno de los tres tipos de incidencia no deseada nos ocurrió, y las reglas anteriores se añadieron como respuesta. No contamos cuántas incidencias no deseadas se registraron ni cuánto tiempo costaron.
