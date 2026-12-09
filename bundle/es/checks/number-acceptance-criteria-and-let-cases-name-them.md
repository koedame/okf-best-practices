---
type: Practice
title: Numerar los criterios de aceptación y dejar que cada caso de prueba nombre los que comprueba
description: Un recuento como «5 criterios y 3 diseños de pruebas» no puede decir qué criterio no comprueba nadie. Con criterios numerados y casos que citan los números, un checker encuentra los criterios sin comprobar, los números desconocidos y cualquier caso que nombre más de 3.
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "Numerar los criterios de aceptación"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/number-acceptance-criteria-and-let-cases-name-them.md
x-okfbp-source-sha256: "ea999e5609fbb95fc1a2c7324372d47e3038a68ce8428460498a7f2f3ae846f6"
---

# Numerar los criterios de aceptación y dejar que cada caso de prueba nombre los que comprueba

«Un requisito con 5 criterios y 3 diseños de pruebas» suena a cubierto, y no dice nada sobre qué criterio no comprueba ninguna prueba. Conviene dar a cada criterio un número y dejar que cada caso de prueba diga qué números comprueba. Así, unas pocas líneas de código pueden listar los criterios que nadie comprueba.

Lo incorporamos a nuestra herramienta de trazabilidad y elegimos los límites nosotros mismos. Nuestros bundles todavía no numeran sus criterios, así que esta página describe una decisión, no un resultado.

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
- **No hace que los casos tengan el mismo tamaño.** Cuando un agente escribe el diseño de pruebas, un diseño puede dar un caso a cada criterio y otro puede meterlos todos en un solo caso. La comprobación encuentra el caso abarrotado y el criterio que falta, pero no puede hacer que los casos tengan el mismo tamaño.
- **Los números deben mantenerse estables.** Si se renumera un criterio, aparece como un criterio sin comprobar más uno desconocido. Conviene añadir los criterios nuevos al final y no reutilizar un número.
- **El límite de 3 es un valor predeterminado que elegimos.** No sabemos si es el tamaño adecuado para los casos de cada equipo.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. El argumento es que un recuento de criterios y un recuento de diseños de pruebas no pueden decir qué criterio está sin comprobar. La numeración y los hallazgos se escribieron a partir de eso. Ni nuestros bundles ni los requisitos de la propia herramienta contienen criterios numerados, y no tenemos constancia de que se haya emitido ningún hallazgo, así que no podemos decir cuántos huecos encuentra ni cómo reacciona la gente.
