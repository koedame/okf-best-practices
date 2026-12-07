---
type: Pitfall
title: Las notas al pie y los wikilinks significan otra cosa en OKF
description: OKF lee la etiqueta de una nota al pie como un puntero a sources, así que las notas al pie corrientes provocan advertencias del validador, y no trata los [[wikilinks]] como enlaces en absoluto, así que ninguna comprobación informa de ellos. Dejamos las notas al pie como estaban, encontramos unos 650 wikilinks que quedaban en páginas procedentes de una wiki y notificamos los enlaces rotos del cuerpo como información, no como errores.
tags: [links, markdown, validation]
x-okfbp-nav-title: "Notas al pie y wikilinks"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/footnotes-and-wikilinks.md
x-okfbp-source-sha256: "a9a43f5659996d77ca20e5d70373ce1d3657743b57f721d5349919adbf3c4de2"
---

# Las notas al pie y los wikilinks significan otra cosa en OKF

Dos hábitos de Markdown se trasladan mal. Una nota al pie está permitida, pero OKF espera que su etiqueta nombre una entrada de `sources`. Un `[[wikilink]]` no es un enlace en OKF en absoluto. Conviene decidir qué hacer con cada uno antes de migrar las páginas.

## Qué ocurrió

### Notas al pie

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) permite CommonMark con tablas GFM y notas al pie `[^label]` en el cuerpo (OKF v0.3 §4.2). También les asigna una función: para citar la fuente de una afirmación, se usa el `id` de una entrada de `sources` como etiqueta de la nota al pie (OKF v0.3 §4.2, §5.1).

```markdown
---
type: Reference
title: Request limits
sources:
  - id: api-docs
    resource: https://api.example.com/docs/limits
---

Each key may send 600 requests per minute.[^api-docs]

[^api-docs]: Rate limits section of the public API documentation.
```

Algunas de nuestras guías prácticas usaban notas al pie del modo habitual, como acotaciones:

```markdown
Run the migration after 22:00.[^why]

[^why]: Fewer jobs are running then.
```

Cuando pasamos el validador oficial por nuestros bundles, advirtió 17 veces de que una nota al pie no tenía una entrada de `sources` correspondiente. Las 17 venían de un mismo conjunto de guías prácticas.

### Wikilinks

Las páginas escritas en herramientas de notas y en wikis suelen enlazar con `[[Page name]]`. La especificación es explícita: los enlaces son enlaces en línea `[text](target)` y enlaces de estilo referencia, y `[[wikilink]]` no es un enlace (OKF v0.3 §6.1). Una herramienta que lee el bundle ve corchetes literales, y la relación no existe en el grafo del bundle (OKF v0.3 §6.4).

Como un wikilink no es un enlace, tampoco es un enlace roto. El validador oficial no dice nada de él, y nuestro checker tampoco decía nada. Suponíamos que no teníamos ninguno, porque nuestra guía de redacción solo permite enlaces Markdown corrientes. Al buscarlos, encontramos unos 24 wikilinks en 15 de unos 2000 archivos de nuestros bundles principales, y unos 630 en unos 200 de unos 2700 archivos de nuestros bundles de trazabilidad. Los que examinamos estaban en páginas que venían de la wiki de nuestro gestor de tareas (que usa esta sintaxis) o que también se mantienen allí, y nombraban páginas de la wiki por su título.

## Qué hicimos

**Dejamos las 17 notas al pie como estaban.** Son Markdown válido y OKF válido; la advertencia es un consejo, no un fallo de conformidad. Un bundle es conforme cuando el frontmatter de cada archivo `.md` se interpreta como un mapeo YAML y los archivos reservados siguen sus reglas (OKF v0.3 §11). Escribimos `sources` solo en el bundle donde contrastamos las páginas de diseño con los archivos que describen (véase [Poner los campos de confianza solo en las páginas que deben mantenerse al día con una fuente](../trust/trust-fields-where-they-pay.md)), así que añadir entradas de `sources` a las guías prácticas para acallar la advertencia habría añadido campos que ninguna herramienta nuestra lee.

**No escribimos wikilinks nuevos, pero la regla no eliminó los antiguos.** Nuestra guía de redacción y nuestra herramienta de trazabilidad usan solo enlaces Markdown corrientes. Un enlace a una página de referencia, como un registro de decisión o una entrada de glosario, es un enlace corriente del cuerpo. Los wikilinks de las páginas que vinieron de la wiki siguen ahí; una regla para quienes escriben no hace nada con el texto que llegó copiado. Al pasar páginas desde una wiki, conviene buscar `[[` como parte del traslado, porque ninguna comprobación de OKF lo hará.

**Los enlaces rotos del cuerpo son información, no errores.** Los consumidores deben aceptar los enlaces rotos (OKF v0.3 §6.1, §11). Interpretamos un enlace del cuerpo a una página inexistente como un enlace que quizá apunta a conocimiento que aún no se ha escrito, así que nuestra herramienta de trazabilidad lo notifica en el nivel de información y no hace fallar la compilación. Los valores rotos en campos de ruta como `superseded_by` son distintos: en esos casos la comprobación sí falla (véase [Escribir superseded_by relativo a la página, no al repositorio](superseded-by-needs-bundle-paths.md)).

## Qué cuesta y cuándo no conviene hacerlo

- Las 17 advertencias siguen apareciendo en cada ejecución del validador. Quien lea la salida tiene que saber que se esperan. Si el equipo trata cada advertencia como una tarea, conviene convertir las notas al pie en frases simples o en paréntesis.
- Convertir los wikilinks en enlaces Markdown obliga a resolver cada nombre de página a una ruta. No lo hemos hecho con los que encontramos.
- Si se usa `sources` en todas partes, las notas al pie como acotaciones se vuelven ambiguas: un lector no distingue una cita de un comentario. En ese caso conviene reservar las notas al pie para las citas.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un solo conjunto de bundles. Volvimos a ejecutar el validador oficial de la v0.3 sobre nuestros bundles, con el repositorio tal como estaba en la primera ejecución y tal como está ahora: 17 advertencias de notas al pie las dos veces, una en cada una de 17 guías prácticas del mismo conjunto. Después, en una copia de un bundle, añadimos un ejemplo de cada caso, de uno en uno: una nota al pie usada como acotación provocó una advertencia, una nota al pie cuya etiqueta coincidía con un id de `sources` no provocó ninguna, un `[[wikilink]]` a una página existente no provocó ninguna, y un enlace corriente a una página inexistente provocó una advertencia, no un error. Contamos los wikilinks con una búsqueda de texto fuera de los bloques de código en todos los archivos Markdown del repositorio, agrupados por tipo de bundle. Estas comprobaciones son deterministas y se ejecutaron una vez cada una. El nivel con que se notifican los enlaces rotos es una regla de diseño que fijamos a partir del texto de la especificación. No hemos resuelto los wikilinks que encontramos, así que no sabemos cuántos apuntarían a una página dentro del bundle.
