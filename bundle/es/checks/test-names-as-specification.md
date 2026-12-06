---
type: Practice
title: "Nombrar cada test del checker «cuando X, Y» convierte los nombres en la especificación"
description: "Nombramos cada test de nuestro checker de bundles como una condición y un comportamiento esperado. Los 72 nombres de test se leen como el reglamento del checker, y quien revisa puede ver qué comportamiento afecta un cambio sin leer el cuerpo de los tests."
tags: [checks, testing, documentation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/test-names-as-specification.md
x-okfbp-source-sha256: "f4318d6066a05aab2ef032d6ed6957eaa42b11551ee6dde271a3bc941e7ac90a"
---

# Nombrar cada test del checker «cuando X, Y» convierte los nombres en la especificación

Conviene nombrar cada test del checker con la forma «cuando *condición*, *comportamiento esperado*». Entonces la lista de nombres de test es la especificación del checker: qué informa, qué ignora y qué hace cuando algo sale mal. Nadie tiene que mantener un documento de reglas aparte sincronizado con el código.

## Qué pasó

Un checker para las reglas del propio bundle crece de regla en regla: un `type` ausente, una página inalcanzable, un sello desactualizado, una dependencia rota. Cada regla tiene casos límite, y en los casos límite es donde están las decisiones. ¿Una página excluida a propósito sigue necesitando frontmatter? ¿Una herramienta auxiliar rota debe contar como «al día»? Un documento de reglas aparte que las enumere tiende a quedarse atrás respecto al código, porque nada falla cuando eso ocurre.

Nuestro checker tiene 72 tests en dos archivos, y cada nombre de test sigue un único patrón. Aplicamos esta regla de nombres a todos los tests del repositorio, no solo a los del checker.

## Qué hicimos

El patrón es «cuando *una situación*, *qué hace el checker*», escrito como una oración completa en el nombre del test. Algunos de los nuestros:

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

En el código se ve como cualquier otro archivo de tests:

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

Ejecutar la suite con salida detallada imprime la especificación:

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

Lo que esto nos da en la práctica:

- **Revisión por nombres.** Un cambio en el checker muestra qué nombres de test se añadieron o cambiaron. Quien revisa los lee primero y sabe qué comportamiento se movió.
- **Decisiones registradas donde se hacen cumplir.** «Una herramienta auxiliar rota no cuenta como que se pasa» es un nombre de test. No puede desviarse del código, porque es el código el que falla si cambia.
- **Un punto de partida.** Una persona nueva, o un agente al que se le pide cambiar una regla, puede leer los nombres en un minuto y encontrar el test más cercano al comportamiento que va a cambiar.

## Qué cuesta y cuándo no conviene

- **Nombres largos.** Una condición más un comportamiento forman un identificador largo. Los ejecutores de tests y los editores lo manejan, pero una línea de la salida de tests puede volverse ancha.
- **Los nombres deben mantenerse veraces.** Cuando un comportamiento cambia, el nombre debe cambiar con él. Un test cuyo nombre dice una cosa y cuyo cuerpo comprueba otra es peor que un test sin nombre descriptivo.
- **Cubre el comportamiento, no la intención.** Los nombres dicen qué hace el checker, no por qué existe la regla. El «porqué» conviene guardarlo en otro sitio, como el registro de decisión que introdujo la regla.

Si el checker tiene tres reglas y ningún caso límite, bastan nombres de test corrientes. El patrón compensa cuando los casos límite empiezan a llevar decisiones.

## Cómo lo sabemos

Es nuestra práctica, usada en los 72 tests del checker. No hemos medido si reduce el tiempo de revisión o los defectos. Al escribir esta guía, consultamos cómo se comporta el checker cuando se rompe una herramienta auxiliar ([Los checkers deben fallar de forma segura](checkers-must-fail-closed.md)) leyendo nombres de test, no cuerpos de test.
