---
type: Practice
title: Las páginas migradas y las no migradas pueden compartir un bundle
description: Un archivo Markdown sin type no es un concepto y los consumidores lo omiten, así que un bundle a medio migrar sigue siendo conforme. Eso permite migrar poco a poco, pero la lista de excepciones tiene que estar en el checker y borrarse cuando termine la migración.
tags: [adoption, migration, conformance]
x-okfbp-nav-title: "Bundles con páginas migradas y no"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/mixed-bundles-are-valid.md
x-okfbp-source-sha256: "a5186b75232d79e822f7d0c9118f11357286452f93a7611d07f63e8a56959816"
---

# Las páginas migradas y las no migradas pueden compartir un bundle

No hace falta terminar una migración para que un directorio sea un bundle. Un archivo `.md` sin un `type` no vacío no es un concepto: los consumidores lo omiten y no afecta a la conformidad ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Las páginas antiguas y las nuevas pueden convivir todo el tiempo que dure la migración.

## Qué ocurrió

Convertimos cada directorio de documentación en un bundle el primer día, cuando unas 360 de sus páginas aún no tenían frontmatter de OKF. No se rompió nada. La regla con la que la especificación decide qué es un concepto se dirige a los consumidores: el archivo debe terminar en `.md`, no ser un nombre reservado y tener frontmatter con un `type` no vacío (OKF v0.3 §3.2). Todo lo demás se omite. Un bundle es conforme cuando el frontmatter de cada archivo `.md` se interpreta como un mapeo de YAML y los archivos reservados cumplen sus reglas (OKF v0.3 §11). Una página sin migrar y sin frontmatter cumple ambas cosas.

La misma regla explica por qué un `README.md` o un archivo de instrucciones para agentes pueden estar dentro de un bundle sin frontmatter.

## Qué hicimos

La especificación permite que una página no tenga `type`. Nuestras propias reglas no: después de la migración, cada página tenía que llevar `type`, `title` y `description`. Durante la migración hacían falta las dos cosas a la vez, así que el checker leía un archivo de pendientes y eximía las páginas que figuraban en él.

```
for page in bundle.markdown_files():
    if page.path matches any line in backlog:
        continue                      # allowed to lack frontmatter until migrated
    require(page.frontmatter, "type", "title", "description")
    require(page is linked from an index.md)
```

Hubo dos detalles importantes.

**Una línea con comodín para el trabajo en curso.** Mientras migrábamos una colección de unas 1000 fichas de referencia, otras tareas que se ejecutaban en paralelo la iban ampliando. Listar cada ficha habría chocado con esas tareas. En su lugar permitimos una línea con un patrón:

```
reference-cards/cards/*.md
```

Cualquier ficha que coincidiera con ella pasaba sin `type`. Cuando todas tenían uno, borramos la línea y las fichas quedaron sujetas a la comprobación completa ese mismo día. Fue la única línea con patrón que tuvo nunca la lista de pendientes.

**Eliminar la vía de escape.** Borramos juntas tres cosas: el archivo de pendientes, el código que lo leía y el comando auxiliar que sacaba una página de él. Una lista de pendientes que sobrevive a la migración se convierte en el lugar al que van las páginas nuevas para evitar las reglas. Sin ese código, una página nueva sin frontmatter falla la comprobación.

No las borramos cuando la lista de pendientes llegó a cero por primera vez. Unas 3,5 horas después se incorporó otro directorio al bundle y el archivo volvió a llenarse, con 26 líneas: una línea con patrón para unas 1000 fichas de referencia y 25 líneas para otras páginas. Las 25 páginas estuvieron listas en unos 40 minutos y las fichas, unos 35 minutos después. La línea con patrón había estado ahí 1 hora y 13 minutos. Borramos el mecanismo unos 20 minutos más tarde, unas 5 horas después del primer cero. Fue un solo commit: 8 archivos, unas 20 líneas añadidas y unas 350 eliminadas, entre ellas unas 150 líneas del checker y unas 180 de sus pruebas. La lista de pendientes fue una excepción segura solo mientras pensábamos mover algo. El día de borrarla es el día en que todos los lugares que se pensaba mover están terminados, no el primer día en que la lista queda vacía. No podemos decir si borrar el archivo en el primer cero nos habría costado algo, porque no lo hicimos.

## Qué costó y cuándo no conviene hacerlo

- **Las páginas sin migrar son invisibles para los consumidores de OKF.** Un agente o una herramienta que lea el bundle como OKF no las ve como conceptos y no las encontrará a través del índice hasta que se muevan. Durante nuestra migración de seis días, los índices estuvieron incompletos. Si un consumidor necesita ya el conjunto completo, conviene migrar antes de apuntarlo al bundle.
- **El validador avisará.** Un validador DEBERÍA emitir una advertencia sobre los archivos `.md` sin `type` (OKF v0.3 §3.2), así que cabe esperar una advertencia por cada página sin migrar hasta terminar. Los archivos que nunca tendrán frontmatter van en una tabla aparte con motivos; véase [Las exclusiones necesitan motivos](exclusions-need-reasons.md).
- **Los comodines esconden rezagados.** Una línea con un patrón exime archivos que no se pretendía eximir. Solo conviene usarla para un directorio que está cambiando activamente, y quitarla en cuanto ese directorio esté terminado.

## Cómo lo sabemos

Nivel de evidencia: `measured`, sobre una copia de nuestra documentación: 11 bundles con unos 1700 conceptos. Quitamos el frontmatter a un 0, 10, 25, 50, 90 y 100 % de los conceptos, elegidos al azar, con tres selecciones aleatorias distintas en cada nivel, y ejecutamos tres programas sobre cada copia: el validador oficial, el script de listado de conceptos publicado junto a él y nuestro checker.

| Páginas sin frontmatter | Validador oficial: errores | Validador oficial: advertencias por falta de `type` | Conceptos listados por el script de escaneo publicado con la especificación | Nuestro checker sin lista de pendientes | Nuestro checker con las páginas despojadas en la lista de pendientes |
|---|---|---|---|---|---|
| 0 % | 0 | unas 340 (archivos excluidos a propósito) | unos 1700 | 0 | 0 |
| 10 % | 0 | unas 340 + 1 por página despojada | unos 1500 | 1 por página despojada | 0 |
| 50 % | 0 | unas 340 + 1 por página despojada | unos 840 | 1 por página despojada | 0 |
| 100 % | 0 | unas 340 + 1 por página despojada | 0 | 1 por página despojada | 0 |

Los niveles del 25 % y del 90 % siguieron el mismo patrón, y las tres selecciones aleatorias dieron recuentos idénticos en todos los niveles. Los bundles siguieron siendo conformes en todos los niveles, como establecen OKF v0.3 §3.2 y §11. El script de listado listó menos conceptos, y gracias a la lista de pendientes nuestras propias reglas no fallaron en cada página sin migrar.

El resto sale del historial de nuestro archivo de pendientes: unas 360 entradas el día en que decidimos, cero seis días después, unas 1400 páginas incluidas las fichas de referencia, y una línea con patrón. Estas cifras corresponden a nuestros bundles y a una versión de las herramientas oficiales; otro validador puede redactar o contar sus advertencias de otra manera. La migración en sí se describe en [Migrar un directorio cada vez](migrate-one-directory-at-a-time.md). El nuevo llenado de la lista de pendientes y su eliminación salen de los commits que tocaron el archivo de pendientes, en los que contamos sus líneas, y del commit que borró el mecanismo.
