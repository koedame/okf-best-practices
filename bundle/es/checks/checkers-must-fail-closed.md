---
type: Practice
title: "Cuando un checker no puede ejecutarse, la respuesta no es «correcto»"
description: "Si un checker depende de otra herramienta, de un interruptor de configuración o de un archivo que no puede leer, cada uno de esos fallos debe detener la integración y no contar como «nada que informar». Un checker que pasa cuando está roto se ve exactamente igual que uno que no encontró nada."
tags: [checks, ci, reliability]
x-okfbp-nav-title: "Checkers que fallan en cerrado"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/checkers-must-fail-closed.md
x-okfbp-source-sha256: "ada666a165627158621fbf0c3512184b213c421d6012e9b4bc80895369818125"
---

# Cuando un checker no puede ejecutarse, la respuesta no es «correcto»

Una comprobación que no puede hacer su trabajo debe fallar, no pasar. Si llama a otra herramienta y esa herramienta no está, si la salida tiene una forma que no reconoce, si un ajuste desactivó la regla correspondiente o si un archivo que necesita no se puede analizar, hay que informarlo como un problema y detenerse. De lo contrario, un checker roto y un bundle limpio producen el mismo resultado verde, y nadie puede distinguirlos.

Esta página está medida. Rompimos cuatro checkers reales de las mismas cinco maneras. Dos de ellos dieron por bueno un archivo con bytes no válidos, y su salida fue idéntica a la de una ejecución limpia. Las cifras están en «Qué medimos».

## La especificación toma la misma decisión

