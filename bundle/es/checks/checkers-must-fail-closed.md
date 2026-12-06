---
type: Practice
title: "Cuando un checker no puede ejecutarse, la respuesta no es «correcto»"
description: "Si un checker depende de otra herramienta, de un interruptor de configuración o de un archivo que no puede leer, cada uno de esos fallos debe detener la integración y no contar como «nada que informar». Un checker que pasa cuando está roto se ve exactamente igual que uno que no encontró nada."
tags: [checks, ci, reliability]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/checkers-must-fail-closed.md
x-okfbp-source-sha256: "84cd275a427ecfc47c8af7fc5fb9635d2c776e163301eaf0ca493d3d50882eb2"
---

# Cuando un checker no puede ejecutarse, la respuesta no es «correcto»

Una comprobación que no puede hacer su trabajo debe fallar, no pasar. Si llama a otra herramienta y esa herramienta no está, si la salida tiene una forma que no reconoce, si un ajuste desactivó la regla correspondiente o si un archivo que necesita no se puede analizar, hay que informarlo como un problema y detenerse. De lo contrario, un checker roto y un bundle limpio producen el mismo resultado verde, y nadie puede distinguirlos.

## La especificación toma la misma decisión

La especificación aplica esta regla a los contenidos desactualizados: un consumidor NO DEBE tratar como vigente un valor de `stale_after` que no pueda interpretar ([OKF v0.3 §5.5, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). «No pude saberlo» no puede significar «está bien». Un checker escrito para las reglas propias debería seguir el mismo principio.

## Qué hicimos

Nuestro checker de páginas de diseño delega parte de su trabajo. Le pregunta a nuestra herramienta de trazabilidad si el código y la configuración que describe una página han cambiado desde la última vez que se confirmó la página. Esa delegación puede fallar de varias maneras, y enumeramos cada una:

- la herramienta de trazabilidad no se ejecuta (no está instalada, se cierra inesperadamente, termina con un código inesperado),
- su salida no tiene la forma que espera el checker (una versión nueva cambió el formato),
- la configuración del proyecto desactivó la regla de desfase de la que depende el checker,
- el propio archivo de configuración de la herramienta de trazabilidad no se puede analizar.

En todos los casos, el checker no concluye que «las páginas están al día». Imprime una línea que dice que la comprobación delegada está rota, y el paso de integración se niega a hacer push. Esa única línea detiene la integración tanto si este cambio tocó algún archivo descrito como si no, porque no se puede confiar en nada más mientras esté ahí.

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

Cada caso tiene una prueba, con un nombre que describe el comportamiento: «cuando la herramienta de trazabilidad no se ejecuta, informarlo en lugar de tratar las páginas como al día», y lo mismo para una forma de salida desconocida y para una regla desactivada.

## Una versión más pequeña del mismo error

El comando `stamp` del checker recibe rutas de páginas como argumentos. Alguien escribió `stamp --help`, y el comando intentó abrir una página llamada `--help` y se cerró inesperadamente. No hubo daño, pero un argumento que el comando no entendía se había tomado como un dato.

La corrección: `-h` y `--help` imprimen el modo de uso y terminan con 0. Cualquier otro argumento que el comando no reconozca se imprime en la salida de error estándar y el comando termina con 2. Una entrada desconocida se informa, no se adivina.

## Qué cuesta y cuándo no conviene

- **Cada dependencia se convierte en una forma de bloquear el trabajo.** Si la herramienta de trazabilidad se rompe, nadie puede integrar cambios hasta que se arregle. Lo aceptamos para las páginas de diseño, porque pasar en silencio ahí significa que la configuración se aleja de su documentación sin que nadie lo vea.
- **Hay que nombrar cada modo de fallo.** «Capturar todo y fallar» es demasiado genérico: el mensaje debe decir qué parte se rompió para que alguien pueda arreglarlo rápido.

Conviene fallar de forma segura donde un «correcto» falso es caro y el checker está en un camino en el que la gente confía. Para un informe consultivo en el que nadie se apoya para bloquear, fallar de forma abierta con una advertencia visible suele ser la mejor opción, porque un flujo bloqueado por una comprobación consultiva enseña a la gente a esquivar las comprobaciones. Véase [Una prueba sin enlazar no debe frenar el trabajo de todos](dont-block-unrelated-work.md) para el otro lado.

## Cómo lo sabemos

Es una regla de diseño, razonada a partir de cómo trata la especificación los valores que no se pueden interpretar y de lo que costaría un «correcto» silencioso. Establecimos la regla cuando pasamos nuestras páginas de diseño a las huellas digitales de la herramienta de trazabilidad; antes no habíamos visto ocurrir un «correcto» silencioso. El cierre inesperado con `--help` sí ocurrió. El comportamiento queda fijado por pruebas cuyos nombres lo enuncian; véase [Nombres de prueba como especificación](test-names-as-specification.md).
