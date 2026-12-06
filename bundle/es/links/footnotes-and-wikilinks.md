---
type: Pitfall
title: Las notas al pie y los wikilinks significan otra cosa en OKF
description: OKF lee la etiqueta de una nota al pie como un puntero a sources, así que las notas al pie corrientes provocan advertencias del validador, y no trata los [[wikilinks]] como enlaces en absoluto. Dejamos las notas al pie como estaban, dejamos de usar wikilinks y notificamos los enlaces rotos del cuerpo como información, no como errores.
tags: [links, markdown, validation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/footnotes-and-wikilinks.md
x-okfbp-source-sha256: "6e5f85d458c38ee9fd9de0f793eddb27cfed4e57b704d7e89dafeaef5c1ea25e"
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

Las páginas escritas en herramientas de notas suelen enlazar con `[[Page name]]`. La especificación es explícita: los enlaces son enlaces en línea `[text](target)` y enlaces de estilo referencia, y `[[wikilink]]` no es un enlace (OKF v0.3 §6.1). Una herramienta que lee el bundle ve corchetes literales. La relación no existe en el grafo del bundle (OKF v0.3 §6.4).

## Qué hicimos

**Dejamos las 17 notas al pie como estaban.** Son Markdown válido y OKF válido; la advertencia es un consejo, no un fallo de conformidad. Un bundle es conforme cuando el frontmatter de cada archivo `.md` se interpreta como un mapeo YAML y los archivos reservados siguen sus reglas (OKF v0.3 §11). Escribimos `sources` solo en el bundle donde contrastamos las páginas de diseño con los archivos que describen (véase [Poner los campos de confianza solo en las páginas que deben mantenerse al día con una fuente](../trust/trust-fields-where-they-pay.md)), así que añadir entradas de `sources` a las guías prácticas para acallar la advertencia habría añadido campos que ninguna herramienta nuestra lee.

**No usamos wikilinks.** Nuestra guía de redacción y nuestra herramienta de trazabilidad usan solo enlaces Markdown corrientes. Un enlace a una página de referencia, como un registro de decisión o una entrada de glosario, es un enlace corriente del cuerpo.

**Los enlaces rotos del cuerpo son información, no errores.** Los consumidores deben aceptar los enlaces rotos (OKF v0.3 §6.1, §11). Interpretamos un enlace del cuerpo a una página inexistente como un enlace que quizá apunta a conocimiento que aún no se ha escrito, así que nuestra herramienta de trazabilidad lo notifica en el nivel de información y no hace fallar la compilación. Los valores rotos en campos de ruta como `superseded_by` son distintos: en esos sí fallamos (véase [Escribir superseded_by relativo a la página, no al repositorio](superseded-by-needs-bundle-paths.md)).

## Qué cuesta y cuándo no conviene hacerlo

- Las 17 advertencias siguen apareciendo en cada ejecución del validador. Quien lea la salida tiene que saber que se esperan. Si el equipo trata cada advertencia como una tarea, conviene convertir las notas al pie en frases simples o en paréntesis.
- Convertir los wikilinks en enlaces Markdown obliga a resolver cada nombre de página a una ruta.
- Si se usa `sources` en todas partes, las notas al pie como acotaciones se vuelven ambiguas: un lector no distingue una cita de un comentario. En ese caso conviene reservar las notas al pie para las citas.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. El recuento de notas al pie sale de una ejecución del validador oficial sobre nuestros bundles: 17 advertencias, todas de notas al pie corrientes en un mismo conjunto de guías prácticas. La regla de los wikilinks y el nivel con que se notifican los enlaces rotos son reglas de diseño que fijamos a partir del texto de la especificación. No migramos una colección con muchos wikilinks, así que no tenemos cifras sobre eso.
