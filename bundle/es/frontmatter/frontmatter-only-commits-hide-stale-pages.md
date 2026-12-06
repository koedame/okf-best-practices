---
type: Pitfall
title: Los commits que solo cambian el frontmatter ocultan las páginas desactualizadas
description: Un detector de contenido desactualizado que fecha una página por su último commit trata como una edición el commit que añadió el frontmatter, de modo que las páginas con el cuerpo desfasado desaparecen de la lista de candidatas. Cada página debe fecharse por el último commit que cambió su cuerpo.
tags: [frontmatter, staleness, migration]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/frontmatter-only-commits-hide-stale-pages.md
x-okfbp-source-sha256: "d36646638774895be03ff9a2e9fc549c6710eb7fedacae8e309dc5d0b67c1b5d"
---

# Los commits que solo cambian el frontmatter ocultan las páginas desactualizadas

Pasar páginas a OKF implica un commit que añade frontmatter a cada página. Si el contenido desactualizado se detecta a partir del historial de git, ese commit parece una edición reciente y oculta las páginas que más importa ver. Lo previmos antes de migrar y por eso cambiamos primero el detector.

## Qué habría ocurrido

Usamos un detector de contenido desactualizado que lee el historial de git. Mira los archivos de los que habla una página y, si uno de ellos cambió después de la última edición de la página, la página pasa a ser candidata a revisión. «Última edición» significaba el commit más reciente que tocó la página.

Un commit de migración toca todas las páginas y solo cambia su frontmatter. Para el detector, cada página migrada habría pasado a ser más reciente que el código que describe. Las páginas cuyo cuerpo llevaba meses desfasado habrían salido de la lista de candidatas el día en que se migraron, y la lista se habría reducido más deprisa justo cuando cambiábamos más archivos.

![Fechar por el último cambio del cuerpo mantiene en la lista a la página desactualizada tras la migración.](frontmatter-only-commits-hide-stale-pages.svg)

## Qué hicimos

Antes de migrar ninguna página, cambiamos lo que cuenta como edición. El detector ahora fecha una página por el último commit que cambió su cuerpo, es decir, todo lo que viene después del bloque de frontmatter y de las líneas en blanco que lo siguen. Un commit que solo cambia el frontmatter se ignora.

```python
def body(text):
    # drop the frontmatter block and the blank lines right after it
    if text.startswith("---\n"):
        end = text.index("\n---\n", 4) + len("\n---\n")
        text = text[end:].lstrip("\n")
    return text

def baseline(path):
    for commit in history(path):                 # newest first
        before = body(read(path, commit.parent))
        after = body(read(path, commit))
        if before != after:
            return commit                        # last commit that changed the body
    return first_commit(path)
```

Aplicamos la misma regla al registro de las páginas que alguien comprobó y dejó sin cambios. Una entrada de ese registro sigue siendo válida mientras el cuerpo sea el mismo que cuando se comprobó, de modo que añadir frontmatter a una página comprobada no invalida la comprobación. Véase [registrar lo comprobado y sin cambios](../staleness/record-checked-and-unchanged.md).

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) aplica el mismo criterio a su propia marca de tiempo. `generated.at` marca el último cambio significativo del contenido, y los cambios de espacios en blanco o de formato y la reparación de enlaces no la actualizan (OKF v0.3 §5.2). Un commit que solo toca metadatos no es un cambio significativo de lo que dice una página.

## Qué cuesta y cuándo no se aplica

El cambio consistió en una función y sus pruebas. El efecto secundario es intencionado: un commit que reescribe una `description` o un `status` no cuenta como revisión de la página, porque el cuerpo en el que se apoya el lector no cambió.

El problema solo aparece si las páginas se fechan a partir del historial del control de versiones. Si el contenido desactualizado se marca con una fecha explícita (`stale_after`, OKF v0.3 §5.5) o con huellas digitales de los archivos que describe una página, un commit de frontmatter no mueve nada. El enfoque más amplio se describe en [el contenido desactualizado según el historial](../staleness/staleness-from-history.md).

La misma trampa vuelve cada vez que se hace un cambio masivo de metadatos: añadir etiquetas, renombrar una clave de extensión, normalizar las comillas. Una vez arreglado el fechado, todos los cambios masivos de metadatos posteriores son seguros.

## Cómo lo sabemos

Nivel de evidencia: `anticipated`. Hicimos el cambio antes de que empezara la migración, así que nunca vimos cuántas páginas habría ocultado la migración completa, y no podemos cuantificar ese costo.

Sí medimos una cosa. Al comparar el fechado antiguo y el nuevo en la rama principal de entonces, en 4 de las unas 150 páginas que seguía el detector la referencia retrocedió a un commit más antiguo. En cada caso, el commit más reciente había añadido una sola clave de metadatos a un conjunto de archivos de reglas y nada más. Es decir, los commits que solo tocaban metadatos ya desplazaban las fechas, a pequeña escala, antes de que empezara cualquier migración a OKF. No comprobamos si esas cuatro habrían cambiado la lista de candidatas. Las cifras de otros equipos dependerán de la frecuencia con que toquen metadatos y de cuántas páginas migren a la vez.
