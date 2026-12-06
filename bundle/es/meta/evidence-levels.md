---
type: Policy
title: Cada práctica indica uno de cuatro niveles de evidencia, y ninguna página afirma más de lo que tiene
description: Cada práctica y cada pitfall de esta guía lleva la etiqueta measured, experienced, anticipated o reasoned, en su frontmatter y en sus primeras líneas. Cuando el material queda entre dos niveles, la página toma el más débil.
tags: [meta, evidence]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/evidence-levels.md
x-okfbp-source-sha256: "868cf1ab1e63f7e4522bd4ace1f7324890d41c551cfb4a42572f815c0a057436"
---

# Cada práctica indica uno de cuatro niveles de evidencia, y ninguna página afirma más de lo que tiene

Cada práctica y cada pitfall de esta guía indica con cuánta firmeza se sostiene: `measured`, `experienced`, `anticipated` o `reasoned`. La etiqueta está en el frontmatter de la página y se repite con palabras cerca del principio, de modo que quien abre solo esa página sabe hasta dónde puede fiarse de ella.

## Los cuatro niveles

| Nivel | Significado | Cómo se lee la página |
|---|---|---|
| `measured` | Lo ejecutamos y lo contamos. | «Medimos…», seguido del número, de lo que se contó, del tamaño y de cuántas veces. |
| `experienced` | Nos ocurrió, pero no lo contamos. | «Esto ocurrió cuando…» |
| `anticipated` | Vimos venir el problema y lo evitamos. Nunca pagamos el costo, así que no podemos demostrarlo. | «Esperábamos… así que…» |
| `reasoned` | Un argumento a partir de la especificación o de primeros principios. | «La especificación dice… lo que implica…», con números de sección. |

Los niveles están ordenados de más a menos firmeza en lo que nos ocurrió. `reasoned` no es una afirmación débil sobre la especificación: lo que se afirma sobre lo que dice la [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) se cita por sección y se puede contrastar con el texto. Es débil solo como evidencia de lo que ocurrirá en la práctica.

## Dónde aparece la etiqueta

La etiqueta es una clave de extensión en el frontmatter. Las versiones futuras de OKF no definirán claves que empiecen por `x-`, y la especificación pide a los productores que nombren sus propias claves `x-<productor>-<nombre>` (OKF v0.3 §4.1).

```markdown
---
type: Pitfall
title: Links are not dependencies
description: Treating every link between pages as a dependency multiplied our staleness warnings about 14 times. Keep links for reading and declare dependencies separately.
tags: [links, staleness]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---
```

- **Las páginas de tipo Practice y Pitfall deben llevar un nivel.** Son las páginas que dicen qué hacer o qué evitar.
- **Las páginas de tipo Concept, Comparison y Playbook llevan uno cuando afirman algo sobre lo que funciona.** Por ejemplo, una página sobre beneficios y costos lleva `experienced`.
- **Las páginas de tipo Overview, Reference y Policy no llevan ninguno.** Describen la especificación, definen términos o fijan reglas para esta guía.

Las primeras líneas del cuerpo dicen lo mismo con palabras, de modo que el nivel se conserva cuando la página se lee como texto plano.

## Reglas para asignar un nivel

**No subir de nivel.** Un problema `anticipated` no se escribe como si hubiera ocurrido. Un suceso `experienced` no se escribe con números que no tomamos.

**Ante la duda, tomar el nivel más débil.** Si el material en que se apoya una página queda entre dos niveles, la página toma el más débil. Una página que combina una parte medida y otra sin medir toma el nivel de la afirmación de su título, y el cuerpo indica qué partes se midieron.

**Una medición es la medición de un equipo.** Una página `measured` indica qué se contó, con qué tamaño y cuántas veces, y señala que los números pueden ser distintos en otros casos. No se escribe como una ley. Un recuento de un conjunto de documentación de unos 3000 archivos dice lo que ocurrió allí.

**Redondear los tamaños, conservar las proporciones.** Los recuentos que identificarían un sistema real se redondean («unas 1000 fichas de referencia»). Los porcentajes, las proporciones y los tiempos se dan tal como se midieron (54,2 %, unas 14 veces, de 4,0 a 4,9 segundos).

**Indicar lo que no se midió.** Si una comparación nunca se ejecutó, la página lo dice en lugar de insinuar un resultado. Por ejemplo, la página que compara OKF con la generación aumentada por recuperación es `reasoned` porque no hemos medido una frente a otra. Véase [OKF y RAG](../compare/okf-and-rag.md).

**Cambiar la evidencia, no la etiqueta.** Un nivel solo sube cuando hay evidencia nueva que comunicar, y la página se reescribe para comunicarla.

## Páginas relacionadas

Cómo se actualizan y se traducen las páginas está en [cómo se mantiene esta guía](how-this-guide-is-maintained.md). La voz en la que se escriben estas etiquetas la fija el [tono de voz](tone-of-voice.md).
