---
type: Practice
title: Las páginas migradas y las no migradas pueden compartir un bundle
description: Un archivo Markdown sin type no es un concepto y los consumidores lo omiten, así que un bundle a medio migrar sigue siendo conforme. Eso permite migrar poco a poco, pero la lista de excepciones debe vivir en el checker y borrarse cuando termine la migración.
tags: [adoption, migration, conformance]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/mixed-bundles-are-valid.md
x-okfbp-source-sha256: "ffe46c587731ef7cb0d03bfc9c7ae6c16b34169d21b5717b70db4bc3194496e0"
---

# Las páginas migradas y las no migradas pueden compartir un bundle

No hace falta terminar una migración para que un directorio sea un bundle. Un archivo `.md` sin un `type` no vacío no es un concepto: los consumidores lo omiten y no afecta a la conformidad ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Las páginas antiguas y las nuevas pueden convivir todo el tiempo que dure la migración.

## Qué ocurrió

Convertimos cada directorio de documentación en un bundle el primer día, cuando unas 360 de sus páginas aún no tenían frontmatter de OKF. No se rompió nada. La regla de la especificación sobre qué cuenta como concepto es una regla de los consumidores: el archivo debe terminar en `.md`, no ser un nombre reservado y tener frontmatter con un `type` no vacío (OKF v0.3 §3.2). Todo lo demás se omite. Un bundle es conforme cuando el frontmatter de cada archivo `.md` se interpreta como un mapeo de YAML y los archivos reservados cumplen sus reglas (OKF v0.3 §11). Una página sin migrar y sin frontmatter cumple ambas cosas.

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

Cualquier ficha que coincidiera con ella pasaba sin `type`. Cuando todas tenían uno, borramos la línea y las fichas quedaron sujetas a la comprobación completa ese mismo día.

**Eliminar la vía de escape.** Cuando la lista de pendientes llegó a cero, borramos el archivo, el código que lo leía y el comando auxiliar que sacaba una página de él. Una lista de pendientes que sobrevive a la migración se convierte en el lugar al que van las páginas nuevas para evitar las reglas. Sin ese código, una página nueva sin frontmatter falla la comprobación.

## Qué costó y cuándo no conviene hacerlo

- **Las páginas sin migrar son invisibles para los consumidores de OKF.** Un agente o una herramienta que lea el bundle como OKF no las ve como conceptos y no las encontrará a través del índice hasta que se muevan. Durante nuestra migración de seis días, los índices estuvieron incompletos. Si un consumidor necesita ya el conjunto completo, conviene migrar antes de apuntarlo al bundle.
- **El validador avisará.** Un validador DEBERÍA emitir una advertencia sobre los archivos `.md` sin `type` (OKF v0.3 §3.2), así que cabe esperar una advertencia por cada página sin migrar hasta terminar. Los archivos que nunca tendrán frontmatter van en una tabla aparte con motivos; véase [Las exclusiones necesitan motivos](exclusions-need-reasons.md).
- **Los comodines esconden rezagados.** Una línea con un patrón exime archivos que no se pretendía eximir. Solo conviene usarla para un directorio que está cambiando activamente, y quitarla en cuanto ese directorio esté terminado.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Mantuvimos bundles mixtos durante seis días en varios directorios y unas 1400 páginas, incluidas las fichas de referencia, con el checker ejecutándose en cada cambio. El comportamiento de los archivos sin tipo está recogido en la especificación (OKF v0.3 §3.2, §11); nuestra experiencia coincidió con ella. La migración en sí se describe en [Migrar un directorio cada vez](migrate-one-directory-at-a-time.md).
