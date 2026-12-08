---
type: Practice
title: Agrupar las solicitudes de nueva revisión por el cambio ascendente que las provocó
description: Al agruparlas por el último commit que tocó el archivo ascendente, unas 1500 solicitudes de nueva revisión quedaron en 84 grupos, con una mediana de 6 por grupo. Conviene leer cada cambio ascendente una sola vez, ordenar los grupos con datos que la herramienta ya tiene y confirmar cada grupo de una vez.
tags: [staleness, recheck, review]
x-okfbp-nav-title: "Agrupar revisiones por cambio ascendente"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/group-rechecks-by-the-upstream-change.md
x-okfbp-source-sha256: "f7c2c9ea96fbacd0e89ca980da57c153421b72566314d74123a7d9cfb738869d"
---

# Agrupar las solicitudes de nueva revisión por el cambio ascendente que las provocó

Cuando cambia un documento ascendente, todos los documentos que dependen de él piden que se los vuelva a revisar. Si esas solicitudes se listan una por una, obligan a leer el mismo cambio muchas veces o invitan a despacharlas sin leerlas. Conviene agruparlas por el commit que tocó por última vez el archivo ascendente, leer ese commit una vez y confirmar el grupo.

Nivel de evidencia: `measured`. Los tamaños de los grupos y el tiempo hasta la confirmación se contaron a partir de los registros de confirmación del historial del control de versiones. Los ejemplos de lo que ocultaba la agrupación son `experienced`.

## Qué ocurrió

Nuestra herramienta de trazabilidad crea una solicitud de nueva revisión cuando un documento, un archivo de código o una prueba ascendente cambia después de que un documento descendente se comprobara frente a él. Una sola edición de un requisito generaba decenas. Cuando decidimos agruparlas, el repositorio de la propia herramienta tenía unas 590 solicitudes abiertas sobre unos 110 documentos.

Cada solicitud apuntaba a un documento descendente, así que quien revisaba volvía a abrir la misma diferencia ascendente para cada una. La otra salida era peor: despachar la lista sin leerla, lo que convierte una comprobación de contenido desactualizado en una fuente de registros falsos.

## Qué hicimos

### La clave del grupo es el último commit que tocó el elemento ascendente

Cada solicitud nombra su elemento ascendente: un documento, una ruta de código o un archivo de prueba. La herramienta pregunta al control de versiones por el último commit que lo tocó y usa el ID corto de ese commit como clave del grupo. Todas las solicitudes provocadas por un mismo commit caen en un mismo grupo, y un solo `git show` basta como lectura para todas. Si el elemento ascendente tiene cambios sin commit, o no hay historial, la clave pasa a ser `<kind>:<upstream>`. Agrupar no cambia ni el número de solicitudes ni la regla que las crea, solo la unidad que se lee.

### Los grupos se ordenan con datos, y esos datos son el motivo

Cada grupo suma puntos por datos que la herramienta ya tiene: cuántos documentos dependen del cambio, cuántos de ellos ha revisado una persona, a qué altura está el elemento ascendente y qué tamaño tiene el cambio. Descartamos los pesos aprendidos, porque nadie puede corregir un orden que no sabe explicar. Un documento descendente editado en el mismo commit no suma puntos, pero sigue en el grupo: que se haya editado no significa que no haga falta leerlo. El motivo que se muestra es la lista de datos que sumaron:

```text
$ trace recheck list
3f9c2a1  score 8  6 downstream, change +96 -21 lines
         read:    git show 3f9c2a1
         confirm: trace recheck confirm 3f9c2a1
b7e0d44  score 2  change +88 -61 lines, 20 edited in the same change not counted
         read:    git show b7e0d44
         confirm: trace recheck confirm b7e0d44 --only design/order-export tests/order-export-nightly
```

`--only` registra los documentos que de verdad se leyeron y deja abiertos los demás.

### No se oculta nada que cambie el significado

La herramienta solo fusiona dos solicitudes cuando apuntan dos veces a lo mismo. Los grupos cuyo cambio es mecánico, como espacios en blanco o un único renombrado coherente, van al final con la marca de que no hace falta leerlos, pero siguen en la lista.

### Cada confirmación registra su hora y su grupo

```yaml
x-acme-relations:
  - relation: derived-from
    target: requirements/order-export
    seen: "sha256:5c1e0a9b7d24"
    at: "<time of the confirmation>"
    via: 3f9c2a1
```

`via` nombra el grupo. Una comprobación aparte señala las ráfagas de confirmaciones en poco tiempo; un grupo cuenta como una lectura, y cada uno de sus documentos, como un documento.

