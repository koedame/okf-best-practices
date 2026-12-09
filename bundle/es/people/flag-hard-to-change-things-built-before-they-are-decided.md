---
type: Practice
title: Señalar los esquemas, las API públicas, los formatos almacenados y los ID emitidos cuando se construyen antes de decidirse
description: Lo que es difícil de deshacer una vez que otros lo usan, como un esquema de base de datos, una API pública, un formato de almacenamiento o un identificador ya entregado, debe decidirse antes de que exista el código. Se detecta por ruta, por una lista configurada y por una declaración en la página, y se advierte cuando ninguna página decidida lo tiene a su cargo.
tags: [people, decisions, schema, api, identifiers]
x-okfbp-nav-title: "Señalar lo difícil de cambiar"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/flag-hard-to-change-things-built-before-they-are-decided.md
x-okfbp-source-sha256: "9d938ab380c6519d482feefa087ec0f9d32fe8a5720f0bb6b89f828d970630ec"
---

# Señalar los esquemas, las API públicas, los formatos almacenados y los ID emitidos cuando se construyen antes de decidirse

Algunas decisiones se deshacen editando código. Otras no, porque algo ajeno al código ya depende de ellas. Las del segundo tipo se deciden primero, y el checker avisa cuando existe el código de una de ellas y no existe la decisión.

## Qué ocurrió

Un agente puede construir una tabla de base de datos en la misma sesión en la que escribe la función que la usa. Ambas parecen código, pero el error no pesa lo mismo. Renombrar una función cuesta una edición. Cambiar una tabla que guarda datos, una API a la que llaman otros programas, un formato de archivo que leen otras herramientas o un identificador impreso en papel cuesta una migración, y a veces no se puede hacer.

Una página de diseño puede decir que la forma todavía está abierta. Nada impedía escribir el código antes de que la página se asentara.

## Qué hicimos

Añadimos una comprobación con tres maneras de encontrar algo difícil de cambiar y tres de decir que se construyó demasiado pronto.

**Tres maneras de encontrarlo:**

1. **Rutas incorporadas.** Los directorios de migraciones, `*.sql`, `openapi*`, `*.proto`, `*.avsc` y `*.schema.json`.
2. **Una lista configurada.** El proyecto añade sus propias rutas a la configuración de su checker.
3. **Una declaración en una página.** Para lo que una ruta no puede mostrar, como un identificador que genera el código, la página indica de qué tipo es.

```yaml
# checker configuration
hard_to_change:
  - src/storage/layout/**
```

```yaml
# a design page
x-acme-hard-to-change: identifier
```

**Tres casos en los que cuenta como construido antes de decidirse:**

- Ninguna página lo tiene a su cargo.
- La página responsable, o una de la que depende, está marcada como propuesta.
- Una pregunta abierta que apunta a la página responsable sigue siendo un borrador. Una pregunta con respuesta provisional cuyo día de cierre no ha pasado no cuenta. Véase [Dar a una pregunta abierta una respuesta provisional, un día de cierre y un responsable](give-open-questions-a-provisional-answer-and-a-closing-day.md).

La comprobación mira solo dentro del código que el proyecto declara, y deja en paz las pantallas y los estilos. Advierte, pero no bloquea.

La misma división ayuda al leer un cambio. El informe de impacto reparte los archivos modificados en dos listas: los difíciles de cambiar, que una persona lee primero, y los fáciles de deshacer, que reciben una revisión más ligera.

En los registros de decisión escribimos una línea: si se puede deshacer. Lo que no se puede deshacer se resuelve primero. Eso incluye el significado de los datos, los hechos que deben conservarse y las promesas sobre las escrituras. El enfoque de implementación, la forma de las lecturas y el método de entrega quedan para después.

## Qué cuesta y cuándo no conviene hacerlo

- **La detección por ruta es tosca.** Un archivo `*.sql` de un script desechable se marcará hasta que se excluya.
- **Las declaraciones dependen de las personas.** Un identificador que genera el código solo se detecta si alguien lo declaró.
- **No conviene usarlo** en un proyecto donde todo es código de prototipo y nada externo depende de él.

## Cómo lo sabemos

Es `reasoned`. Decidimos esta regla y llevaba unos dos días en uso cuando la revisamos. En un bundle no informó de nada, y no hemos visto que señale un caso real, así que no tenemos un recuento de lo que detectó ni una medida del retrabajo evitado. No afirmamos que decidir primero cueste menos.

Esta comprobación es distinta de [Dar a cada registro de decisión una sección con lo que no se verificó](write-down-what-you-did-not-verify.md). Aquella página pregunta qué no se comprobó. Esta pregunta si algo se construyó antes de que nadie lo decidiera.
