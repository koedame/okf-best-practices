---
type: Pitfall
title: El frontmatter rompe las herramientas que leen las páginas como texto plano
description: Tras añadir el frontmatter de OKF, una exportación a una wiki mostró el frontmatter como texto visible, una comprobación de lectura posterior comparó contenido equivocado y falló un límite de líneas. Antes de migrar, conviene listar todas las herramientas que envían, cuentan o calculan hashes del Markdown, y eliminar o saltar el frontmatter en ellas.
tags: [adoption, frontmatter, exports]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/frontmatter-breaks-exports.md
x-okfbp-source-sha256: "70bac6ebd4baebafc6ce9414303978c8b6edaa12b6d19b42c03742968c4ed8f2"
---

# El frontmatter rompe las herramientas que leen las páginas como texto plano

Añadir frontmatter de OKF cambia las primeras líneas de cada archivo. Cualquier herramienta que envíe, cuente o calcule el hash del archivo como texto plano ve ahora también esas líneas. Conviene encontrar esas herramientas antes de migrar y hacer que cada una elimine o salte el frontmatter.

## Qué ocurrió

Durante la semana de la migración surgieron tres problemas, cada uno en una herramienta que no tenía nada que ver con OKF.

**Una exportación a una wiki mostraba el frontmatter.** Algunas páginas se publicaban también en una wiki mediante un script que enviaba el archivo Markdown tal cual. Después de añadir `type`, `title` y `description`, la página de la wiki empezaba con una línea horizontal seguida de las líneas del frontmatter como texto visible. El `---` de apertura se mostraba como una línea. El script también releía la página tras enviarla para confirmar la subida, y esa comprobación pasó a comparar la wiki con el archivo con frontmatter, así que comprobaba lo que no debía.

**Un límite de tamaño contaba el frontmatter.** Una comprobación mantenía una página de entrada por debajo de un número máximo de líneas. El nuevo frontmatter hizo que la página superara el límite, aunque el cuerpo no había cambiado.

**Cambiaron las entradas con hash.** Un conjunto de textos de tareas de un benchmark estaba fijado por un hash de los bytes del archivo, de modo que una versión dada del benchmark usaba siempre exactamente la misma entrada. Añadir frontmatter habría producido hashes nuevos y una entrada distinta sin que nadie hubiera decidido cambiar el benchmark. Esto surgió durante la migración, y esos archivos se quedaron sin frontmatter; véase [Las exclusiones necesitan motivos](exclusions-need-reasons.md).

## Qué hicimos

**Eliminar antes de enviar.** Todo script que envía Markdown a otro sitio quita primero el frontmatter. La especificación define exactamente dónde está: la primera línea del archivo es exactamente `---`, y el frontmatter termina en la siguiente línea que es exactamente `---` ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Eso convierte la eliminación en una función pequeña y exacta, en lugar de una conjetura:

```
def without_frontmatter(text):
    lines = text.split("\n")
    if not lines or lines[0] != "---":
        return text                     # no frontmatter
    for i in range(1, len(lines)):
        if lines[i] == "---":
            body = lines[i + 1:]
            while body and body[0] == "":
                body = body[1:]         # drop blank lines after the block
            return "\n".join(body)
    return text                         # unclosed block: leave the file alone
```

La comprobación de lectura posterior compara la wiki con el texto sin frontmatter, el mismo texto que se envió.

**Contar el cuerpo.** Los límites de tamaño de las páginas cuentan las líneas posteriores al frontmatter. Un límite existe para mantener corta la parte legible; el frontmatter no forma parte de lo que lee una persona.

**Mantener fuera las entradas con hash.** Los archivos cuyos bytes están fijados se quedan sin frontmatter, anotados en la tabla de exclusiones con su motivo.

## Qué cuesta, y cómo evitarlo

Antes de añadir frontmatter a las páginas existentes, conviene buscar todas las herramientas que las leen como texto. En nuestro caso se repartían en tres grupos:

| La herramienta... | Riesgo | Solución |
|---|---|---|
| envía el archivo a otro sitio (wiki, chat, generador de sitios sin soporte de frontmatter) | El frontmatter se muestra como texto | Eliminarlo antes de enviar |
| cuenta líneas, bytes o palabras | Los límites fallan sin que cambie el cuerpo | Contar el cuerpo |
| calcula el hash de los bytes para fijar una versión | Aparece una versión nueva sin que nadie la pida | Excluir el archivo, o calcular el hash del cuerpo |

Cada emisor necesita un paso más, y cada emisor nuevo que alguien escriba más adelante también. Poner la función que elimina el frontmatter en un único lugar compartido, y hacer que todos los emisores la llamen, evita que se olvide la solución.

Si las páginas nunca salen del repositorio y nada las cuenta ni calcula su hash, este problema no aparecerá. Publicar en una wiki tiene otras trampas, como enlaces que solo se resuelven dentro de la wiki; véase [OKF y una wiki](../compare/okf-and-a-wiki.md).

## Cómo lo sabemos

`experienced`. Cada uno de estos problemas ocurrió, o se detectó antes de causar daño, durante una sola migración de unos cientos de páginas. No buscamos de antemano las herramientas afectadas; las encontramos cuando fallaron o cuando alguien advirtió el riesgo.
