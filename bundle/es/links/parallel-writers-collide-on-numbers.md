---
type: Pitfall
title: Escritores en paralelo asignan el mismo número de secuencia a dos archivos
description: Cuando varios escritores listan cada uno el directorio y toman el siguiente número libre, dos registros acaban con el mismo número bajo nombres de archivo distintos, y ningún validador de OKF lo detecta. Conviene hacer que el checker propio falle ante números duplicados y nombre todos los archivos implicados.
tags: [links, naming, agents, checks]
x-okfbp-nav-title: "Números de secuencia repetidos"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/parallel-writers-collide-on-numbers.md
x-okfbp-source-sha256: "98ddc34dd1423c5e98d7b77bd79fab4e3389935e4df263d4839722b05817707e"
---

# Escritores en paralelo asignan el mismo número de secuencia a dos archivos

Los nombres de archivo numerados, como `0031-cache-policy.md`, son una convención propia, no de OKF. Cuando varios escritores eligen número a la vez, dos archivos reciben el mismo número, y nada en el formato lo detecta.

## Qué ocurrió

Nuestros registros de decisión se llaman `NNNN-short-title.md` y se citan por número en otras páginas, en mensajes de commit y en conversaciones. Varios escritores añaden registros a la vez: personas y agentes de programación que trabajan en tareas distintas en paralelo. Cada escritor listaba el directorio en su propia copia de trabajo, tomaba el número más alto y le sumaba uno.

Dos escritores que trabajaban al mismo tiempo veían el mismo número más alto. Como los títulos eran distintos, los archivos tenían nombres distintos, así que las ramas se fusionaron sin conflictos. Encontramos dos registros con el mismo número, uno junto al otro.

Cuando más tarde recorrimos todo el historial de la rama principal, lo mismo había ocurrido cuatro veces, con nueve números en total:

| Dónde | Números | Cuánto duró |
|---|---|---|
| Registros de decisión, al principio | 1 | unas 10 horas |
| Registros de decisión, dos cambios integrados a la vez | 1 | el segundo escritor lo renumeró en segundos |
| Registros de decisión | 1 | unos seis meses y medio, hasta que lo encontró la comprobación descrita más abajo |
| Documentos de trazabilidad, un traslado en bloque | 6 a la vez | renumerados alrededor de un minuto después |

Lo grave es el caso duradero: durante meses nada informó de él, hasta que una comprobación fue a buscarlo.

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) no tiene motivo para objetar. El ID de un concepto es su ruta en el bundle sin `.md` (OKF v0.3 §2), y dos nombres de archivo distintos son dos conceptos distintos y válidos. La colisión existe solo en nuestra convención, que es la que usa la gente al escribir «véase la decisión 31».

Nuestra herramienta de trazabilidad, que da a los documentos ID como `DES-0012` en una clave de extensión, tiene el mismo problema: los ID secuenciales colisionan entre ramas paralelas.

## Qué hicimos

Añadimos una comprobación a nuestro propio checker. Agrupa los archivos de cada directorio numerado por su número y falla cuando un grupo tiene más de un archivo:

```text
decisions/0031-cache-policy.md and decisions/0031-retry-budget.md: number 0031 is used twice.
Renumber the one added later to the next free number in the main branch's listing
(file name, the number in frontmatter and title, the heading, the index.md line, and references from other pages).
```

Dos detalles importan:

- **El mensaje nombra todos los archivos del grupo.** Falla la rama que se incorpora en segundo lugar, sin importar cuál de los dos archivos haya tocado. La comprobación se ejecuta de nuevo después de reubicar una rama sobre la rama principal (rebase), que es cuando el duplicado se hace visible por primera vez.
- **La corrección dice dónde buscar el siguiente número.** El problema venía de tomar el número de un listado local, así que la corrección indica tomarlo del listado de la rama principal.

Arreglar el par existente costó poco. Uno de los dos registros solo se citaba en su propio archivo y en el índice, así que renumeramos ese. Si ambos hubieran estado citados, renumerar habría roto enlaces y citas, y habríamos tenido que dejar un concepto obsoleto breve en la ruta antigua, como sugiere la especificación cuando se mueve un concepto (OKF v0.3 §5.4).

Para los documentos de trazabilidad, la herramienta notifica los ID duplicados como error y puede dar un número nuevo al documento posterior.

## Qué cuesta y cuándo no conviene hacerlo

- La comprobación lee todos los directorios numerados en cada ejecución. Es un listado y una expresión regular, así que el costo es pequeño.
- Quien se incorpora en segundo lugar tiene que renombrar un archivo y corregir las referencias que lista el mensaje.
- La comprobación detecta la colisión a posteriori: dos escritores aún pueden elegir el mismo número, pero el segundo ya no puede fusionar su cambio.

Si nadie cita los archivos por número, no hacen falta números secuenciales y este problema no se aplica. Si un solo escritor añade archivos, el listado local es exacto y la colisión no puede ocurrir.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un solo repositorio. Recorrimos todos los commits de la rama principal y, para cada directorio numerado (unos 85, con unos 1200 archivos numerados hoy), anotamos cada tramo del historial en el que dos archivos compartían número. Así obtuvimos los cuatro casos de la tabla. Desde que se añadió la comprobación, ningún número de registro de decisión duplicado ha llegado a la rama principal. No pudimos contar cuántas veces la comprobación detuvo una rama antes de fusionarla, porque una comprobación fallida en una rama no deja nada en el historial, y nuestros registros de pruebas solo cubren los últimos días. En una copia del bundle, también añadimos un segundo registro con un número ya existente: el validador oficial no informó de nada, y nuestro checker falló y nombró los dos archivos. La frecuencia en cada caso depende de cuántos escritores añadan archivos numerados al mismo tiempo.
