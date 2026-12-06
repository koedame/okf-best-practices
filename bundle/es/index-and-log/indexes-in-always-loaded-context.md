---
type: Pitfall
title: Mantener los índices fuera del contexto que se carga siempre
description: Los archivos que un agente carga en cada llamada tienen un costo en cada llamada. En una prueba, dar a esos archivos la forma de OKF con índices los hizo pasar de unos 65 KB a unos 90 KB, por encima de nuestro límite de 65 KB, así que los mantuvimos fuera del bundle y no pusimos ningún índice allí.
tags: [index, agents, context]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/indexes-in-always-loaded-context.md
x-okfbp-source-sha256: "6801027eef3ed24be2113403717785da439c77a5ad42fdf1193f949cf99bc790"
---

# Mantener los índices fuera del contexto que se carga siempre

Los agentes de programación cargan algunos archivos en cada llamada: instrucciones del proyecto, archivos de reglas, todo lo que la configuración del agente marca como siempre presente. Un índice colocado entre esos archivos se lee en cada llamada, lo necesite o no la tarea. Medimos el costo en una prueba y dejamos los índices fuera de ese conjunto.

## Qué esperábamos

Tenemos una prueba que limita a 65 000 bytes el tamaño total de los archivos que se cargan siempre, sumados todos. El límite existe porque esos bytes se vuelven a leer en cada llamada que hace un agente.

Antes de adoptar OKF probamos tres configuraciones en una rama: las páginas tal como estaban, las páginas con dos campos de frontmatter adicionales y las páginas con la forma completa de OKF. La configuración de OKF añadía archivos `index.md` a los directorios implicados, incluido el directorio de archivos de reglas que se cargan siempre.

## Qué medimos en la prueba

| Configuración | Archivos completos | Solo el texto del cuerpo (sin frontmatter) |
|---|---|---|
| Páginas tal como estaban | unos 65 KB | unos 65 KB |
| Dos campos de frontmatter adicionales | unos 73 KB | unos 65 KB |
| Forma completa de OKF, con índices | unos 90 KB | unos 75 KB |

El límite era de 65 000 bytes, contados sobre los archivos completos. Las páginas tal como estaban rozaban ese límite.

![Los índices y el frontmatter en los archivos que se cargan siempre llevaron el total a un 38 % por encima del límite.](indexes-in-always-loaded-context.svg)

Dos cosas elevaron el total. El frontmatter de los archivos que se cargan siempre también se carga: la configuración con dos campos adicionales no cambió ningún texto del cuerpo y aun así superó el límite, porque la prueba cuenta los archivos completos. Además, los archivos de índice añadieron texto propio. Sin contar el frontmatter, la configuración de OKF seguía unos 10 KB por encima, y los nuevos archivos de índice explicaban la mayor parte, unos 9 KB.

## Qué hicimos

Declaramos fuera del alcance de OKF el directorio de instrucciones del agente que se carga siempre. Sus archivos no llevan frontmatter de OKF y el directorio no tiene `index.md`. Los bundles están en otros directorios que los agentes abren cuando una tarea lo requiere. Véase [dejar fuera del bundle los archivos que otra herramienta lee en su propio formato](../adopt/decide-what-stays-outside.md).

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) no exige un índice en ningún sitio (OKF v0.3 §8, §11), y trata los archivos Markdown sin `type` como archivos que no son conceptos y que los lectores omiten (OKF v0.3 §3.2). Dejar un directorio fuera no afecta en nada a la conformidad.

Una disposición que mantiene separadas ambas cosas:

```text
.agent/
  rules/                 # loaded on every call: no index.md, no OKF frontmatter
    writing.md
    testing.md
handbook/                # an OKF bundle: opened on demand
  index.md
  how-to/
    index.md
    rotate-keys.md
```

## Cuándo no se aplica

Si el agente lee el índice solo cuando decide hacerlo, el costo es por uso, no por llamada, y un índice sale barato. El problema es específico de los archivos que el agente no puede evitar cargar.

Si los archivos que se cargan siempre son pocos y cortos, un índice de ellos puede caber en el presupuesto que se tenga. Conviene fijar una cifra, medir, comparar el resultado con ella y decidir. Nuestros 65 000 bytes son un límite propio, no una propiedad de ningún modelo.

Un índice largo dentro de un bundle tiene un costo parecido cuando un agente lo abre con frecuencia: véase [los índices crecen más de lo previsto](indexes-grow.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`. Medimos los tamaños una vez, en una rama de prueba, sumando los bytes de los archivos que se cargan siempre en cada configuración. Nunca usamos la configuración de OKF en el trabajo diario, porque excluimos el directorio antes de adoptar el formato. No medimos el efecto del texto adicional en las respuestas del agente ni en el costo por tarea; el propio límite es el único criterio que aplicamos.