La especificación aplica esta regla al contenido desactualizado: un consumidor NO DEBE tratar como vigente un valor de `stale_after` que no pueda interpretar ([OKF v0.3 §5.5, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). «No pude saberlo» no puede significar «está bien». Un checker que se escriba para reglas propias debería seguir el mismo principio.

## Qué hicimos

Nuestro checker de páginas de diseño delega parte de su trabajo. Le pregunta a nuestra herramienta de trazabilidad si el código y la configuración que describe una página han cambiado desde la última vez que alguien confirmó esa página. Esa delegación puede fallar de varias maneras, y las enumeramos todas:

- la herramienta de trazabilidad no se ejecuta (no está instalada, se cierra inesperadamente, termina con un código inesperado),
- su salida no tiene la forma que espera el checker (una versión nueva cambió el formato),
- la configuración del proyecto desactivó la regla de desfase de la que depende el checker,
- el propio archivo de configuración de la herramienta de trazabilidad no se puede analizar.

En ninguno de estos casos concluye el checker que «las páginas están al día». Imprime una línea que dice que la comprobación delegada está rota, y el paso de integración se niega a hacer push. Esa única línea detiene la integración tanto si este cambio tocó algún archivo descrito como si no, porque no se puede confiar en nada más mientras esté ahí.

```text
check_design_pages():
    try:
        result = run("trace-tool lint --json")
    except ToolMissing or NonzeroUnexpected:
        return [BROKEN("traceability check did not run")]
    if not matches_expected_shape(result):
        return [BROKEN("traceability output has an unknown shape")]
    if config.disables("drift"):
        return [BROKEN("the drift rule is switched off; cannot tell if pages are current")]
    return problems_from(result)

land():
    problems = check_design_pages()
    if any(p.kind == BROKEN for p in problems):
        stop(exit=1)                       # regardless of which files changed
    if any(p.file in touched_files for p in problems):
        stop(exit=1)
```

Tres de estos casos tienen una prueba, con un nombre que describe el comportamiento: «cuando la herramienta de trazabilidad no se ejecuta, informarlo en lugar de tratar las páginas como al día», y lo mismo para una forma de salida desconocida y para una regla desactivada.

## Una versión más pequeña del mismo error

El comando `stamp` del checker recibe rutas de páginas como argumentos. Alguien escribió `stamp --help`, y el comando intentó abrir una página llamada `--help` y se cerró inesperadamente. No hubo daño, pero un argumento que el comando no entendía se había tomado como un dato.

La corrección: `-h` y `--help` imprimen el modo de uso y terminan con 0. Un comando desconocido, o un número equivocado de argumentos, imprime el modo de uso en la salida de error estándar y termina con 2. La idea era informar de una entrada desconocida, no adivinar qué quería decir.

La corrección es más limitada de lo que parece. Cuando la probamos más tarde, `stamp --some-unknown-flag` se seguía leyendo como un nombre de página. No dio un falso «correcto»: el comando dijo que no existía esa página y terminó con 1. Pero la opción volvió a tomarse como un dato, justo el error que la corrección pretendía eliminar.

## Lo que esta página no cubre

Fallar de forma segura cubre el caso de un checker que no puede hacer su trabajo. No cubre el de un checker que se ejecuta, encuentra un error y lo informa, mientras nadie lee el informe. En unos 20 bundles de proyecto junto a nuestro bundle principal, el checker se ejecutó e imprimió errores, y aun así un error siguió ahí más de tres días en un bundle y unos siete días y medio en otro, porque ninguna prueba, incidencia ni barrera de actualización miraba los errores de esos bundles. Es un fallo distinto, con un remedio distinto: véase [Alguien tiene que leer el resultado](someone-must-read-the-result.md).

## Qué cuesta y cuándo no conviene hacerlo

- **Cada dependencia se convierte en una forma de bloquear el trabajo.** Si la herramienta de trazabilidad se rompe, nadie puede integrar cambios hasta que se arregle. Lo aceptamos para las páginas de diseño, porque, si ahí la comprobación pasara en silencio, la configuración se alejaría de su documentación sin que nadie lo viera.
- **Hay que nombrar cada modo de fallo.** «Capturar todo y fallar» es demasiado genérico: el mensaje debe decir qué parte se rompió para que alguien pueda arreglarlo rápido.

Conviene fallar de forma segura donde un «correcto» falso es caro y el checker está en un camino en el que la gente confía. Para un informe orientativo que nadie usa como barrera, fallar de forma abierta con una advertencia visible suele compensar más, porque un flujo bloqueado por una comprobación orientativa enseña a la gente a esquivar las comprobaciones. Para la otra cara, véase [Una prueba sin enlazar no debe frenar el trabajo de todos](dont-block-unrelated-work.md).

## Qué medimos

Tomamos cuatro checkers que se ejecutan sobre bundles OKF: el validador oficial publicado con la especificación, el checker que esta guía ejecuta sobre sus propias páginas, el lint de nuestra herramienta de trazabilidad y nuestro checker de páginas de diseño. Cada uno se ejecutó sobre una copia de un bundle real. Rompimos la copia de una manera cada vez y ejecutamos cada checker tres veces por cada rotura.

| Rotura | «Correctos» silenciosos |
|---|---|
| La ruta del bundle es errónea | 0 de 4 checkers |
| Una página no se puede leer (sin permiso de lectura) | 0 de 4 |
| Una página termina con bytes que no son UTF-8 válido | 2 de 4 |
| Una página tiene un frontmatter que no es YAML válido | 0 de 4 |
| Una página es un enlace a un archivo que no existe | 0 de 4 |

Un «correcto» silencioso significa un código de salida 0 y una salida que no nombraba la página rota o que coincidía con la de la ejecución limpia. De 60 ejecuciones con rotura, 6 pasaron en silencio, y las 6 imprimieron exactamente lo mismo que la ejecución limpia. Los dos que pasaron fueron el checker que esta guía ejecuta sobre sus propias páginas y nuestro checker de páginas de diseño. La especificación dice que cada concepto es un archivo Markdown en UTF-8, así que la página no era válida, y los dos dijeron «no hay problemas».

Las otras 18 combinaciones de checker y rotura fallaron en las tres ejecuciones, pero no siempre por diseño: el validador oficial se detuvo ante el UTF-8 no válido con una excepción no controlada. También dimos a cada checker un directorio vacío. Tres fallaron; el validador oficial terminó con 0 y dijo «0 files checked» y «conformant», algo que una persona que lea la salida puede notar, pero un código de salida por sí solo no.

## Cómo lo sabemos

La regla en sí se razonó a partir de cómo trata la especificación los valores que no se pueden interpretar y de lo que costaría un «correcto» silencioso. Lo medido es el fallo contra el que protege: checkers reales, incluidos los nuestros, que dan por buena una entrada que no pudieron leer, con una salida idéntica a la de una ejecución limpia. Establecimos la regla cuando pasamos nuestras páginas de diseño a las huellas digitales de la herramienta de trazabilidad; antes no habíamos visto ocurrir un «correcto» silencioso. El cierre inesperado con `--help` sí ocurrió. El comportamiento queda fijado por pruebas cuyos nombres lo enuncian; véase [Nombres de prueba como especificación](test-names-as-specification.md).

Lo que sí medimos es si nuestro checker falla de verdad de forma segura. En una copia desechable del repositorio rompimos la delegación de una manera cada vez y ejecutamos la comprobación tres veces por cada una: la herramienta de trazabilidad no puede arrancar, se cierra inesperadamente, imprime algo que no es JSON, imprime JSON con una forma desconocida, a un hallazgo le faltan campos, la regla de desfase está desactivada y su archivo de configuración no se puede analizar. En las 21 ejecuciones, la comprobación imprimió la línea de «la comprobación delegada está rota» y terminó con un código distinto de cero; ninguna pasó. Cuando se borró por completo el archivo de configuración de la herramienta de trazabilidad, la comprobación no dijo «rota», pero falló igualmente: sin ese archivo, la comprobación ya no podía ver qué página describe cada archivo de configuración, así que informó de 9 archivos de configuración como no descritos por ninguna página. No hemos medido que un «correcto» silencioso cueste más que una integración bloqueada; ese equilibrio sigue siendo razonado. Tampoco hemos contado con qué frecuencia llegan bytes no válidos a un bundle real.

Dos datos de otros bundles marcan los límites de esta página. En seis bundles pequeños reprodujimos cada commit que cambió el cuerpo de un documento y encontramos errores que el checker había informado correctamente durante días sin que nadie los leyera; fallar de forma segura no habría servido, porque el checker no estaba roto. En el bundle de proyecto más grande, el script que lee los resultados de las pruebas en los registros de CI anota cualquier línea que no puede leer como «no ejecutada», no como «superada». Cuando la CI cambió su formato de salida, esa decisión evitó un «correcto» falso, pero nada informó de la caída repentina de las pruebas superadas durante cuatro días ([Un cambio de formato convirtió las pruebas superadas en «no ejecutadas»](format-change-turned-passes-into-not-run.md)).
