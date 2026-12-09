---
type: Concept
title: "Cada capa de documentos añadida suma trabajo de revisión, así que conviene elegir el número de capas que se pueda revisar"
description: "En un proyecto, pasar de tres a cinco capas de documentos subió el tamaño de los documentos respecto al código del 40 % al 72 % en dos recuentos, unas 1,8 veces. Una comprobación de salud avisa de los documentos más largos que el código. Conviene elegir las capas según lo que se pueda revisar y quitar las que solo copian la implementación."
tags: [start, layers, review]
x-okfbp-nav-title: "Más capas de documentos, más revisión"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/more-document-layers-more-to-review.md
x-okfbp-source-sha256: "858290aff81101e89cac3757aef21a82566a649beb97b3c6d16e1db35da19cc1"
---

# Cada capa de documentos añadida suma trabajo de revisión, así que conviene elegir el número de capas que se pueda revisar

Cada capa de documentos que se añade (necesidades, requisitos, arquitectura y demás) es más texto que alguien tiene que leer y mantener veraz. La cantidad de texto crece más deprisa que el código. El número de capas conviene decidirlo según lo que puedan asumir quienes revisan.

## Qué contamos

En uno de nuestros proyectos, los documentos se mantuvieron una vez en tres capas y más tarde en cinco. Volvimos a contar ambas versiones a partir del historial de versiones. El recuento es cada línea de Markdown bajo el directorio de documentos, dividida por las líneas de código que contienen los scripts y los assets del proyecto.

| Capas | Líneas de documentos | Líneas de código | Documentos respecto al código |
|---|---|---|---|
| 3 | unas 1570 | unas 3880 | 40 % |
| 5 | unas 2840 | unas 3930 | 72 % (56 % sin las líneas en blanco) |

El código tenía casi el mismo tamaño en ambos puntos, y los documentos crecieron unas 1,8 veces. Nuestro registro anterior de este cambio decía 45 % y 81 %. No pudimos reproducir esos dos valores: el registro no indica cómo se contaron las líneas ni qué instantánea se usó. El factor de crecimiento de unas 1,8 veces sí se reprodujo, así que usamos nuestros recuentos.

Más adelante, los documentos del mismo proyecto estaban en el 23 % del código. Ese recuento es distinto: usa solo las líneas del cuerpo (sin frontmatter, sin sección de trazabilidad, sin líneas en blanco y sin documentos obsoletos), unas 12 000 líneas frente a unas 54 000 de código. Un segundo bundle con cuatro capas y 224 documentos dio el 39 % con el mismo método, unas 4600 líneas frente a unas 11 800.

Los valores del 40 % y el 72 % no deben compararse con los del 23 % y el 39 %. Los métodos de recuento son distintos.

## Qué hicimos

Tratamos el número de capas como algo que se elige y se defiende, no como algo dado.

- Anotar, para cada capa, por qué se conserva o se quita.
- Contar la proporción y leerla como una señal. Nuestra comprobación de salud informa de que «los documentos son más largos que el código» cuando la proporción pasa de 1,0. El umbral es el punto de partida de quien creó la herramienta. No se ha validado como estándar.
- Cuando la proporción es alta, recortar el texto que copia la implementación. Conservar lo que describe el comportamiento.

## Qué cuesta y cuándo no conviene hacerlo

- **Una proporción es burda.** No sabe qué líneas merecen leerse. Dos documentos de la misma longitud pueden diferir mucho en valor.
- **La mayoría de nuestros bundles no pueden mostrarla.** Solo uno de 22 declaraba dónde está su código, así que la comprobación no hace nada en los demás.
- **Menos capas no es el objetivo.** Si quienes revisan pueden asumir cinco capas, se conservan cinco. Lo importante es saber a qué nos hemos comprometido.

## Cómo lo sabemos

Los recuentos están medidos a partir del historial de versiones de un proyecto en dos momentos, más otro bundle. No es una comparación controlada: las dos instantáneas son puntos distintos de la historia de un mismo proyecto, y cambiaron otras cosas. La proporción muestra cuánto texto hay, no cuánto de él se lee. Su proyecto dará cifras distintas.
