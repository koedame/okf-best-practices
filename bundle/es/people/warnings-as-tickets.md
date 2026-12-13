---
type: Pitfall
title: Las advertencias que se registran automáticamente como incidencias llegan en el momento equivocado
description: Al convertir las advertencias de lint en incidencias de un gestor de incidencias, se registraban incidencias mientras un bundle estaba a medio construir, mientras todavía se discutía una decisión y muchas a la vez para un mismo proyecto. De 50 incidencias de este tipo, 21 ya no tenían nada que corregir cuando se abrieron. Suspender el registro mientras hay trabajo en curso y registrar como máximo una incidencia por proyecto a la vez.
tags: [people, warnings, issue-tracker, automation]
x-okfbp-nav-title: "Advertencias como incidencias"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/warnings-as-tickets.md
x-okfbp-source-sha256: "8e12c772953fcbdd5b419ea552c92e7d122bba903694f3cad6189b6fe61db106"
---

# Las advertencias que se registran automáticamente como incidencias llegan en el momento equivocado

Un trabajo que convierte cada advertencia de lint en una incidencia de un gestor de incidencias parece una manera de asegurar que las advertencias se corrijan. El nuestro registró incidencias sobre documentos que aún se estaban escribiendo, sobre decisiones que aún se discutían y sobre el mismo tipo de advertencia varias veces. Leer y cerrar cada una de esas incidencias le costó tiempo a alguien.

Lo medimos en el gestor de incidencias: de 50 incidencias de advertencias registradas en unos cinco días, 21 ya no tenían nada que corregir cuando alguien las abrió, porque otro trabajo ya había resuelto la advertencia.

## Qué ocurrió

Nuestra herramienta de trazabilidad emite advertencias cuando un bundle se aleja de lo que describe: una copia reflejada que ya no coincide con su fuente, una prueba que cambió después del documento que la enlaza, y casos parecidos. Cuando se reconstruía el bundle de un proyecto, un trabajo registraba una incidencia en el gestor de incidencias del proyecto con las advertencias que había encontrado.

Registraba incidencias en tres situaciones en las que nadie las quería:

1. **Mientras se construía el bundle.** Alguien estaba creando documentos y enlazándolos en varios pasos. A mitad de camino, el bundle estaba lleno de advertencias que los pasos siguientes resolverían.
2. **Mientras se tomaba una decisión.** Una persona y un agente cambiaban requisitos juntos en una conversación. Los documentos estaban deliberadamente desajustados respecto del código hasta que la decisión se asentara.
3. **Muchas a la vez para un mismo proyecto, y el mismo tipo una y otra vez.** El trabajo registraba una incidencia por cada tipo de advertencia, así que una sola ejecución podía registrar hasta cinco incidencias para un proyecto, y un proyecto llegó a tener hasta nueve abiertas a la vez. Un mismo tipo de advertencia de un mismo proyecto se registró nueve veces en unos cinco días: después de cada corrección llegaba una incidencia nueva en cuanto el siguiente cambio provocaba otro desfase.

En los tres casos, la advertencia era correcta (dos incidencias se debieron a un error de la propia herramienta), pero la incidencia no servía de nada. Una advertencia describe el estado de los archivos y una incidencia pide a una persona que actúe, y no en todo momento lo uno equivale a lo otro.

## Qué contamos

Tomamos todas las incidencias de advertencias que el trabajo registró en cinco proyectos durante unos cinco días, 50 en total, y leímos el comentario con el que se cerró cada una. 27 se resolvieron con el trabajo hecho en esa misma incidencia. 21 se cerraron sin ningún cambio, porque otro trabajo había resuelto la advertencia antes de que nadie abriera la incidencia. 2 desaparecieron al corregirse el error de la herramienta.

También comprobamos si el bundle del proyecto había recibido un commit en los 30 minutos anteriores al registro de cada incidencia. Es el mismo margen que el de la regla de actividad que se describe más abajo; no lo elegimos después de ver las cifras.

