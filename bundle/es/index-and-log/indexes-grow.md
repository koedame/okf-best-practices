---
type: Pitfall
title: Los índices crecen más de lo previsto
description: Esperábamos que nuestros mayores índices llegaran a entre 150 y 190 líneas. En pocas semanas llegaron a unas 220 y 230, y el índice de una biblioteca de fichas superó las 1000. Cada página que se añade o se quita cuesta una línea de índice, así que conviene dividir los grupos grandes en su propio índice desde el principio.
tags: [index, scale]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/indexes-grow.md
x-okfbp-source-sha256: "982b565d18d4c4bc1e3a5b261bbb90f3648fce90977729f842655b918498167d"
---

# Los índices crecen más de lo previsto

Cada página añade una línea al índice. Al adoptar OKF, calculamos que nuestros dos mayores índices llegarían a entre 150 y 190 líneas. Unas semanas después ambos superaban las 200, y el índice de una sección tenía más de 1000 líneas.

## Qué ocurrió

Cuando decidimos pasar nuestras páginas a OKF, anotamos el costo previsto: los índices de las guías prácticas y de los registros de decisión crecerían hasta entre 150 y 190 líneas cada uno. Unas dos semanas y media después, medimos:

| Índice | Previsto | Medido |
|---|---|---|
| Guías prácticas | de 150 a 190 líneas | unas 220 líneas |
| Registros de decisión | de 150 a 190 líneas | unas 230 líneas |
| Fichas de referencia | (sin estimar) | unas 1000 líneas, una por ficha |

![Los dos índices estimados superaron el límite superior de la estimación en pocas semanas, y el índice de fichas superó las 1000 líneas.](indexes-grow.svg)

Más tarde leímos el historial de cada archivo de índice, commit a commit, para ver en qué falló la estimación. Falló de dos maneras distintas:

| Índice | El día de la estimación | Al terminar la migración, seis días después | Unas dos semanas y media después de la estimación |
|---|---|---|---|
| Guías prácticas | unas 150 páginas aún por pasar | unas 180 líneas, dentro de la estimación | unas 220 líneas |
| Registros de decisión | unos 190 registros ya escritos | unas 220 líneas, ya por encima | unas 230 líneas |

- **La estimación de los registros de decisión fue baja desde el principio.** Una línea por registro, más unos pocos encabezados, ya alcanzaba el límite superior el mismo día en que la escribimos. Habíamos estimado el índice sin contar lo que había en el directorio.
- **La estimación de las guías prácticas acertó, durante poco tiempo.** El índice terminó la migración dentro del intervalo y superó el límite superior dos días después, a medida que llegaban páginas nuevas. En los diez días posteriores a la migración creció unas 40 líneas; el índice de registros de decisión creció unas 14.

El formato no tuvo ninguna culpa; el índice es una lista, y las listas crecen con su contenido. Conviene contar lo que hay en el directorio antes de estimar y contar con que el índice siga creciendo después de terminar la migración.

## Qué hicimos

Mantuvimos la regla de que cada página sea accesible desde un índice y de que al añadir o quitar una página se edite una línea de índice. Una comprobación vigila ambos sentidos: una página sin línea falla, y una línea que apunta a una página borrada también. Véase [todo concepto accesible desde un índice](every-concept-reachable-from-an-index.md).

Para los grupos grandes usamos subíndices. La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) permite un `index.md` en cualquier nivel, sin frontmatter por debajo de la raíz (OKF v0.3 §8). Las fichas de referencia tienen su propio índice en su propio directorio, y el índice raíz enlaza a él.

```text
bundle/
  index.md              # okf_version, title, description; links to each section
  how-to/
    index.md            # no frontmatter (OKF v0.3 §8)
    rotate-keys.md
  cards/
    index.md            # one line per card
    retry-with-jitter.md
    circuit-breaker.md
```

Nuestro checker dirige cada línea que falta al índice más cercano por encima de la página, de modo que, una vez que existe un subíndice, las fichas nuevas van allí y no a la raíz.

## Qué cuesta y cuándo importa menos

Cada página añadida o eliminada implica un cambio de índice. Es poco por página, pero constante, y hace que los archivos de índice cambien en muchos commits sin relación entre sí.

Un índice largo cuesta más a quien lee que a quien escribe. Una persona que recorre 1000 líneas necesita descripciones que pueda leer en diagonal; véase [escribir las descripciones para que el índice sirva como tabla de consulta](descriptions-make-the-index-a-lookup.md). A un agente que carga el índice, cada línea le cuesta en cada carga; véase [mantener los índices fuera del contexto que se carga siempre](indexes-in-always-loaded-context.md).

Si los índices se generan a partir del frontmatter (OKF v0.3 §8 lo permite), el costo de escribir desaparece. El costo de leer no, así que dividir los grupos grandes en su propio índice sigue ayudando.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un solo conjunto de bundles. Teníamos una estimación escrita en el momento de la decisión. Después contamos las líneas de cada archivo de índice en cada commit que lo modificó, desde el día de la estimación hasta unas dos semanas y media después, y el número de páginas de cada directorio el día de la estimación. Los recuentos de líneas incluyen encabezados y líneas en blanco; las entradas por sí solas son entre unas 10 y 35 menos por índice (por ejemplo, unas 190 entradas en el índice de guías prácticas y unas 1000 en el de fichas). Leer el historial da siempre el mismo resultado, así que lo hicimos una sola vez. El ritmo de crecimiento depende de la rapidez con que se añadan páginas.
