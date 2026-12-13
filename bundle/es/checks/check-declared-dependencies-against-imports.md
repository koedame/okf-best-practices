---
type: Practice
title: Comprobar las direcciones de dependencia del diseño frente a los imports del código, e indicar qué lenguajes no se leyeron
description: Un agente que no ha visto el diseño copia los imports que ya hay en un archivo, de modo que un solo import que rompe la dirección prevista se propaga. Conviene comparar las dependencias que declara un diseño con los imports que hace el código, admitir una excepción solo con un motivo e informar de los lenguajes y los casos que la comprobación no puede leer.
tags: [checks, dependencies, imports, architecture]
x-okfbp-nav-title: "Dependencias declaradas frente a imports"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/check-declared-dependencies-against-imports.md
x-okfbp-source-sha256: "31618946778409a8831c8dda70597c402c66a69dae4925fb600cb7c0f246c9c3"
---

# Comprobar las direcciones de dependencia del diseño frente a los imports del código, e indicar qué lenguajes no se leyeron

Un diseño dice qué componente puede depender de cuál. El código puede decir otra cosa con una sola línea de import. Se comparan ambos, se acepta una excepción solo si viene con un motivo y se informa de lo que la comparación no pudo leer.

Esta página está medida. Añadimos imports en la dirección equivocada a una copia de un código real, y la comparación los encontró todos. Sin ella, nada informó de ellos. También pedimos a un agente LLM que ampliara un archivo que ya tenía un import erróneo. Las cifras están en «Qué medimos».

## Qué ocurrió

Un agente escribe un import nuevo copiando uno que ya está en el archivo o en los vecinos. Si un import va en sentido contrario, los siguientes lo imitan. Cuando una persona se da cuenta, la dirección del diseño es un dibujo que el código no respeta. Lo medimos, y el documento de diseño fue lo que decidió el resultado: un agente que vio el diseño evitó la copia, y un agente que no lo vio copió el import todas las veces.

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

## Qué medimos

**¿Encuentra la comparación los imports erróneos?** Tomamos una copia del código de nuestra propia herramienta de trazabilidad, que tiene unos 200 archivos de código y una sección de dependencias declaradas. Añadimos 10 imports que rompen una dirección declarada y 2 que la siguen. Después ejecutamos la comprobación de la herramienta tres veces en cada condición.

| Condición | Imports erróneos encontrados | Imports correctos señalados |
|---|---|---|
| Con la sección de dependencias | 10 de 10, en las 3 ejecuciones | 0 |
| Sin la sección de dependencias | 0 de 10, en las 3 ejecuciones | 0 |
| Con una excepción sin motivo añadida para una de las direcciones rotas | 10 de 10 | 0 |

Sin la sección, la comprobación siguió informando de que los archivos cambiados no coincidían con sus versiones confirmadas, pero no dijo nada sobre la dirección. La excepción sin motivo no dejó pasar su import, y se informó como error por sí misma. En todas las ejecuciones con la sección, la comprobación también dijo que no había leído dos archivos CSS y dos archivos HTML. Sin la sección, esa línea también desapareció.

**¿Copia un agente un import erróneo?** Dimos a un agente LLM sin herramientas una base de código pequeña con tres capas y le pedimos que añadiera una función que escribe un pedido en un archivo. Cada condición se ejecutó 12 veces.

| Lo que vio el agente | El código nuevo importó a través de la capa la función auxiliar que escribe archivos |
|---|---|
| El diseño, y una función existente que ya importa a través de la capa la función auxiliar de lectura | 0 de 12 |
| El diseño, y una función existente que abre el archivo directamente | 0 de 12 |
| El mismo código que en la primera fila, sin el diseño | 12 de 12 |

Con el diseño a la vista, todas las ejecuciones señalaron en un comentario que el import existente rompe el diseño, y escribieron el archivo sin él. Ninguna de las 12 quitó el import erróneo existente. Sin el diseño, todas las ejecuciones ampliaron el import erróneo para traer también la función auxiliar de escritura. La tercera condición se añadió después de ejecutar las dos primeras.

## Cómo lo sabemos

Medido sobre una copia de un solo código y una base de código pequeña inventada, con un solo modelo. Los imports introducidos son nuestros; no contamos los imports erróneos en el historial de un proyecto real. No confirmamos que la comprobación detectara alguna vez una infracción que luego una persona corrigiera. No podemos decir cuánto retrabajo evita. La excepción registrada en el bundle de la propia herramienta se añadió en el mismo cambio que la comprobación. Otros dos bundles activaron la comprobación con una sección vacía.

Véase también [Hacer cumplir el formato con una comprobación, no solo con una regla escrita](enforce-with-checks-not-prose.md).
