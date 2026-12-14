---
type: Pitfall
title: Cargar el frontmatter y volver a escribirlo reescribe claves que no se tocaron
description: Al añadir una clave cargando el frontmatter de una página con una biblioteca de YAML y volviéndolo a volcar, cambiaron las comillas, el ajuste de línea o el orden de otras claves en las 158 páginas que probamos, y las bibliotecas de YAML 1.1 cambiaron además las marcas de tiempo, yes y no, y los números con ceros a la izquierda. Para cambiar una clave, se inserta o se reemplaza esa línea; una API de ida y vuelta de YAML 1.2 conservó los valores, pero no los bytes.
tags: [frontmatter, yaml, timestamps, tools, measurement]
x-okfbp-nav-title: "La ida y vuelta reescribe otras claves"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/yaml-round-trips-rewrite-untouched-keys.md
x-okfbp-source-sha256: "29d024f37c68eb042e7f518e6d088e905dd6dfdcfdd9d43ea8ae74eb86f85968"
---

# Cargar el frontmatter y volver a escribirlo reescribe claves que no se tocaron

Un script que carga el frontmatter de una página en un diccionario, cambia una clave y vuelve a volcar el diccionario reescribe por el camino todas las demás claves. Algunas bibliotecas cambian solo la forma en que se escriben los valores; otras cambian los propios valores, y unas pocas escriben las marcas de tiempo en una forma que la especificación no permite.

## Qué ocurrió