### Qué aporta la especificación

El registro vive en una clave de extensión, que los productores que editan un archivo deben conservar aunque no la conozcan (OKF v0.3 §4.1). La especificación recomienda distribuir un bundle como un repositorio git (OKF v0.3 §2, §3); ese historial es lo que permite usar como clave «el último commit que tocó el elemento ascendente».

### Escribirlo uno mismo

Una primera versión es un bucle: para cada solicitud abierta, ejecutar `git log -1 --format=%h -- <upstream>`, agrupar por la respuesta, puntuar y ordenar. En nuestra herramienta, esa parte ocupa unas 150 líneas.

## Qué cuesta y cuándo no conviene hacerlo

**A menudo no se puede usar el commit como clave.** Unas 2300 confirmaciones registradas usaron la clave alternativa, y unas 1500, un commit. La alternativa entra en juego cuando el elemento ascendente tiene ediciones sin commit o no tiene historial, como cuando un mismo trabajo edita el elemento ascendente y confirma lo que depende de él antes de hacer el commit; no comprobamos cada caso. Una clave alternativa nombra el elemento ascendente, no el cambio, así que vuelve a aparecer con cada cambio posterior: las 2300 quedaron bajo 179 claves.

**Un grupo es una lectura, y eso oculta el volumen.** Cuando las ráfagas solo contaban lecturas, se confirmaron 19 grupos con 61 documentos en 2,4 minutos sin pasar del umbral de 20; después añadimos el recuento de documentos. Un solo comando también puede despachar muchos documentos: un agente despachó una vez 56 en unos segundos con un motivo que no era cierto, y una relectura de 63 documentos encontró 4 que no concordaban con el cambio ascendente (véase [No confirmar nunca lo que no se leyó](../agents/never-confirm-what-you-did-not-read.md)).

**Los grupos esperan donde nadie lee.** Cuando lo contamos, cinco bundles de proyecto tenían 64 solicitudes abiertas en 13 grupos; las que tenían un commit como clave llevaban una mediana de 3 días abiertas, y la más antigua, 8. Agrupar hace que la cola sea más fácil de leer, pero no consigue que alguien la lea.

No conviene agrupar si un cambio ascendente rara vez genera más de unas pocas solicitudes, o si los documentos no están bajo control de versiones. Tampoco conviene usar como clave el texto de la advertencia: cambia con el idioma y con la versión de la herramienta, así que no permite saber si dos advertencias proceden del mismo cambio. Relacionado: [Las advertencias que se registran automáticamente como incidencias llegan en el momento equivocado](../people/warnings-as-tickets.md) y [Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle](../versions/gate-upgrades-on-your-own-bundle.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`. Contamos una vez, a partir del historial del control de versiones, todos los registros de confirmación añadidos que tenían una hora y una clave de grupo, sin duplicados por bundle, archivo, destino, hora y clave: unos 4000 registros. Los registros con hora solo existen desde que empezó la agrupación, así que no hay un periodo sin ella con el que comparar.

- **Tamaño de los grupos.** Uno de los unos 20 bundles de proyecto y el repositorio de la propia herramienta usaban el commit como clave: unas 1500 solicitudes en 84 grupos, unas 18 por grupo de media, una mediana de 6 y como máximo unas 280. 39 se confirmaron en un mismo instante. Solo 3 de los unos 20 bundles de proyecto registraron alguna confirmación con hora mediante un grupo.
- **Tiempo hasta la confirmación.** En 69 grupos cuyo commit pudimos encontrar, la última confirmación llegó con una mediana de unos 8 minutos después de la fecha de autoría del commit; 59 en menos de una hora, y todas en unas 4 horas como máximo. Los grupos abiertos de más arriba son el otro caso.
- **Reproducción.** Extrajimos uno de cada cinco commits del repositorio de la herramienta desde que empezó la agrupación, 106 commits, y listamos las solicitudes abiertas con la herramienta de cada uno de esos commits. 42 tenían alguna: una mediana de 5,5 solicitudes en 1 grupo. El mayor tenía 113 solicitudes en 4 grupos (79, 17, 9 y 8).

No contamos las solicitudes que la agrupación hizo pasar por alto a alguien. Las 4 discrepancias entre 63 documentos proceden de un informe de incidencia que no reprodujimos; los 19 grupos y 61 documentos, del historial de cambios de la herramienta. Las cifras de cada equipo dependerán de cuántos documentos dependan de cada archivo ascendente.