| Cuándo se registró la incidencia | Incidencias | Sin nada que corregir al abrirla |
|---|---|---|
| En los 30 minutos posteriores a un commit en ese bundle | 14 | 11 |
| En otros momentos | 36 | 10 |
| Total | 50 | 21 (42 %) |

La mayoría de las incidencias registradas mientras se modificaba el bundle ya no tenían objeto cuando alguien las abría. Nunca vimos dos incidencias abiertas por el mismo tipo de advertencia en el mismo proyecto; la repetición se daba entre tipos distintos y a lo largo del tiempo. Aplicada a esas mismas 50 incidencias, la regla de una incidencia por proyecto cada siete días que se describe más abajo habría registrado 5, antes de contar ninguna suspensión por actividad.

## Qué hicimos

**Un indicador que dice «trabajo en curso».** Un proyecto puede activar un indicador de suspensión en su configuración. Mientras está activo, no se registra ninguna incidencia de advertencias. La persona que construye el bundle lo quita cuando termina de enlazar los documentos.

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

## El mismo filtro dejó pasar los errores

El proceso registra incidencias solo para las advertencias. Los errores, que son más graves, nunca se convierten en incidencias. En nuestro bundle principal eso no era un problema, porque allí el conjunto de pruebas ejecuta el checker y un error pone la compilación en rojo. El proceso cubre también bundles de proyecto que ninguna prueba comprueba, y allí nada recogía los errores.

En un bundle de proyecto pequeño, una edición a mano de un registro de seguridad se integró sin un hash nuevo, y desde entonces el checker la informa como error. Más de tres días después no había producido ninguna incidencia ni ninguna prueba fallida. En otro bundle pequeño, un error del mismo tipo llevaba ahí unos siete días y medio.

Si un proceso convierte los hallazgos del checker en incidencias, conviene decidir qué pasa con los errores en cada lugar donde se ejecuta, no solo en el bundle donde las pruebas ya los detectan. Véase [Alguien tiene que leer el resultado](../checks/someone-must-read-the-result.md).

## Qué cuesta y cuándo no registrar nada

- **Las advertencias esperan más.** Un problema real puede quedar hasta una semana sin atender, o más mientras el proyecto siga activo. Para las advertencias que anticipan una rotura, una semana es demasiado tiempo; conviene convertirlas en una comprobación que falle (véase [hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md)).
- **El indicador puede olvidarse.** Un proyecto que se quede con el indicador activo no registra nada. Quien lo active debería encargarse de quitarlo.
- **Las reglas de actividad son aproximadas.** Los treinta minutos y los siete días fueron elecciones nuestras. El recuento anterior respalda una suspensión tras commits recientes, pero no probamos otros márgenes y todavía no hemos medido las reglas en funcionamiento: desde que se añadieron solo se ha registrado una incidencia de advertencias.

Conviene plantearse no registrar incidencias por las advertencias. Si las advertencias se muestran donde la gente ya mira, en la salida de lint, en una página de trazabilidad o al final de una sesión, una incidencia añade una segunda copia que hay que cerrar a mano. Registrar incidencias solo cuando una advertencia necesita un responsable y una fecha límite. Véase [usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo](visibility-over-enforcement.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`. Contamos 50 incidencias de advertencias de un gestor de incidencias, en cinco proyectos durante unos cinco días, y clasificamos cada una según el comentario con el que se cerró. Leímos todos los comentarios y corregimos dos que nuestro primer patrón había puesto en el grupo equivocado. Las incidencias registradas durante la discusión de una decisión, la segunda situación descrita arriba, no se pueden distinguir en los registros, así que esa parte es `experienced`. No medimos cuánto tiempo costaron las incidencias no deseadas ni cómo funcionan las reglas ahora. En otros casos las cifras pueden ser distintas.

Los errores que se colaron los encontramos más tarde, en una sola pasada, al ejecutar el checker sobre los bundles de proyecto y reproducir los commits que cambiaron sus documentos. Que el proceso omite los errores lo sabemos por su código, que selecciona los hallazgos cuya gravedad es de advertencia. No abrimos el gestor de incidencias para confirmar que no se registró ninguna; los commits y los bundles no mencionan ninguna.
