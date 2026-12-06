---
type: Pitfall
title: Escritores en paralelo asignan el mismo número de secuencia a dos archivos
description: Cuando varios escritores listan cada uno el directorio y toman el siguiente número libre, dos registros acaban con el mismo número bajo nombres de archivo distintos, y ningún validador de OKF lo detecta. Conviene hacer que el checker propio falle ante números duplicados y nombre todos los archivos implicados.
tags: [links, naming, agents, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/parallel-writers-collide-on-numbers.md
x-okfbp-source-sha256: "9a03f300375cd6cf983f763cb246dcf3f5f774b93a3ab962b63c988aa69b447a"
---

# Escritores en paralelo asignan el mismo número de secuencia a dos archivos

Los nombres de archivo numerados, como `0031-cache-policy.md`, son una convención propia, no de OKF. Cuando varios escritores eligen número a la vez, dos archivos reciben el mismo número, y nada en el formato lo detecta.

## Qué ocurrió

Nuestros registros de decisión se llaman `NNNN-short-title.md` y se citan por número en otras páginas, en mensajes de commit y en conversaciones. Varios escritores añaden registros a la vez: personas y agentes de programación que trabajan en tareas distintas en paralelo. Cada escritor listaba el directorio en su propia copia de trabajo, tomaba el número más alto y añadía uno.

Dos escritores que trabajaban al mismo tiempo veían el mismo número más alto. Como sus títulos eran distintos, sus archivos tenían nombres distintos, así que ninguna rama entró en conflicto con la otra al fusionarse. Encontramos dos registros con el mismo número, uno junto al otro.

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) no tiene motivo para objetar. El ID de un concepto es su ruta en el bundle sin `.md` (OKF v0.3 §2), y dos nombres de archivo distintos son dos conceptos distintos y válidos. La colisión existe solo en nuestra convención, que es la que usa la gente al escribir «véase la decisión 31».

Nuestra herramienta de trazabilidad, que da a los documentos IDs como `DES-0012` en una clave de extensión, tiene el mismo problema: los ID secuenciales colisionan entre ramas paralelas.

## Qué hicimos

Añadimos una comprobación a nuestro propio checker. Agrupa los archivos de cada directorio numerado por su número y falla cuando un grupo tiene más de un archivo:

```text
decisions/0031-cache-policy.md and decisions/0031-retry-budget.md: number 0031 is used twice.
Renumber the one added later to the next free number in the main branch's listing
(file name, the number in frontmatter and title, the heading, the index.md line, and references from other pages).
```

Dos detalles importan:

- **El mensaje nombra todos los archivos del grupo.** La rama que se incorpora en segundo lugar falla, sea cual sea de los dos archivos el que haya tocado. La comprobación se ejecuta de nuevo después de reubicar una rama sobre la rama principal (rebase), que es cuando el duplicado se hace visible por primera vez.
- **La corrección dice dónde buscar el siguiente número.** La causa era tomar el número de un listado local. La corrección lo toma de la rama principal.

El par existente fue barato de arreglar. Uno de los dos registros solo estaba referenciado desde su propio archivo y desde el índice, así que renumeramos ese. Si ambos hubieran estado citados, renumerar habría roto enlaces y citas, y habríamos tenido que dejar un concepto obsoleto breve en la ruta antigua, como sugiere la especificación cuando se mueve un concepto (OKF v0.3 §5.4).

Para los documentos de trazabilidad, la herramienta notifica los ID duplicados como error y puede dar un número nuevo al documento posterior.

## Qué cuesta y cuándo no conviene hacerlo

- La comprobación lee todos los directorios numerados en cada ejecución. Es un listado y una expresión regular, así que el costo es pequeño.
- Quien se incorpora en segundo lugar tiene que renombrar un archivo y corregir las referencias que lista el mensaje.
- La comprobación detecta la colisión a posteriori. Dos escritores aún pueden elegir el mismo número. Lo que cambia es que el segundo no puede fusionarlo.

Si nadie cita los archivos por número, no hacen falta números secuenciales y este problema no se aplica. Si un solo escritor añade archivos, el listado local es exacto y la colisión no puede ocurrir.

## Cómo lo sabemos

`experienced`. Encontramos un número duplicado en los registros de decisión, lo atribuimos a escritores que numeraban desde sus propias copias de trabajo y añadimos la comprobación. La documentación de la herramienta de trazabilidad describe la misma colisión entre ramas paralelas. No hemos contado cuántas veces ha saltado la comprobación desde entonces.
