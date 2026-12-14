---
type: Policy
title: Cada práctica indica uno de cuatro niveles de evidencia, y ninguna página afirma más de lo que tiene
description: Cada práctica y cada trampa de esta guía lleva uno de cuatro niveles de evidencia, medido, vivido, previsto o razonado, en su frontmatter y en sus primeras líneas. Cuando el material queda entre dos niveles, la página toma el más bajo.
tags: [meta, evidence]
x-okfbp-nav-title: "Niveles de evidencia"
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/evidence-levels.md
x-okfbp-source-sha256: "c39d3db38d6c82fe61c5de7873c89cc7e7383a29e6356e093b625c0fdc911e49"
---

# Cada práctica indica uno de cuatro niveles de evidencia, y ninguna página afirma más de lo que tiene

Cada práctica y cada trampa de esta guía indica en qué se basa con uno de cuatro niveles de evidencia: medido (`measured`), vivido (`experienced`), previsto (`anticipated`) o razonado (`reasoned`). El nivel figura en el frontmatter de la página y se repite con palabras cerca del principio, de modo que quien abra solo esa página sepa hasta dónde puede fiarse de ella.

## Los cuatro niveles

| Nivel | Significado | Cómo se lee la página |
|---|---|---|
| Medido (`measured`) | Lo probamos y medimos el resultado. | «Medimos…», seguido de la cifra, de qué se midió, sobre qué volumen y cuántas veces. |
| Vivido (`experienced`) | Nos ocurrió en la práctica, pero no lo medimos. | «Esto ocurrió cuando…» |
| Previsto (`anticipated`) | Previmos el problema y lo evitamos. Como no llegó a producirse, no podemos demostrar cuánto habría costado. | «Esperábamos… así que…» |
| Razonado (`reasoned`) | Lo deducimos de la especificación o de principios generales. | «La especificación dice… lo que implica…», con números de sección. |

Los niveles están ordenados de más a menos respaldo en lo que de verdad nos ocurrió. Razonado no significa que lo que se dice de la especificación sea poco fiable: cada afirmación sobre la [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) cita su sección y se puede contrastar con el texto. Solo quiere decir que es un respaldo débil para predecir qué ocurrirá en la práctica.

## Dónde aparece la etiqueta

El nivel se guarda en una clave de extensión del frontmatter. Las versiones futuras de OKF no definirán claves que empiecen por `x-`, y la especificación pide a los productores que nombren sus propias claves `x-<productor>-<nombre>` (OKF v0.3 §4.1).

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
- **Las páginas de tipo Concept, Comparison y Playbook llevan uno cuando afirman algo sobre lo que funciona.** Por ejemplo, la página sobre beneficios y costos lleva el nivel del recuento que da su título.
- **Las páginas de tipo Overview, Reference y Policy no suelen llevar ninguno.** Describen la especificación, definen términos o fijan reglas para esta guía. Una página Overview que informa de un recuento lleva el nivel de ese recuento.

Las primeras líneas del cuerpo dicen lo mismo con palabras, para que el nivel no se pierda cuando la página se lee como texto plano.

## Reglas para asignar un nivel

**No subir de nivel.** Un problema `anticipated` no se escribe como si hubiera ocurrido. Un suceso `experienced` no se escribe con números que no tomamos.

**Ante la duda, tomar el nivel más bajo.** Si el material en que se apoya una página queda entre dos niveles, la página toma el más bajo. Una página que combina una parte medida y otra sin medir toma el nivel de la afirmación de su título, y el cuerpo indica qué partes se midieron.

**Una medición vale para el equipo que la hizo.** Una página `measured` indica qué se midió, sobre qué volumen y cuántas veces, y advierte que las cifras pueden ser distintas en otros casos. No se presenta como una ley. La mayoría de las páginas proceden de un conjunto de documentación de unos 3000 archivos y del repositorio de nuestra propia herramienta. Muchas páginas recogen también pruebas en las que un agente LLM hizo una tarea sobre un bundle inventado, y esas páginas indican cuántas ejecuciones tuvo cada condición. Algunas páginas se basan además en unos 20 bundles de proyecto que usan la misma herramienta, el más grande de unos 1400 documentos y doce de 4 a 11 documentos cada uno. Sigue siendo la medición de un equipo, y la sección «Cómo lo sabemos» de cada página indica de qué bundles sale cada recuento.

**Redondear los tamaños, conservar las proporciones.** Las cantidades que permitirían identificar un sistema real se redondean («unas 1000 fichas de referencia»). Los porcentajes, las proporciones y los tiempos se dan tal como se midieron (54,2 %, unas 14 veces, de 4,0 a 4,9 segundos).

**Indicar lo que no se midió.** Si una comparación nunca se ejecutó, la página lo dice en lugar de insinuar un resultado. Por ejemplo, la página que compara OKF con la generación aumentada por recuperación midió un índice frente a la recuperación por palabras clave y por embeddings. No dejó que el agente abriera páginas después de la recuperación, y no midió su afirmación de diseño de que las dos funcionan en capas distintas. La página dice ambas cosas. Véase [OKF y RAG](../compare/okf-and-rag.md).

**Para subir de nivel hace falta evidencia nueva.** Un nivel solo sube cuando hay evidencia nueva que contar, y la página se reescribe para contarla.

## Páginas relacionadas

Cómo se actualizan y se traducen las páginas está en [cómo se mantiene esta guía](how-this-guide-is-maintained.md). Cómo se redactan los niveles en el texto lo fija el [tono de voz](tone-of-voice.md).
