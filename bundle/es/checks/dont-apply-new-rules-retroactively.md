---
type: Practice
title: "Una sección obligatoria nueva habría hecho fallar todos los registros anteriores, unos 210; limitada a los nuevos, 3 de los 8 primeros quedaron sin comprobar"
description: "Cuando exigimos una sección «lo que no verificamos» en los registros de decisión, ninguno de los unos 210 registros existentes la tenía. Solo comprobamos los registros que tienen la sección; en la primera semana, 3 de 8 registros nuevos la omitieron. Que una regla retroactiva acabe desactivada es un razonamiento."
tags: [checks, rules, migration]
x-okfbp-nav-title: "Reglas nuevas solo a páginas nuevas"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-apply-new-rules-retroactively.md
x-okfbp-source-sha256: "41cc0630d3c53e290b6da031e94a1c2d9f70c9bd82d0e74686d440dfd48478bf"
---

# Una sección obligatoria nueva habría hecho fallar todos los registros anteriores, unos 210; limitada a los nuevos, 3 de los 8 primeros quedaron sin comprobar

Al añadir una regla al checker, conviene acotarla para que valga de ahora en adelante. Las páginas escritas antes de que existiera la regla no deberían empezar a fallar por su causa. Si no, la primera ejecución de la regla nueva pone todo el bundle en rojo, y hay que reescribir la historia de una sola vez o desactivar la regla.

## La situación

Añadimos una sección a la plantilla de los registros de decisión: «Lo que no verificamos». Cada cuestión en la que se apoya la decisión tiene su propio elemento, y cada elemento debe contener una de estas dos parejas:

- *cómo lo comprobamos* y *qué encontramos*, o
- *por qué seguimos adelante sin comprobarlo* y *qué nos haría volver a mirarlo*.

El checker lo hace cumplir. Falla ante un elemento que no tiene ninguna de las dos parejas, ante un elemento con solo la mitad de una pareja, y ante un elemento que aún contiene el texto de relleno entre corchetes angulares de la plantilla, copiado sin completar.

En ese momento teníamos muchos registros de decisión escritos antes de que existiera la sección. Ninguno la tenía.

## Qué hicimos

La regla se aplica solo donde existe la sección:

```text
check_unverified_section(record):
    if record.path is the template:
        return []                                  # the template is the example, not a record
    section = find_heading(record, "What we did not verify")
    if section is None:
        return []                                  # written before the rule; not checked
    problems = []
    for item in items(section):
        if has_placeholder(item):
            problems.append("placeholder text left from the template")
        elif not (has_pair(item, "checked", "found") or has_pair(item, "not checked because", "revisit when")):
            problems.append("needs either how-checked + result, or why-not + revisit-when")
    return problems
```

Los registros nuevos se crean a partir de la plantilla, así que llevan la sección y se comprueban. Los registros antiguos no se tocan. La propia plantilla se excluye, porque está llena de texto de relleno a propósito.

```text
$ check-bundle decisions/
decisions/move-backups-offsite.md: "What we did not verify", item 2:
  needs either how-checked + result, or why-not + revisit-when
decisions/adopt-queue.md: "What we did not verify", item 1:
  placeholder text left from the template
2 problems
```

## Por qué no aplicarla a todo

- **Los registros antiguos no estaban mal cuando se escribieron.** Seguían la plantilla de su época. Hacerlos fallar ahora presenta un cambio de nuestras reglas como un defecto de su contenido.
- **Rellenar lo que falta no es una edición rápida.** Escribir «lo que no verificamos» para una decisión antigua significa reconstruir lo que sabían entonces sus autores. Hecho en bloque, produce conjeturas que parecen registros.
- **Una regla que falla en todas partes suele acabar desactivada.** Si la primera ejecución informa de cientos de problemas, la salida más fácil es debilitar la regla. Si se acota, puede seguir siendo estricta donde importa.

Si un registro antiguo se edita por otro motivo, su autor puede añadir la sección, y a partir de entonces se comprueba.

## Qué cuesta y cuándo no conviene hacerlo

- **El bundle queda desigual.** Los registros antiguos y los nuevos tienen formas distintas, y quien lee, sea una persona o una herramienta, tiene que manejar ambas. Por la presencia de la sección se puede saber con qué tipo de registro se está tratando.
- **La acotación por presencia se puede esquivar.** Un registro nuevo escrito sin la plantilla y sin la sección no se comprueba. Nos ocurrió: de los 8 registros de decisión escritos en la primera semana después de la regla, 3 no tenían la sección y nunca se comprobaron. Si eso importa, conviene añadir una segunda regla que exija la sección en los registros posteriores a la regla, usando una fecha o una clave de versión.

Conviene aplicar una regla con efecto retroactivo cuando las páginas antiguas son realmente dañinas sin ella: un `type` ausente que hace invisibles las páginas para los consumidores ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)), un enlace roto, un secreto. Son defectos, no cuestiones de estilo.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título, a partir del historial de commits. Cuando entró la regla había unos 210 registros de decisión y ninguno tenía la sección, así que una regla retroactiva los habría hecho fallar todos en su primera ejecución. Una semana después había unos 220 registros. De ellos, 6 tenían la sección (5 de los 8 nuevos y 1 registro anterior), y todos pasaron la comprobación. Los otros 3 de los 8 registros escritos después de la regla no tenían la sección, así que nunca se comprobaron.

También contamos, en unos 25 bundles de proyecto que usan la misma herramienta de trazabilidad, cada cambio que desactivó un hallazgo o lo rebajó a informativo. Hubo 8 en unas tres semanas. En 3 de ellos, el motivo era una comprobación nueva que hacía fallar contenido escrito antes que ella. Dos de esos tres eran la misma comprobación nueva, desactivada por dos bundles con un día de diferencia. Ese recuento es demasiado pequeño para descartar el azar. Un recuento mayor reproduciría cada actualización de la herramienta en todos los bundles y registraría qué pasó con cada hallazgo nuevo sobre contenido antiguo: si se desactivó, se corrigió o se dejó.

El resto es un razonamiento. No probamos la versión retroactiva, así que la afirmación central, que una regla que hace fallar todas las páginas antiguas se convierte en un proyecto de limpieza o acaba desactivada, procede de lo que habría exigido una regla así. La sección en sí, y por qué merece la pena, se explican en [Escribir lo que no se verificó](../people/write-down-what-you-did-not-verify.md). El mismo enfoque ante el contenido antiguo durante la adopción está en [Los bundles mixtos son válidos](../adopt/mixed-bundles-are-valid.md).
