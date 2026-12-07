---
type: Practice
title: "Registrar las páginas que se revisaron y se dejaron sin cambios"
description: "Un detector de contenido desactualizado sigue señalando una página después de que alguien decide que no necesita corrección, porque nada de lo que vigila ha cambiado. Conviene llevar un libro de contabilidad de «revisada, sin cambios» indexado por el contenido de la página y de cada dependencia, de modo que la entrada caduque sola cuando cualquiera de ellos cambie."
tags: [staleness, ledger, review]
x-okfbp-nav-title: "Registrar lo revisado y sin cambios"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/record-checked-and-unchanged.md
x-okfbp-source-sha256: "32babc91b6ffc9cd730bb2a389998648b0ca363b11d4e43013b7c4aad7b7319a"
---

# Registrar las páginas que se revisaron y se dejaron sin cambios

Cuando un revisor decide que una página señalada sigue siendo correcta, el detector no lo sabe. La página y sus dependencias están exactamente como estaban, así que la misma advertencia vuelve en la ejecución siguiente. Hay que registrar la decisión y atarla al contenido que se revisó, no a una fecha.

## Qué ocurrió

El libro de contabilidad formó parte de la evaluación semanal desde su primera semana, así que nunca funcionamos sin él. Nuestro detector de contenido desactualizado señala una página cuando cambia un archivo nombrado en su cuerpo después de la última edición de la página (véase [El contenido desactualizado se puede detectar con el historial, sin hashes en el frontmatter](staleness-from-history.md)). Una evaluación semanal lee las páginas señaladas y responde «sí, hay que corregirla» o «no, sigue siendo correcta» (véase [Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear](low-precision-means-no-blocking.md)).

Aproximadamente nueve de cada diez advertencias acaban en «no». Un «no» no cambia nada de lo que mira el detector: la página no se edita, así que su referencia no se mueve. Sin un registro, cada «no» se volvería a preguntar la semana siguiente, y el presupuesto semanal de 20 páginas se iría en páginas ya despejadas. Cuando lo contamos más tarde, 13 de las 19 páginas despejadas tres días antes habrían vuelto a ser candidatas sin el libro de contabilidad. De las otras 6, 5 ya habían cambiado y 1 no se habría señalado de todos modos.

## Qué hicimos

Llevamos un libro de contabilidad en un archivo fuera del bundle. Cada entrada guarda el contenido de la página y de cada dependencia en el momento del «no»:

```json
{
  "guides/deploy-release.md": {
    "page_hash": "3b18e512c0d4",
    "dependency_hashes": {
      "tools/release.sh": "a9c04f7e1b22",
      "settings/release.yaml": "51d2be90f7a6"
    }
  }
}
```

Una entrada silencia una advertencia solo mientras siga coincidiendo:

```text
suppressed(P) =
    ledger has an entry for P
    and content(P, now) == entry.page_hash
    and for every dependency D of P: content(D, now) == entry.dependency_hashes[D]
```

Si la página se edita, o cualquier dependencia vuelve a cambiar, la entrada deja de coincidir y la página puede volver como candidata. Nadie tiene que hacer caducar entradas a mano, y un «no» antiguo no puede ocultar un cambio más reciente.

### Por qué no usar `verified`

La especificación tiene un lugar donde registrar una comprobación: un evento `verified` con `by` y `at` (OKF v0.3 §5.2). Un evento verificado cuenta como vigente cuando su `at` es igual o posterior a `generated.at` (OKF v0.3 §5.3), y `generated.at` marca el último cambio significativo del contenido propio de la página (OKF v0.3 §5.2). Un cambio en una dependencia no mueve ninguno de los dos. Un «revisada» registrado como `verified` seguiría vigente después de que la dependencia volviera a cambiar, que es justo el caso que necesitamos detectar. Por tanto, el registro tiene que indexarse por el contenido de las dependencias, y eso no cabe en el frontmatter.

## Qué costó y cuándo no conviene hacerlo

El libro de contabilidad es estado de la herramienta y vive fuera del bundle, así que un consumidor que lea solo el bundle no ve qué páginas se revisaron. Para nosotros fue aceptable, porque el libro solo decide qué lee la evaluación semanal.

Las páginas que nombran un archivo que cambia todo el tiempo vuelven después de cada cambio, haya libro de contabilidad o no. En nuestro recuento, 17 de las 21 entradas creadas entre una y dos semanas antes ya habían caducado porque una dependencia había vuelto a cambiar, así que en la práctica una entrada ahorra alrededor de una semana de repeticiones, no más. Para esas páginas, la evaluación tiene una tercera opción además de «corregir» y «dejar»: reescribir la página para que nombre menos archivos, de modo que deje de depender de algo que no necesita seguir.

No hace falta un libro de contabilidad si el detector es lo bastante preciso como para que la mayoría de las advertencias lleven a una corrección. Entonces el libro registraría sobre todo excepciones, y un comentario breve en la incidencia puede bastar.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Lo medimos una vez, en nuestro propio repositorio, tres semanas después de poner en marcha el libro de contabilidad. Ejecutamos el detector dos veces el mismo día, con el libro y sin él, y examinamos cada entrada. El libro tenía unas 40 entradas de tres evaluaciones semanales. Sin él había unas 190 páginas candidatas; con él, 11 menos, y en otras 3 quedaban silenciadas algunas de sus dependencias. De las 19 entradas de la evaluación más reciente, de tres días antes, 13 seguían silenciando una página que de otro modo habría vuelto. De las 21 entradas de una y dos semanas antes, 17 habían caducado solas, todas porque una dependencia había vuelto a cambiar (en la mayoría, la página también se había editado). Nadie hizo caducar una entrada a mano.

Estas cifras salen de un solo repositorio en un solo momento, y dependen de la frecuencia con que cambian los archivos vigilados. El libro de contabilidad formó parte de la evaluación semanal desde la primera semana, así que no tenemos un periodo sin él con el que comparar; en su lugar, el recuento anterior compara las dos salidas del mismo día. No medimos el tiempo ni los tokens que cuesta una comprobación repetida.
