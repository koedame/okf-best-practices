---
type: Pitfall
title: El frontmatter rompe las herramientas que leen las páginas como texto plano
description: Tras añadir el frontmatter de OKF, una exportación a una wiki mostró el frontmatter como texto visible, la comprobación que relee lo subido comparó contenido equivocado y falló un límite de líneas. Antes de migrar, conviene listar todas las herramientas que envían, cuentan o calculan hashes del Markdown, y hacer que quiten u omitan el frontmatter.
tags: [adoption, frontmatter, exports]
x-okfbp-nav-title: "Frontmatter y texto plano"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/frontmatter-breaks-exports.md
x-okfbp-source-sha256: "33e172b111c923d1853e6d7593337288c0c5b0e758669ea1637b4d9c51e18524"
---

# El frontmatter rompe las herramientas que leen las páginas como texto plano

Añadir frontmatter de OKF cambia las primeras líneas de cada archivo. Cualquier herramienta que envíe, cuente o calcule el hash del archivo como texto plano ve ahora también esas líneas. Conviene encontrar esas herramientas antes de migrar y hacer que cada una elimine o salte el frontmatter.

## Qué ocurrió

Durante la semana de la migración surgieron tres problemas, cada uno en una herramienta que no tenía nada que ver con OKF.

**Una exportación a una wiki mostraba el frontmatter.** Algunas páginas se publicaban también en una wiki mediante un script que enviaba el archivo Markdown tal cual. Después de añadir `type`, `title` y `description`, la página de la wiki empezaba con una línea horizontal seguida de las líneas del frontmatter como texto visible. El `---` de apertura se mostraba como una línea. Cuando más tarde pasamos todas las páginas por tres bibliotecas de Markdown muy usadas, las tres hicieron lo mismo, y en alrededor del 40 % de las páginas además convirtieron las claves del frontmatter en un encabezado (véase «Cómo lo sabemos»). El script también releía la página tras enviarla para confirmar la subida, y esa comprobación pasó a comparar la wiki con el archivo con frontmatter, así que comprobaba lo que no debía.

**Un límite de tamaño contaba el frontmatter.** Una comprobación mantenía una página de entrada por debajo de un número máximo de líneas. Con el nuevo frontmatter, la página superó el límite aunque el cuerpo seguía igual. La migración añadió 5 líneas a una página típica que antes no tenía frontmatter, y 3 líneas a una página que ya tenía algo, sin cambiar ni una línea del cuerpo.

**Cambiaron las entradas con hash.** Un conjunto de textos de tareas de un benchmark estaba fijado por un hash de los bytes del archivo, de modo que una versión dada del benchmark usaba siempre exactamente la misma entrada. Añadir frontmatter habría producido hashes nuevos y una entrada distinta sin que nadie hubiera decidido cambiar el benchmark. Lo vimos durante la migración y dejamos esos archivos sin frontmatter; véase [Las exclusiones necesitan motivos](exclusions-need-reasons.md).

## Qué hicimos

**Eliminar antes de enviar.** Todo script que envía Markdown a otro sitio quita primero el frontmatter. La especificación define exactamente dónde está: la primera línea del archivo es exactamente `---`, y el frontmatter termina en la siguiente línea que es exactamente `---` ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Gracias a eso, quitarlo es una función pequeña y exacta, sin conjeturas:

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

La comprobación que relee lo subido compara la wiki con el texto sin frontmatter, que es justo lo que se envió.

**Contar el cuerpo.** Los límites de tamaño de las páginas cuentan las líneas posteriores al frontmatter. El límite está para que la parte legible siga siendo corta, y el frontmatter no es lo que lee una persona.

**Mantener fuera las entradas con hash.** Los archivos cuyos bytes están fijados se quedan sin frontmatter, anotados en la tabla de exclusiones con su motivo.

## Qué cuesta y cómo evitarlo

Antes de añadir frontmatter a las páginas existentes, conviene buscar todas las herramientas que las leen como texto. En nuestro caso se repartían en tres grupos:

| La herramienta... | Riesgo | Solución |
|---|---|---|
| envía el archivo a otro sitio (wiki, chat, generador de sitios que no admite frontmatter) | El frontmatter se muestra como texto | Eliminarlo antes de enviar |
| cuenta líneas, bytes o palabras | Los límites fallan sin que cambie el cuerpo | Contar el cuerpo |
| calcula el hash de los bytes para fijar una versión | Aparece una versión nueva sin que nadie la pida | Excluir el archivo, o calcular el hash del cuerpo |

Cada script de envío necesita un paso más, y también los que alguien escriba más adelante. Si la función que quita el frontmatter está en un único lugar compartido y todos esos scripts la llaman, la solución no se olvida.

Si las páginas nunca salen del repositorio y nada las cuenta ni calcula su hash, este problema no aparecerá. Publicar en una wiki tiene otras trampas, como enlaces que solo se resuelven dentro de la wiki; véase [OKF frente a una wiki](../compare/okf-and-a-wiki.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`. Medimos el efecto en el renderizado y las líneas añadidas; los tres incidentes de arriba los anotamos según iban ocurriendo.

- **Renderizado.** Pasamos todas nuestras páginas de concepto, unas 1700, sin cambios, por tres bibliotecas de Markdown de uso general que no tratan el frontmatter. En las tres, todas las páginas (100 %) empezaban con una línea horizontal y mostraban las claves del frontmatter como texto visible. En unas 670 páginas (40 %), el `---` de cierre convertía la línea anterior en un encabezado de segundo nivel, de modo que el lector veía las claves como un título. Tras quitar el frontmatter con la función de arriba, el texto del frontmatter desapareció de todas las páginas salvo una, cuyo cuerpo trata precisamente del frontmatter y cita un ejemplo.
- **Tamaño.** En esas páginas, hoy el frontmatter ocupa una mediana de 20 líneas, el 42 % de las líneas del archivo, porque muchas páginas llevan también claves de otras herramientas. En los commits de la migración, unas 1400 páginas ganaron 3 líneas (las que ya tenían frontmatter) o, por lo general, 5 líneas (las que no tenían), no se borró ninguna línea del cuerpo y no se renombró ningún archivo. Cualquier límite contado en líneas o en bytes se mueve en esa cantidad sin ningún cambio que un lector pueda ver.
- **Hashes.** Cualquier cambio en los bytes cambia un hash de los bytes, así que no lo probamos; las entradas del benchmark quedaron fuera de la migración.

No buscamos de antemano las herramientas afectadas; las encontramos cuando fallaron o cuando alguien advirtió el riesgo. Un renderizador o una wiki que entienda el frontmatter no lo mostrará, así que conviene probar las herramientas a las que de verdad se envían las páginas.
