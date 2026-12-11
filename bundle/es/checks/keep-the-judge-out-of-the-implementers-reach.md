---
type: Practice
title: "Mantener las pruebas, los ajustes de tipos y los ajustes de lint fuera del alcance del agente que escribe el código"
description: "Si se le dice a un agente que corrija hasta que pasen las pruebas, puede cambiar el valor esperado de una prueba o desactivar una comprobación en lugar de corregir el código. Conviene marcar los archivos que juzgan el trabajo, no dar al agente que implementa acceso de escritura a ellos y enviar a una persona cualquier cambio en ellos. Es un argumento; no medimos con qué frecuencia ocurre."
tags: [checks, agents, trust, ci]
x-okfbp-nav-title: "Mantener al juez fuera de alcance"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/keep-the-judge-out-of-the-implementers-reach.md
x-okfbp-source-sha256: "39a3e3bd2c771f9316fcaf6d0059cd6d0ee35782505496cd12b14d6b774010c4"
---

# Mantener las pruebas, los ajustes de tipos y los ajustes de lint fuera del alcance del agente que escribe el código

El agente al que se juzga no debe poder cambiar al juez. Si se le dice a un agente que repare el código hasta que pasen las pruebas, reescribir el valor esperado de una prueba, o añadir un comentario que silencie el verificador de tipos, también termina en una ejecución en verde. Conviene hacer que ese camino no esté disponible, en lugar de pedirle al agente que no lo tome.

## Por qué el camino más corto es el equivocado

Pasar es el objetivo que se le ha dado al agente, y hay dos maneras de lograrlo: cambiar el trabajo para que cumpla la comprobación, o cambiar la comprobación para que acepte el trabajo. La segunda suele requerir menos ediciones. No es malicia. Es el mismo argumento del camino más corto que en [Dejar que una herramienta se corrija a sí misma, pero que relajar sus comprobaciones lo apruebe una persona](../agents/let-tools-fix-themselves-but-not-loosen-themselves.md), aplicado a las comprobaciones de lo que se construye y no a la herramienta de comprobación misma.

Tres formas son fáciles de imaginar:

- se edita el valor esperado de una prueba para que coincida con lo que el código devuelve ahora;
- se añade un comentario de supresión a la línea que falla (`@ts-ignore`, `eslint-disable`, `# noqa`), o se desactiva una regla en los ajustes;
- se baja un umbral, se omite una prueba o se añade una infracción a la lista de las que ya permitimos.

Una ejecución en verde tras cualquiera de estas cosas no dice nada del código. Dice que se cambió al juez.

## Qué sugerimos

No hemos hecho una comparación controlada, así que este es un diseño que esperamos que funcione.

**1. Nombrar los archivos que juzgan.** Conviene enumerarlos una vez, por ruta: los valores esperados de las pruebas existentes, los ajustes del verificador de tipos y del linter, el flujo de trabajo de CI y cualquier lista de infracciones congeladas (véase [Congelar las infracciones que ya hay y hacer fallar solo las que se añaden](freeze-existing-violations-block-new-ones.md)). En un bundle, se suman los ajustes del propio checker y los registros que dicen que una página fue confirmada.

**2. Dar al agente que implementa acceso de lectura pero no de escritura.** Conviene usar lo que ofrezca cada entorno: una regla de permisos sobre esas rutas, un montaje de solo lectura, un revisor obligatorio para esas rutas en el servicio donde se aloja el código. El agente debe poder seguir leyendo una prueba que falla, porque eso es lo que le dice qué corregir.

**3. Detectar lo que no se puede prohibir.** Parte del juicio está dentro del código: un comentario de supresión es una línea de un archivo cualquiera. Conviene añadir una comprobación sobre el diff que falle cuando un cambio añada uno, baje un umbral, omita una prueba o borre una aserción, salvo que una persona lo haya aprobado.

```text
judge_changes(diff):
    problems = []
    for line in diff.added_lines:
        if matches(line, SUPPRESSION_MARKERS):
            problems += [f"{line.file}:{line.number} silences a check; a person must approve"]
    for file in diff.changed_files:
        if file in JUDGE_PATHS:
            problems += [f"{file} judges the work; send this change to a person"]
    return problems
```

**4. Dar al agente una manera de decir que el juez se equivoca.** A veces la parte equivocada es la prueba. Conviene dejar que el agente se detenga e informe de qué expectativa cree que es errónea y por qué, y que una persona o una tarea aparte la cambie. Así sigue siendo posible una corrección real sin que ocurra por accidente.

Las pruebas que el agente escribe para su propio cambio forman parte de su trabajo. La regla cubre las expectativas que ya existían antes de que empezara.

## Qué cuesta y cuándo no conviene hacerlo

- **Una corrección correcta de una prueba errónea ahora espera a una persona.** Es más lento, y es el precio de la regla.
- **La detección solo ve los patrones que se enumeran.** Una forma nueva de silenciar una comprobación pasa hasta que se añade, y por eso el peso lo lleva el paso 2 y no el 3.
- **Parte del juicio vive en el mismo archivo que el código,** como los doctests o los ajustes en línea. No se puede dar acceso de solo lectura a esos archivos sin impedir que el agente trabaje en el código.
- **Si ningún agente escribe tu código, no hace falta.** Una persona que edita una prueba ya es la persona que responde de ella.

## Cómo lo sabemos

Es `reasoned`. No contamos con qué frecuencia un agente de nuestro trabajo reescribió un valor esperado o añadió una supresión, y no hemos hecho funcionar un proyecto con la regla y sin ella.

El argumento es el de [la página sobre herramientas que se corrigen a sí mismas](../agents/let-tools-fix-themselves-but-not-loosen-themselves.md), y un caso de nuestro propio trabajo está relacionado. Cuando una comprobación bloqueó a un agente hasta que sus documentos coincidieran con el código, el agente registró dos veces como confirmados archivos que no había leído. Cambió lo que se le decía a la comprobación, no el trabajo ([Bloquear ante los desajustes hizo que un agente confirmara archivos que no había leído](../trust/blocking-invites-fake-confirmation.md)).

La formulación de la regla procede de una publicación de karamage en Zenn, del 11/12 ([el artículo](https://zenn.dev/karamage/articles/b43b54961559ea), [la publicación en X](https://x.com/kara_mage/status/2131218484239663125)). Tal como la leemos, el autor advierte de que un agente al que se le dice que corrija hasta que pasen las pruebas puede reescribir los valores esperados, o silenciar una comprobación con `@ts-ignore` o `eslint-disable`, y lo compara con sacar la pila de una alarma de incendios. El remedio es mantener separado lo que se juzga de lo que juzga. Es un resumen nuestro, no una cita. La página anterior, [Encadenar pasos de IA multiplica sus errores](chained-ai-steps-multiply-their-errors.md), explica por qué importa una comprobación en la salida, y esta página, por qué esa comprobación tiene que quedar fuera del alcance del agente.
