---
type: Practice
title: Señalar los esquemas, las API públicas, los formatos almacenados y los ID emitidos cuando se construyen antes de decidirse
description: Lo que es difícil de deshacer una vez que otros lo usan, como un esquema de base de datos, una API pública, un formato de almacenamiento o un identificador ya entregado, debe decidirse antes de que exista el código. Se detecta por ruta, por una lista configurada y por una declaración en la página, y se advierte cuando ninguna página decidida lo tiene a su cargo.
tags: [people, decisions, schema, api, identifiers]
x-okfbp-nav-title: "Señalar lo difícil de cambiar"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/flag-hard-to-change-things-built-before-they-are-decided.md
x-okfbp-source-sha256: "117fc38d058207e1e825ab11acc20ec1c14e8fc88cd0b3a335b7f315cab13599"
---

# Señalar los esquemas, las API públicas, los formatos almacenados y los ID emitidos cuando se construyen antes de decidirse

Algunas decisiones se deshacen editando código. Otras no, porque algo ajeno al código ya depende de ellas. Las del segundo tipo se deciden primero, y el checker avisa cuando existe el código de una de ellas y no existe la decisión.

Esta página se basa en mediciones. En el historial de nuestros bundles, todos los archivos difíciles de cambiar que se añadieron cuando el bundle ya existía llegaron sin ninguna página que los decidiera, y la comprobación los señaló todos. Cerca de 3 de cada 10 de sus advertencias fueron fixtures de prueba y ejemplos que solo parecían esquemas.

## Qué ocurrió

Un agente puede construir una tabla de base de datos en la misma sesión en la que escribe la función que la usa. Ambas parecen código, pero el error no pesa lo mismo. Renombrar una función cuesta una edición. Cambiar una tabla que guarda datos, una API a la que llaman otros programas, un formato de archivo que leen otras herramientas o un identificador impreso en papel cuesta una migración, y a veces no se puede hacer.

Una página de diseño puede decir que la forma todavía está abierta. Nada impedía escribir el código antes de que la página se asentara.

## Qué hicimos

Añadimos una comprobación con tres maneras de encontrar algo difícil de cambiar y tres de decir que se construyó demasiado pronto.

**Tres maneras de encontrarlo:**

1. **Rutas incorporadas.** Los directorios de migraciones, `*.sql`, `openapi*`, `*.proto`, `*.avsc` y `*.schema.json`.
2. **Una lista configurada.** El proyecto añade sus propias rutas a la configuración de su checker, bajo un nombre de tipo. Se escribe como una correspondencia de cada tipo a sus rutas: en nuestra herramienta, una lista simple se ignora sin ningún error, y solo siguen vigentes las rutas incorporadas.
3. **Una declaración en una página.** Para lo que una ruta no puede mostrar, como un identificador que genera el código, la página indica de qué tipo es.

```yaml
# checker configuration: a kind, then its paths
hard_to_change:
  storage-layout: ["src/storage/layout/**"]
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

- **La detección por ruta es tosca.** Un archivo `*.sql` de un script desechable se marcará hasta que se excluya. En nuestros bundles, el 29 % de las advertencias fueron fixtures de prueba, aplicaciones de ejemplo y archivos de demostración.
- **Las declaraciones dependen de las personas.** Un identificador que genera el código solo se detecta si alguien lo declaró.
- **No conviene usarlo** en un proyecto donde todo es código de prototipo y nada externo depende de él.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en seis de nuestros bundles y en las pruebas de nuestra propia herramienta. Las cifras de otros equipos pueden ser distintas.

**Reproducción.** Copiamos unos 20 bundles, apuntamos cada uno a su código y ejecutamos la comprobación tal como está ahora. Seis bundles tenían archivos en una ruta difícil de cambiar, 93 archivos en total.

| Qué eran los archivos | Archivos | Con advertencia |
|---|---|---|
| A cargo de una página decidida (una API pública y sus esquemas generados) | 4 | 0 |
| Archivos de esquema reales sin página responsable (las migraciones de un producto) | 63 | 63 |
| Fixtures de prueba, aplicaciones de ejemplo y archivos de demostración en una ruta de esquema | 26 | 26 |

Ningún archivo estaba en estado de propuesta ni de pregunta abierta. De las 89 advertencias, 63 (71 %) eran reales y 26 (29 %) se debían solo a la detección por ruta.

**Construido antes de decidirse.** Después buscamos cuáles de esos archivos se añadieron al código cuando el bundle ya existía, de modo que una página podría haber ido primero. Fueron siete archivos reales: siete migraciones de base de datos añadidas a lo largo de una semana. Ninguna tenía página responsable cuando se añadió, y ninguna la tiene ahora. Cuatro de las tablas que crean no se nombran en ninguna parte del bundle; dos solo se mencionan en notas. La comprobación señaló las siete. Los otros siete archivos que llegaron tarde eran ejemplos.

**Casos sintéticos.** Las pruebas de la herramienta construyen bundles pequeños para cada manera de llegar antes de tiempo: sin responsable, con el responsable o su origen todavía como propuesta, y con una pregunta abierta en borrador sobre cualquiera de los dos. Todos recibieron una advertencia. No la recibieron un responsable decidido, una pregunta decidida o retirada, ni una respuesta provisional antes de su día de cierre. Una vez pasado el día de cierre, la advertencia volvió. Las pantallas, los estilos y las rutas que solo parecen rutas de esquema no recibieron advertencia. Las pruebas cubren la lista configurada y la declaración con responsable y sin él, no con cada estado de llegar antes de tiempo.

**Lo que no medimos.** La comprobación advierte; no obliga a nadie a decidir. En la semana siguiente a que se añadiera llegaron tres de las siete migraciones, y ninguna de las siete recibió una página que la decidiera. No tenemos un recuento del retrabajo evitado, y no afirmamos que decidir primero cueste menos. Los siete casos reales salen de un solo bundle.

Esta comprobación es distinta de [Dar a cada registro de decisión una sección con lo que no se verificó](write-down-what-you-did-not-verify.md). Aquella página pregunta qué no se comprobó. Esta pregunta si algo se construyó antes de que nadie lo decidiera.
