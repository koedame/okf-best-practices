---
type: Practice
title: Fijar el vocabulario de tipos en una tabla pequeña
description: La especificación no registra los valores de type, así que un bundle acaba lleno de casi sinónimos si no se fija la lista. Los tipos permitidos se guardan en una tabla, se rechaza cualquier otro con la tabla en el mensaje y se cambian la tabla, las reglas de escritura y la comprobación en el mismo cambio.
tags: [frontmatter, type, checks]
x-okfbp-nav-title: "Fijar el vocabulario de tipos"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/fix-the-type-vocabulary.md
x-okfbp-source-sha256: "9f76f65b4ef036b9b9c57af4ecdbeeb234e3b0958939ba9cc4a4f086336e5335"
---

# Fijar el vocabulario de tipos en una tabla pequeña

Cualquier cadena es un `type` válido, así que nada fuera del bundle impedirá que `Playbook`, `Runbook` y `How-to` signifiquen lo mismo en tres directorios. Guardamos los tipos permitidos en una tabla de una docena de entradas, y una comprobación rechaza cualquier otro. Es una regla que fijamos y hacemos cumplir, no el resultado de una medición.

## Qué deja abierto la especificación

En la [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), `type` es una cadena corta como `Metric`, `Playbook` o `Reference`. «OKF does not register type values centrally. Consumers MUST accept unknown types» (OKF no registra los valores de type de forma central; los consumidores DEBEN aceptar los tipos desconocidos) (OKF v0.3 §4.1). Es lo adecuado en un formato pensado para circular entre organizaciones: un lector no debe rechazar un bundle porque sus tipos sean nuevos. También significa que un vocabulario solo se puede fijar del lado del productor, en el propio bundle.

## Qué hicimos

Los tipos permitidos están en una tabla de configuración. Las reglas de escritura del bundle llevan la misma lista con una línea sobre cuándo usar cada tipo. Un checker propio lee la tabla y rechaza toda página cuyo `type` no esté en ella.

Este es el vocabulario que usa esta guía, como una tabla que se puede copiar y adaptar:

| type | Para qué se usa |
|---|---|
| Overview | Un punto de entrada que explica qué es una sección o un bundle |
| Concept | Una idea o una parte del formato, explicada |
| Practice | Algo que conviene hacer y cómo sabemos que funciona |
| Pitfall | Algo que salió mal y qué hicimos al respecto |
| Comparison | OKF junto a otro enfoque |
| Playbook | Pasos que seguir en orden |
| Reference | Datos que consultar: términos, claves, ajustes |
| Policy | Una regla que sigue este bundle |

El checker lee la lista de la configuración:

```json
{
  "types": ["Overview", "Concept", "Practice", "Pitfall", "Comparison", "Playbook", "Reference", "Policy"]
}
```

Cuando una página usa un tipo que no está en la lista, el mensaje lleva el vocabulario completo e indica dónde iría un tipo nuevo, de modo que quien escribe pueda elegir un tipo existente o añadir uno sin buscar:

```text
practices/retry-budgets.md: type `Best Practice` is not in the vocabulary (Overview, Concept, Practice, Pitfall, Comparison, Playbook, Reference, Policy). To add a type, add it to "types" in okf-types.json
```

Añadir un tipo es un único cambio que toca tres lugares: la tabla, la línea de las reglas de escritura y cualquier comprobación que dependa del tipo. Si se hacen por separado, las reglas pueden describir un tipo que el checker rechaza, o el checker puede aceptar un tipo que nadie ha explicado.

Los tipos también caen en desuso. Cuando un grupo de páginas de diseño pasó a otra herramienta, sus tipos se quedaron en la tabla para que las páginas restantes siguieran pasando la comprobación, y las reglas de escritura los marcan como no aptos para páginas nuevas. Hoy nuestra tabla tiene 12 tipos. Unas 1700 páginas de los bundles comprobados usan 7 de ellos, y 5 no tienen ninguna página. La tabla no ha cambiado desde que la creamos.

## Un vocabulario por bundle

Más adelante incorporamos una herramienta de trazabilidad que tiene sus propios nombres de tipo fijos, como `Requirement` y `Detailed Design`, y los coteja con identificadores de documentos. Esperábamos que su vocabulario y el nuestro chocaran en un bundle compartido, así que mantuvimos sus documentos en un bundle aparte con su propio checker. Las dos listas sí se solapan en significado: unas 220 de nuestras páginas son `Decision` y unas 260 de la herramienta son `Decision Record`, y nuestro `Playbook` está al lado de su `Operations Guide`. En un solo bundle, quien filtrara por tipo habría tenido que conocer los dos nombres. Así, cada bundle tiene un solo vocabulario y una herramienta que lo hace cumplir, y ninguna página tiene que satisfacer dos listas.

## Qué cuesta y cuándo no conviene hacerlo

El costo es algo de fricción cada vez que aparece un tipo de página nuevo: hay que tomar una decisión breve y hacer un cambio en tres lugares antes de integrar la página. Esa fricción es precisamente lo que se busca, porque obliga a preguntarse «¿es un tipo nuevo o un Playbook con otro nombre?».

La restricción se aplica solo del lado del productor. Una herramienta que lee bundles ajenos debe aceptar tipos que nunca ha visto (OKF v0.3 §4.1, §11).

Un bundle pequeño con una sola persona escribiendo puede no necesitar la comprobación. Gana valor a medida que hay más autores y más lectores, como los agentes que filtran por `type`.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. Fijamos la tabla antes de que existieran la mayoría de las páginas y la hacemos cumplir desde entonces. No probamos un bundle sin ella para comparar cuánto se dispersan los tipos, y no tenemos un recuento de páginas rechazadas: la comprobación se ejecuta antes de un commit y no guarda ningún registro. La decisión de mantener la herramienta de trazabilidad en su propio bundle fue de nivel `anticipated`: evitamos la colisión en lugar de sufrirla.

Algunas partes sí las medimos, en un repositorio que mantiene un equipo pequeño. Con un script leímos el tipo de cada archivo Markdown con frontmatter: unas 1700 páginas de los bundles comprobados usan 7 de los 12 tipos; unas 2500 páginas bajo la herramienta de trazabilidad usan sus 29 tipos, con los solapamientos citados arriba; unas 130 páginas que no pasan por ninguna de las dos comprobaciones usan 18 tipos, y solo uno de ellos está fuera de ambas listas (un `tech` en minúsculas). El historial de versiones muestra la tabla sin cambios desde que se creó. En una copia, cambiamos el tipo de una página de `Playbook` a `Runbook`: el validador oficial no informó de nada, y nuestro checker la rechazó con la lista completa en el mensaje. No encontramos ningún bundle grande sin comprobación del vocabulario con el que comparar, así que la afirmación central, que sin ella los tipos se dispersan, sigue sin medir.
