---
type: Practice
title: "Nombrar cada prueba del checker «cuando X, Y» convierte los nombres en la especificación"
description: "Nombramos cada prueba de nuestro checker de bundles como una condición y un comportamiento esperado. Sus nombres de prueba, unos 75, se leen como el reglamento del checker, y quien revisa puede ver qué comportamiento afecta un cambio sin leer el cuerpo de las pruebas."
tags: [checks, testing, documentation]
x-okfbp-nav-title: "Nombres de prueba como especificación"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/test-names-as-specification.md
x-okfbp-source-sha256: "91119fb422c17ce45e9fed7674a22cdcab783e7f1124ca6b9b98204082e48b82"
---

# Nombrar cada prueba del checker «cuando X, Y» convierte los nombres en la especificación

Conviene nombrar cada prueba del checker con la forma «cuando *condición*, *comportamiento esperado*». Así, la lista de nombres de prueba pasa a ser la especificación del checker: qué informa, qué ignora y qué hace cuando algo sale mal. Nadie tiene que mantener un documento de reglas aparte sincronizado con el código.

## Qué ocurrió

Un checker para las reglas del propio bundle crece de regla en regla: un `type` ausente, una página inalcanzable, un sello desactualizado, una dependencia rota. Cada regla tiene casos límite, y en los casos límite es donde están las decisiones. ¿Una página excluida a propósito sigue necesitando frontmatter? ¿Una herramienta auxiliar rota debe contar como «al día»? Un documento de reglas aparte que las enumere tiende a quedarse atrás respecto al código, porque nada falla cuando eso ocurre.

Nuestro checker tiene unas 75 pruebas en dos archivos. Cada nombre enuncia una condición y un comportamiento; todos menos 3 usan literalmente la forma «cuando…, …», y esos 3 dicen en su lugar «incluso cuando» o «después de». Aplicamos esta regla de nombres a todas las pruebas del repositorio, no solo a las del checker: de unas 11 000 funciones de prueba, el 93 % usa la forma literal.

## Qué hicimos

El patrón es «cuando *una situación*, *qué hace el checker*», escrito como una oración completa en el nombre de la prueba. Algunos de los nuestros:

```text
when a new page has no frontmatter, report it with the lines to add
when a page has frontmatter but no type, report "no type", not "no frontmatter"
when a page is excluded from being a concept, do not report missing frontmatter
when an excluded page no longer exists, report that its exclusion line should be removed
when the type is not in the vocabulary, report it with the vocabulary
when a page is not reachable from an index, report the line to add to the nearest index
when superseded_by is written from the repository root, report the page-relative path to use
when the traceability tool does not run, report it instead of treating pages as caught up
when the traceability tool's output has an unknown shape, report it instead of treating pages as caught up
when a page is stamped and its source has not changed, report so and leave the value unchanged
when there are no problems, exit 0 and print one line
```

En el código se ve como cualquier otro archivo de pruebas:

```python
# tests/test_check_bundle.py  (illustrative)

def test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add(tmp_bundle):
    tmp_bundle.write("how-to/rotate-keys.md", "# Rotate keys\n")
    out = run_checker(tmp_bundle)
    assert "how-to/rotate-keys.md: no frontmatter" in out.stdout
    assert "type:" in out.stdout and "description:" in out.stdout
    assert out.returncode == 1

def test_when_superseded_by_is_written_from_the_repository_root_report_the_relative_path(tmp_bundle):
    ...
```

Al ejecutar el conjunto de pruebas con salida detallada, se imprime la especificación:

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

Lo que esto nos da en la práctica:

- **Revisión por nombres.** Un cambio en el checker muestra qué nombres de prueba se añadieron o cambiaron. Quien revisa los lee primero y sabe qué comportamiento cambió.
- **Decisiones registradas donde se hacen cumplir.** «Una herramienta auxiliar rota no cuenta como un resultado correcto» es un nombre de prueba. No puede desviarse del código: si el comportamiento cambia, falla la prueba que lleva ese nombre.
- **Un punto de partida.** Una persona nueva, o un agente al que se le pide cambiar una regla, puede leer los nombres en un minuto y encontrar la prueba más cercana al comportamiento que va a cambiar.

## Qué cuesta y cuándo no conviene hacerlo

- **Nombres largos.** Una condición más un comportamiento forman un identificador largo. Los ejecutores de pruebas y los editores lo manejan, pero una línea de la salida de las pruebas puede volverse ancha.
- **Los nombres tienen que seguir diciendo la verdad.** Cuando un comportamiento cambia, el nombre debe cambiar con él. Una prueba cuyo nombre dice una cosa y cuyo cuerpo comprueba otra es peor que una prueba sin nombre descriptivo. Encontramos una entre las nuestras: «when an argument is not understood, print usage and exit 2» comprueba cuatro listas de argumentos, pero una opción desconocida en el lugar de un nombre de página se sigue leyendo como un nombre de página y termina con 1. El nombre promete más de lo que comprueba el cuerpo.
- **Cubre el comportamiento, no la intención.** Los nombres dicen qué hace el checker, no por qué existe la regla. El «porqué» conviene guardarlo en otro sitio, como el registro de decisión que introdujo la regla.

Si el checker tiene tres reglas y ningún caso límite, bastan nombres de prueba corrientes. El patrón compensa cuando los casos límite empiezan a encerrar decisiones.

## Cómo lo sabemos

Es nuestra práctica, usada en todas las pruebas del checker, unas 75. No hemos medido si reduce el tiempo de revisión o los defectos. Al escribir esta guía, consultamos cómo se comporta el checker cuando se rompe una herramienta auxiliar ([Los checkers deben fallar de forma segura](checkers-must-fail-closed.md)) leyendo nombres de prueba, no cuerpos de prueba.

Lo que sí medimos: contamos los nombres con un script (las cifras de arriba) e hicimos una pequeña prueba de lectura. Un modelo de lenguaje sin herramientas respondió 11 preguntas sobre el comportamiento del checker, tres veces con solo la lista de nombres de prueba y tres veces sin ella. Con los nombres acertó 10 de 11 todas las veces; sin ellos, 9 de 11. La mayoría de las preguntas resultaron adivinables con sentido común, así que la prueba dice poco del valor de los nombres. Un resultado es claro: ante la pregunta de qué hace una opción desconocida, las seis ejecuciones respondieron «termina con 2», a partir del nombre de arriba, y las seis se equivocaron. Quien confía en los nombres hereda sus errores. La afirmación central, que los nombres funcionan como especificación en la revisión, sigue siendo nuestra experiencia.