El commit [3dc3029](https://github.com/open-knowledge-format/open-knowledge-format/commit/3dc3029) del repositorio de OKF registra un error en el código Python de la implementación de referencia. PyYAML sigue YAML 1.1, así que `safe_load` convertía las marcas de tiempo en objetos date y datetime, y `safe_dump` volvía a escribir `generated.at` como `2026-06-30 14:00:00+00:00`. Esa forma lleva un espacio y no lleva `T`, de modo que no es ninguna de las dos formas de marca de tiempo que permite la especificación (OKF v0.3 §5).

La corrección impidió que el cargador resolviera las marcas de tiempo, así que cada valor sigue siendo la cadena que escribió su autor. Un commit posterior, [56e30af](https://github.com/open-knowledge-format/open-knowledge-format/commit/56e30af), tuvo que conservar al reescribir las comillas originales de cada marca de tiempo, porque la reescritura seguía produciendo diffs que solo añadían o quitaban comillas. Un tercer commit, [f07e001](https://github.com/open-knowledge-format/open-knowledge-format/commit/f07e001), convirtió en listas las cadenas de `tags` separadas por comas, porque un valor escalar de `tags` es una sola etiqueta (OKF v0.3 §11.2).

La especificación ya pide lo contrario de una reescritura completa: un productor que modifica un archivo existente no debería volver a serializar los valores que no cambió (OKF v0.3 §4), y debe conservar las claves que no conoce (OKF v0.3 §4.1). Quisimos saber cuánto se aleja de eso cada biblioteca habitual. Para ello añadimos una clave a tres conjuntos de páginas con cinco bibliotecas de YAML, con varias de sus configuraciones e insertando sin más la línea, y comparamos todas las demás claves antes y después.

## Por qué ocurre

**Una biblioteca conserva los datos, no el texto.** Al cargar, `"0.3"` y `'0.3'` pasan a ser la misma cadena, y los comentarios se pierden. Al volcar, cada valor se escribe con el estilo propio de la biblioteca: sus comillas, su ancho de línea, su estilo de listas y, en el caso de PyYAML por defecto, las claves en orden alfabético. Nada en el diccionario registra cómo era el archivo.

**YAML 1.1 lee más escalares planos como valores que no son cadenas.** El frontmatter de OKF debe analizarse como YAML 1.2 con el esquema core (OKF v0.3 §4). Las bibliotecas de YAML 1.1 también resuelven las marcas de tiempo, leen `yes`, `no`, `on` y `off` como booleanos, `0012` como el número octal 10 y `12:30` como 750, un número en base 60. Cuando una biblioteca así vuelve a escribir el valor, escribe `true`, `10` o `750`, y un lector de YAML 1.2 obtiene entonces un valor distinto del que escribió el autor. [Lo que el frontmatter no pudo hacer por sí solo](../limits/what-yaml-alone-cannot-do.md) mide cuánto discrepan los lectores en esos valores; un escritor va un paso más allá y guarda en el archivo la respuesta de un lector.

**Las marcas de tiempo vuelven en el formato de la biblioteca.** Una biblioteca que convierte una marca de tiempo en un objeto de fecha la vuelve a formatear al escribir. PyYAML 6.0.4 escribió `2026-06-30 14:00:00+00:00`, Psych 5.5.0 de Ruby escribió `2026-06-30 14:00:00.000000000 Z` y gray-matter 1.0.0 escribió `2026-06-30T14:00:00.000Z`. Una fecha y hora con `+09:00` volvió de gray-matter como `05:00:00.000Z`, el mismo instante escrito en UTC.

**Un escritor de YAML 1.2 puede romper a los lectores de YAML 1.1.** La biblioteca `yaml` 2.9.1 quita las comillas que YAML 1.2 no necesita. En 44 de las 59 páginas de ejemplo las quitó de valores como las marcas de tiempo, que un lector de YAML 1.1 como PyYAML carga luego como otro tipo.

## Qué medimos

Cada escritor cargó el frontmatter, añadió `x-acme-reviewed: done` y volvió a escribir la página. Después analizamos las dos versiones con el esquema core de YAML 1.2 y comparamos cada clave que ya estaba antes. «Valor cambiado» significa que el valor analizado o su tipo difiere. «Texto cambiado» significa que el valor es el mismo, pero las líneas de la clave difieren.

Usamos tres conjuntos de páginas. Las 158 páginas en inglés de esta guía que tienen frontmatter contienen 1082 claves, sin marcas de tiempo ni comentarios. Las 59 páginas de ejemplo de los directorios `bundles/` y `skills/` del repositorio de OKF contienen 417 claves y 79 marcas de tiempo. Una página inventada contiene 39 claves construidas para caer en trampas conocidas, y dos comentarios.

| Escritor, configuración por defecto | Páginas de la guía en las que solo cambió la línea nueva | Páginas de ejemplo con un valor cambiado | Marcas de tiempo que ya no tienen una forma del §5 | Claves trampa con un valor cambiado | Comentarios conservados |
|---|---|---|---|---|---|
| PyYAML 6.0.4 `safe_load` / `safe_dump` | 0 de 158 | 9 de 59 | 35 de 79 | 12 de 39 | 0 de 2 |
| Psych 5.5.0 con `Date` y `Time` permitidos | 0 de 158 | 9 de 59 | 35 de 79 | 12 de 39 | 0 de 2 |
| gray-matter 1.0.0 (con js-yaml 4.3.2 dentro) | 0 de 158 | 9 de 59 | 0 de 79 | 7 de 39 | 0 de 2 |
| js-yaml 5.5.0 | 0 de 158 | 0 de 59 | 0 de 79 | 1 de 39 | 0 de 2 |
| `yaml` 2.9.1 `parse` / `stringify` | 0 de 158 | 0 de 59 | 0 de 79 | 1 de 39 | 0 de 2 |

Ningún escritor dejó una sola página de la guía sin tocar aparte de la línea nueva. Entre 503 y 664 de las 1082 claves de la guía cambiaron su texto. Unas 300 solo cambiaron las comillas, como de `"0.3"` a `'0.3'` (144 con la biblioteca `yaml`), unas 200 se ajustaron a 80 columnas, y la mayoría de las demás eran listas `[a, b]` reescritas con un elemento por línea. PyYAML con su configuración por defecto también ordenó las claves de todas las páginas. La mediana del diff por una clave añadida fue de 14 a 18 líneas, mientras que la página mediana de la guía tiene 7 líneas de frontmatter.

Todos los valores cambiados estaban en un mismo bundle de ejemplo escrito a mano, cuyas marcas de tiempo no van entre comillas; los bundles generados volvieron sin ningún valor cambiado. En la página trampa, PyYAML y Psych cambiaron las marcas de tiempo, `yes`, `no`, `on`, `Off`, `0012`, `012` y `12:30`, y gray-matter cambió las marcas de tiempo y `1e3`. js-yaml y `yaml` solo cambiaron `1e3`, que pasó de número de coma flotante al entero `1000`. El `safe_load` por defecto de Psych rechazó las 9 páginas con marcas de tiempo sin comillas en lugar de cambiarlas.

| Mitigación | Páginas de la guía en las que solo cambió la línea nueva | Páginas de ejemplo con alguna otra clave cambiada | Claves trampa con un valor cambiado | Comentarios conservados |
|---|---|---|---|---|
| Cargador de PyYAML sin el resolutor de marcas de tiempo (la corrección de 3dc3029) | 0 de 158 | 23 de 59 | 7 de 39 | 0 de 2 |
| `BaseLoader` de PyYAML (todos los valores como cadenas) | 0 de 158 | 20 de 59 | 9 de 39 | 0 de 2 |
| js-yaml 5.5.0 con `CORE_SCHEMA` | 0 de 158 | 59 de 59 | 1 de 39 | 0 de 2 |
| API Document de `yaml` 2.9.1, opciones por defecto | 0 de 158 | 59 de 59 | 0 de 39 | 2 de 2 |
| API Document de `yaml` 2.9.1, `lineWidth: 0` y `flowCollectionPadding: false` | 158 de 158 | 53 de 59 | 0 de 39 | 2 de 2 |
| Insertar o reemplazar esa única línea | 158 de 158 | 0 de 59 | 0 de 39 | 2 de 2 |

Desactivar la resolución de marcas de tiempo en PyYAML conservó todos los valores de las páginas de ejemplo, pero al escribir puso entre comillas cada marca de tiempo que no las tenía: el diff de solo comillas que 56e30af corrigió más tarde. Seguía convirtiendo `yes` en `true` y `0012` en `10`. `BaseLoader` convirtió `required: true` y un recuento de `1240` en las cadenas `'true'` y `'1240'` en 3 páginas de ejemplo. La API Document de `yaml` no cambió ningún valor y conservó los dos comentarios. Con dos opciones configuradas dejó intactas todas las páginas de la guía, pero siguió deshaciendo en 53 páginas de ejemplo el ajuste de los valores largos que PyYAML había partido. Solo insertar la línea dejó todas las demás claves idénticas byte a byte en los tres conjuntos.

También dimos la misma tarea a un agente de programación, 10 veces, sobre un bundle inventado de 12 páginas. Todas las ejecuciones insertaron la línea con `sed` y no cambiaron nada más. En una segunda tarea exploratoria, otras 10 ejecuciones fijaron `stale_after` en 180 días después de `generated.at`; todas acertaron los cuatro valores y editaron solo esas líneas. Ninguna ejecución cargó el frontmatter con una biblioteca de YAML, así que el riesgo que encontramos está en los scripts que cargan y vuelcan, no en las ediciones del propio agente.

## Qué hicimos

El frontmatter se cambia línea a línea, sin cargarlo y volverlo a volcar. Una clave de nivel superior con un valor de una línea se puede reemplazar o insertar con unas pocas líneas de código. Después se analiza el resultado para comprobar que nada más se movió.

```python
import re

def set_top_level_key(text, key, value_yaml):
    """Replace `key: ...` on its line, or add it before the closing ---."""
    lines = text.split("\n")
    if lines[0] != "---":
        raise ValueError("no frontmatter")
    end = lines.index("---", 1)
    pattern = re.compile(rf"^{re.escape(key)}:(\s|$)")
    for i in range(1, end):
        if pattern.match(lines[i]):
            if i + 1 < end and lines[i + 1].startswith((" ", "-")):
                raise ValueError(f"{key} spans several lines; edit it by hand")
            lines[i] = f"{key}: {value_yaml}"
            return "\n".join(lines)
    lines.insert(end, f"{key}: {value_yaml}")
    return "\n".join(lines)

page = set_top_level_key(page, "x-acme-reviewed", "done")
page = set_top_level_key(page, "stale_after", '"2026-12-27T14:00:00Z"')
```

Luego se comparan las dos versiones con un analizador del esquema core de YAML 1.2, para que un desliz en la edición de la línea falle de forma visible:

```text
for each key in before:
    if key is the key we set: continue
    if parse_1_2(before)[key] != parse_1_2(after)[key]: fail "changed: " + key
if any key in after is not in before, other than the key we set: fail
```

Cuando un cambio necesita un analizador de verdad, por ejemplo para una clave dentro de una lista de mapeos, conviene usar una API que edite el documento analizado y no un diccionario, y desactivar el ajuste de líneas. Con la biblioteca `yaml`, eso es `parseDocument(text)`, `doc.setIn(["x-acme-owner"], "data-team")` y `doc.toString({ lineWidth: 0, flowCollectionPadding: false })`. Hay que contar con que normalice algunos escalares, como `0012` a `12` y `1e3` a `1e+3`, y revisar el diff una vez sobre las páginas propias antes de fiarse de ella.

Si no queda más remedio que cargar y volcar con una biblioteca de YAML 1.1, al escribir hay que poner entre comillas cada marca de tiempo, cada `yes` o `no` y cada valor con un cero a la izquierda, como pide la especificación para los valores que parecen números o booleanos (OKF v0.3 §4). `tags` se escribe como lista, para que ninguna herramienta tenga que adivinar si una coma separa etiquetas (OKF v0.3 §11.2).

Dos páginas vecinas tratan partes relacionadas. [Añadir las claves de OKF sobre el frontmatter que ya existe](add-keys-without-breaking-existing-ones.md) muestra cómo insertar líneas en una migración, y [Los saltos de línea dentro de una oración ocultan frases a la búsqueda por líneas](../agents/wrapped-lines-hide-phrases-from-search.md) mide lo que el ajuste a 80 columnas le hace a la búsqueda. Para una herramienta cuyo trabajo principal es reescribir el frontmatter, [Conservar cada byte que no se tocó, y demostrarlo con bundles reales](../extensions/preserve-what-you-did-not-touch.md) explica cómo probarlo con páginas reales.

## Qué cuesta y cuándo no conviene hacerlo

La edición por líneas solo sirve para valores de una línea en el nivel superior. Las listas, los mapeos anidados y las cadenas de varias líneas necesitan un analizador, y la función de arriba los rechaza en lugar de adivinar. La comprobación de analizar y comparar cuesta un análisis más por página.

Cargar y volcar el bloque entero está bien una vez, cuando se normaliza a propósito el estilo de un bundle: un commit que reescribe todas las páginas y no contiene nada más. También está bien para archivos que siempre escribe una misma herramienta y que nadie edita a mano; en nuestra prueba, los bundles de ejemplo generados volvieron sin ningún valor cambiado. Conviene evitarlo en las páginas que escriben personas y en cualquier cambio que deba ocupar una sola línea en una revisión.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Los escritores fueron PyYAML 6.0.4 con libyaml, Ruby 3.4.9 con Psych 5.5.0, js-yaml 5.5.0, la biblioteca `yaml` 2.9.1 y gray-matter 1.0.0, sobre Python 3.13 y Node 24. Cada escritor se ejecutó una vez por página, porque la salida es determinista: 158 páginas de esta guía, 59 páginas de ejemplo del repositorio de OKF en el commit dfef2d1 y una página inventada.

Comparamos los valores con el esquema core de YAML 1.2 de la biblioteca `yaml`, manteniendo separados los enteros y los números de coma flotante. Fijamos antes de ejecutar nada los umbrales para dar por respaldada cada afirmación. La configuración de la API Document de `yaml` sin ajuste de líneas se añadió después de ver los resultados por defecto, así que esa fila debe tomarse como exploratoria.

Las ejecuciones del agente usaron un solo modelo con un nivel de razonamiento bajo, 20 ejecuciones en total sobre 12 páginas inventadas; la tarea de `stale_after` fue exploratoria. No probamos ruamel.yaml, bibliotecas de otros lenguajes, un agente al que se le indicara usar una biblioteca de YAML ni claves anidadas dentro de listas. Las páginas de la guía no tienen marcas de tiempo ni ninguno de los valores trampa, así que muestran los cambios de estilo, pero no los cambios de valor; esos salen de las páginas de ejemplo y de la página trampa.
