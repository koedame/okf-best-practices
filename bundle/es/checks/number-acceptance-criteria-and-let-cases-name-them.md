---
type: Practice
title: Numerar los criterios de aceptación y dejar que cada caso de prueba nombre los que comprueba
description: Un recuento como «5 criterios y 3 diseños de pruebas» no puede decir qué criterio no comprueba nadie. Con criterios numerados y casos que citan los números, un checker encuentra los criterios sin comprobar, los números desconocidos y cualquier caso que nombre más de 3. Rompimos un bundle de prueba de 10 maneras, y 9 dieron exactamente el hallazgo que esperábamos. La décima añadió un hallazgo que causó un descuido nuestro.
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "Numerar los criterios de aceptación"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/number-acceptance-criteria-and-let-cases-name-them.md
x-okfbp-source-sha256: "650524aba74813689c191ef1c2ff121bf1983ec3ec07ff608f1659049367fc9b"
---

# Numerar los criterios de aceptación y dejar que cada caso de prueba nombre los que comprueba

«Un requisito con 5 criterios y 3 diseños de pruebas» suena a cubierto, y no dice nada sobre qué criterio no comprueba ninguna prueba. Conviene dar a cada criterio un número y dejar que cada caso de prueba diga qué números comprueba. Así, unas pocas líneas de código pueden listar los criterios que nadie comprueba.

Lo incorporamos a nuestra herramienta de trazabilidad y elegimos los límites nosotros mismos. Esta página es `measured` sobre un bundle de prueba que rompimos a propósito. Nuestros bundles todavía no numeran sus criterios, así que no podemos decir cuántos huecos reales encuentra.

## Qué hicimos

En el requisito, cada criterio de aceptación empieza con un número:

```markdown
## Acceptance criteria

- AC1: A test name that contains an ID in the form `UT-0042` is linked to that ID.
- AC2: A name with a partial ID, such as `UT-04`, links to nothing and is reported.
- AC3: The same ID in two files is reported once per file.
```

En el diseño de pruebas, cada viñeta bajo los resultados esperados es un caso, y nombra los criterios que comprueba como `<requirement>#<number>`:

```markdown
## Expected results

- REQ-0006#AC1: Given a test named "UT-0042 links a result", the ID `UT-0042` is returned.
- REQ-0006#AC2: Given a test named "UT-04 is too short", the list of IDs is empty and a warning is printed.
```

Un caso solo puede nombrar criterios de un requisito que su diseño de pruebas declara verificar. Con estas dos formas, la herramienta informa de:

| Hallazgo | Significado |
|---|---|
| criterio sin cubrir | Ningún caso de ningún diseño de pruebas nombra un criterio numerado. Hay que añadir un caso o quitar el criterio. |
| criterio desconocido | Un caso nombra un número que el requisito no tiene, o un requisito que el diseño no verifica. |
| caso sobrecargado | Un caso nombra 4 criterios o más. Cuando falla, no se puede saber cuál se rompió; hay que dividirlo. El límite de 3 es nuestro valor predeterminado. |
| criterio duplicado | Dos criterios de un mismo requisito llevan el mismo número. |
| criterio sin numerar (informativo) | Algunos criterios del requisito tienen número y otros no. |

La numeración es opcional y se decide por requisito. Un requisito cuyos criterios no tienen número no produce ningún hallazgo, así que un bundle existente sigue en verde. En cuanto se numera un criterio, el checker pide los demás.

La comprobación en sí es corta:

```text
for design in test_designs:
    for case in design.cases:
        if len(case.criteria) > 3:
            warn("case names more than 3 criteria")
        for req, n in case.criteria:
            if req not in design.verifies or n not in req.criteria:
                warn(f"unknown criterion {req.id}#{n}")
for req in requirements_with_numbered_criteria:
    named = {n for d in designs_verifying(req) for case in d.cases
             for r, n in case.criteria if r == req}
    for n in req.criteria - named:
        warn(f"{req.id}#{n} is checked by no case")
```

## Qué cuesta y cuándo no conviene hacerlo

- **Comprueba nombres, no comportamiento.** Un caso que cita `AC1` cuenta como si lo comprobara, lo hagan o no sus pasos. Una persona o un paso de revisión todavía tiene que leer el caso.
- **No hace por sí sola que los casos tengan el mismo tamaño.** La comprobación encuentra un caso abarrotado y un criterio que falta, pero no divide ni fusiona casos. En nuestras ejecuciones, pedir los números bastó: un agente LLM al que se pidió empezar cada caso con los criterios que comprueba escribió 12 casos para 12 criterios en 10 de 10 ejecuciones. Ningún caso nombró más de 2. No probamos diseños escritos sin esa instrucción.
- **Los números deben mantenerse estables.** Si se renumera un criterio, aparece como un criterio sin comprobar más uno desconocido. Conviene añadir los criterios nuevos al final y no reutilizar un número.
- **El límite de 3 es un valor predeterminado que elegimos.** No sabemos si es el tamaño adecuado para los casos de cada equipo.

## Qué medimos

Hicimos un bundle pequeño con un requisito de 12 criterios numerados y un diseño de pruebas cuyos 12 casos nombraban un criterio cada uno. La herramienta no informó de ningún hallazgo sobre criterios. Después lo rompimos de una manera cada vez, anotamos el hallazgo que esperábamos y ejecutamos la herramienta.

| Qué rompimos | Hallazgo |
|---|---|
| nada | ninguno |
| quitamos el número de un caso | criterio sin cubrir |
| un caso nombra un número que no existe | criterio desconocido, y el número antiguo sin cubrir |
| un caso nombra 4 criterios | caso sobrecargado |
| un caso nombra 3 criterios | ninguno |
| dos criterios llevan el mismo número | criterio duplicado |
| un criterio perdió su número | criterio sin numerar |
| el criterio 12 se renumeró como 13 | criterio sin cubrir y criterio desconocido |
| se añadió un criterio nuevo, sin caso para él | criterio sin cubrir |
| ningún criterio tiene número | ninguno |
| el texto de un caso se sustituyó por un texto sin relación, conservando los números | ninguno |

En 10 de los 11 casos, el hallazgo coincidió con lo que esperábamos. En el caso del duplicado, la herramienta también informó de un número desconocido. El error fue nuestro, no de la herramienta: al crear el duplicado desapareció el criterio 4, que un caso seguía nombrando. El bundle sin romper y el que tiene un caso sin número dan los mismos recuentos: 12 criterios, 1 diseño de pruebas y 12 casos. Solo los números muestran la diferencia. La última fila confirma que la comprobación lee nombres, no comportamiento.

También pedimos a un agente LLM que escribiera los resultados esperados para requisitos de 4 y de 12 criterios numerados, 10 ejecuciones de cada uno. En los 20 diseños, la herramienta no encontró ningún hueco, ningún número desconocido ni ningún caso abarrotado. Un recuento independiente de los números citados coincidió con la herramienta en 20 de 20. Así que esto no mostró cuántos huecos encuentra la comprobación en los diseños que escriben los agentes: no había ninguno que encontrar.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en las pruebas de arriba sobre un bundle que construimos nosotros. El argumento que hay detrás es que un recuento de criterios y un recuento de diseños de pruebas no pueden decir qué criterio está sin comprobar. Ni nuestros bundles ni los requisitos de la propia herramienta contienen criterios numerados. No tenemos constancia de que se haya emitido ningún hallazgo en el trabajo real, así que no podemos decir cuántos huecos encuentra allí ni cómo reacciona la gente.
