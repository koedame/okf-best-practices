---
type: Practice
title: Comprobar que cada concepto sea accesible desde un índice e imprimir la línea que falta
description: La especificación no exige un índice, pero una página a la que ningún índice enlaza es una página que los lectores no encuentran. Conviene comprobar que todo sea accesible desde el índice raíz y que la comprobación imprima la línea exacta que hay que añadir y el archivo de índice donde va.
tags: [index, checks, agents]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/every-concept-reachable-from-an-index.md
x-okfbp-source-sha256: "1192b8c5ed849a3d86253e557fd009dcdf48c5b567a66334f9a47abc5d574883"
---

# Comprobar que cada concepto sea accesible desde un índice e imprimir la línea que falta

Un lector que empieza en el `index.md` raíz de un bundle solo ve las páginas a las que enlazan los índices. Convertimos «cada concepto es accesible desde el índice raíz» en una comprobación. Cuando una página no es accesible, la comprobación imprime la línea que lo arregla, de modo que quien escribe la copia en lugar de redactarla.

## Qué deja la especificación a criterio de cada equipo

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) deja los índices como opcionales. Un `index.md` PUEDE estar en cualquier nivel del bundle, y un productor puede generarlo (OKF v0.3 §8). Un consumidor NO DEBE rechazar un bundle porque falte un `index.md`, y puede construir uno por su cuenta (OKF v0.3 §8, §11). Por tanto, la accesibilidad no es una regla de conformidad. Es una regla que se añade porque los lectores, personas y agentes, empiezan por el índice.

## Qué ocurrió

Muchas de nuestras páginas las escriben o las editan agentes de programación. Los errores que seguían apareciendo eran pequeños y mecánicos: una página nueva sin ninguna línea en ningún índice, un `type` fuera de nuestro vocabulario, una ruta relativa escrita desde el directorio equivocado. La regla estaba escrita («añadir la página al índice»). Las reglas escritas no siempre se leen en el momento en que importan, y una línea de índice ausente no rompe nada visible, así que nadie lo notaba hasta que alguien buscaba la página.

Antes de la comprobación, nuestras guías prácticas no tenían archivo de índice. El punto de entrada era una tabla de referencia en las instrucciones que se cargan siempre. De unas 150 guías prácticas, unas 60 figuraban en esa tabla, y 5 (el 3 %) no figuraban en ningún otro archivo. Esas 5 solo se podían encontrar buscándolas.

## Qué hicimos

El checker parte del `index.md` raíz del bundle, sigue los enlaces de los archivos de índice y marca cada concepto al que llega. Para cada concepto al que no llega, busca el `index.md` más cercano subiendo desde el directorio de la página e imprime la línea que hay que añadir allí. La línea se construye con el `title` y la `description` de la propia página, en la forma que la especificación da para los elementos de índice (OKF v0.3 §8).

```text
cards/retry-with-jitter.md: not reachable from index.md. Add this line to cards/index.md:
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay so that clients that failed together do not retry together.
```

En pseudocódigo:

```python
reached = follow_index_links(bundle / "index.md")    # root index, then each index it links to
for page in concepts(bundle):
    if page in reached:
        continue
    index = nearest_index(page)                       # first index.md walking up from the page
    target = relpath(page, index.parent)
    print(f"{page}: not reachable from index.md. Add this line to {index}:")
    print(f"* [{page.title}]({target}) - {page.description}")
```

El índice más cercano importa en un bundle grande. Una ficha pertenece al índice de fichas, no al índice raíz junto a los encabezados de sección. Al imprimir el destino, quien escribe se ahorra una segunda decisión en la que, de otro modo, rara vez acertaría.

La misma comprobación falla ante los demás problemas de índice que vimos:

- un enlace de un índice que apunta a un archivo que no existe
- un bundle sin `index.md` raíz
- un `index.md` raíz sin `okf_version`, que la especificación dice que los productores DEBERÍAN incluir (OKF v0.3 §8.1)
- un `index.md` por debajo de la raíz que tiene frontmatter, que la especificación reserva para la raíz (OKF v0.3 §8)

Desde que empezó la comprobación, se han añadido a mano unas 100 páginas a los bundles comprobados, en unos 85 commits. Otro lote de unas 130 páginas generadas llegó en un solo commit; lo contamos aparte.

- 95 de las páginas añadidas a mano (el 98 %) quedaron enlazadas desde un índice en el mismo commit que las añadió, todas desde el índice más cercano, como pide la comprobación.
- Las otras 2 quedaron enlazadas en el commit siguiente, menos de un minuto después.
- 66 de esas 95 líneas de índice (el 69 %) eran exactamente la línea que imprime la comprobación. En las otras 29, quien escribía había acortado o reformulado la descripción (18), el título (1) o ambos (10). Esas líneas también pasan, porque la comprobación pide un enlace, no el texto impreso.

Hoy la comprobación no informa de ninguna página inaccesible en ningún bundle comprobado.

La regla que siguen quienes escriben cuando la comprobación los detiene es una tabla con los mismos mensajes y las mismas correcciones, de modo que la comprobación y el texto nunca discrepan. Véanse [dejar que el checker imprima la línea exacta que hay que añadir](../agents/let-the-checker-write-the-line.md) y [hacer cumplir el formato con comprobaciones, no con una regla escrita](../checks/enforce-with-checks-not-prose.md).

## Qué cuesta y cuándo no conviene hacerlo

Cada página nueva cuesta una línea de índice, y cada página eliminada, un borrado. La comprobación lee todas las páginas de todos los bundles, así que su velocidad importa cuando hay miles de archivos; véase [un checker se ejecuta mucho más a menudo de lo que parece, así que conviene hacerlo rápido](../checks/make-the-checker-fast.md). La calidad de la línea impresa depende de la `description` de la página, que es una de las razones por las que la exigimos; véase [exigir title y description, no solo type](../frontmatter/require-three-keys.md).

Si los índices se generan a partir del frontmatter, algo que la especificación permite (OKF v0.3 §8), todas las páginas son accesibles por construcción y esta comprobación no hace falta. En ese caso, conviene generarlos.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en el historial de versiones de un repositorio que mantiene un equipo pequeño.

- Antes: las guías prácticas en la versión inmediatamente anterior a la comprobación, unas 150, y si el nombre de archivo de cada una aparecía en la tabla de entrada o en algún otro archivo Markdown. Un solo recuento.
- Después: todas las páginas añadidas a un bundle comprobado desde que empezó la comprobación, unas 230, y si el mismo commit añadió una línea de índice que las enlaza. Consideramos accesible una página cuando algún archivo de índice del bundle la enlaza, sin seguir la cadena de índices desde la raíz. Comparamos cada línea de índice con la línea que la comprobación habría impreso en ese commit. Una sola pasada por el historial.

No pudimos contar con qué frecuencia la comprobación detuvo a quien escribía antes de un commit. La comprobación se ejecuta antes de confirmar un cambio, y esas ejecuciones no dejan registro. Por eso las cifras muestran el resultado con la comprobación en marcha, no cuántos errores atrapó. Las cifras de «antes» proceden de una organización distinta, una tabla en lugar de archivos de índice, así que no son una comparación controlada. No hemos medido si los lectores encuentran las páginas más a menudo. Los demás errores enumerados arriba, como un tipo fuera del vocabulario, no se cuentan en esta página.
