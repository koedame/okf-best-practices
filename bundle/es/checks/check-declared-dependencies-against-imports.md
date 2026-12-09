---
type: Practice
title: Comprobar las direcciones de dependencia del diseño frente a los imports del código, e indicar qué lenguajes no se leyeron
description: Los agentes copian los imports que ya hay en un archivo, de modo que un solo import que rompe la dirección prevista se propaga. Conviene comparar las dependencias que declara un diseño con los imports que hace el código, admitir una excepción solo con un motivo e informar de los lenguajes y los casos que la comprobación no puede leer.
tags: [checks, dependencies, imports, architecture]
x-okfbp-nav-title: "Dependencias declaradas frente a imports"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/check-declared-dependencies-against-imports.md
x-okfbp-source-sha256: "099c6fba4a24331a4486b1789b5647d38966be26b7cb4202599344c1f00bae89"
---

# Comprobar las direcciones de dependencia del diseño frente a los imports del código, e indicar qué lenguajes no se leyeron

Un diseño dice qué componente puede depender de cuál. El código puede decir otra cosa con una sola línea de import. Se comparan ambos, se acepta una excepción solo si viene con un motivo y se informa de lo que la comparación no pudo leer.

## Qué ocurrió

Un agente escribe un import nuevo copiando uno que ya está en el archivo o en los vecinos. Si un import va en sentido contrario, los siguientes lo imitan. Cuando una persona se da cuenta, la dirección del diseño es un dibujo que el código no respeta.

Los enlaces entre páginas no resuelven esto. Un enlace solo dice que una página menciona a otra (véase [Los enlaces no son dependencias](../links/links-are-not-dependencies.md)). La dirección de la dependencia necesita su propia declaración, y una comprobación que lea el código.

## Qué hicimos

Un bundle se acoge a la comprobación añadiendo una sección `dependencies` a la configuración del checker. Los componentes de las páginas de diseño declaran de qué dependen. El checker lee los imports del código de cada componente y los asocia a componentes.

```text
for each import in the code of component A that resolves to component B:
    if B is not among A's declared dependencies:
        error  undeclared-dependency  A -> B
```

Un import sin ninguna dependencia declarada detrás es un error. El checker se ejecuta al escribir un archivo, en la ejecución de lint y en las comprobaciones previas a que un cambio entre en la rama principal.

**Una excepción necesita un motivo.** Para romper la dirección a propósito, se añade una entrada que nombra los dos lados y explica por qué.

```yaml
dependencies:
  allow:
    - { from: component-a, to: component-e, why: "The migration step needs a check that lives in e" }
```

Una entrada sin `why` es en sí misma un error. El motivo lo lee la siguiente persona que se pregunte por qué se rompe una dirección.

**Indicar lo que no se leyó.** El checker lee los imports de Python, JavaScript y TypeScript, Rust, Go, Java y Kotlin. Los demás lenguajes no se leen. Para ellos, el checker imprime cuántos archivos no leyó, como hallazgo informativo. Así, un resultado correcto significa «los archivos legibles coinciden», y el informe no lo presenta como algo más.

Tampoco ve:

- un destino de import construido en tiempo de ejecución,
- una dependencia declarada que nada importa, de modo que una declaración sin uso no produce ningún aviso,
- una llamada entre componentes que no pasa por un import.

## Qué cuesta y cuándo no conviene hacerlo

- **Hay que asociar el código a componentes** y mantener al día las dependencias declaradas. Sin ese mapa, la comprobación no lee nada. Véase [Una regla sin nada que comprobar informa de cero errores, y eso no es un «correcto»](zero-subjects-is-not-a-pass.md).
- **Un lenguaje que falta es un hueco.** Donde el código está en un lenguaje que el checker no puede leer, esta comprobación no protege nada.
- **Es opcional.** Un bundle que no añade la sección no se comprueba, y es deliberado. Véase [Aplicar una regla nueva a las páginas nuevas, no a todas las que ya existen](dont-apply-new-rules-retroactively.md).

## Cómo lo sabemos

Es `reasoned`. La comprobación tiene una excepción registrada, en el bundle de nuestra propia herramienta de trazabilidad, añadida en el mismo cambio que la comprobación. Otros dos bundles activaron la comprobación con una sección vacía. En el bundle de la propia herramienta, la comprobación no informó de ningún hallazgo. No confirmamos que alguna vez detectara una infracción que luego una persona corrigiera, y no contamos las infracciones. No podemos afirmar que evite el retrabajo.

Véase también [Hacer cumplir el formato con comprobaciones, no con una regla escrita](enforce-with-checks-not-prose.md).
