---
type: Practice
title: Poner en el frontmatter lo que compara una herramienta y en el cuerpo lo que sopesa quien lee
description: En nuestros bundles de trazabilidad, el frontmatter de un documento tiene una mediana de 17 líneas y varía poco según el tipo, así que solo pesa más que el cuerpo cuando el cuerpo es corto. Conviene dejar en el frontmatter los valores que una herramienta compara, sigue o cuenta, dejar en el cuerpo los motivos y los ejemplos, y guardar una sola copia de cada dato.
tags: [frontmatter, extensions, tools]
x-okfbp-nav-title: "Frontmatter o cuerpo"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/what-moves-to-frontmatter-and-what-stays-in-the-body.md
x-okfbp-source-sha256: "5e2bac6aebc65212f91a3556f3847d9ed7392560715a19de533728ba68d58074"
---

# Poner en el frontmatter lo que compara una herramienta y en el cuerpo lo que sopesa quien lee

Un bundle que mantiene una herramienta acumula mucho frontmatter: medimos que ocupa alrededor del 40 % de las líneas de un documento típico, una proporción estable, no creciente. Los valores que una herramienta compara, sigue o cuenta van en el frontmatter; los motivos, la historia y los ejemplos que sopesa una persona se quedan en el cuerpo. Los recuentos están medidos; el reparto sale de nuestros registros de diseño y no se probó frente a otro.

## Qué contamos

Nos había dado la impresión de que el frontmatter ocupaba buena parte de cada archivo. Partimos cada concepto por sus líneas `---` ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)) y contamos las dos partes en el bundle de nuestra herramienta de trazabilidad, en unos 20 bundles de proyecto que usan la herramienta y en bundles escritos a mano que solo exigen `type`, `title` y `description`.

| Bundles | Documentos | Mediana de líneas de frontmatter | Mediana de líneas de cuerpo | Mediana de la proporción de líneas de frontmatter | Frontmatter más largo que el cuerpo |
|---|---|---|---|---|---|
| El bundle de la propia herramienta | unos 650 | 17 | 27 | 39 % | 9 % |
| Unos 20 bundles de proyecto | unos 2240 | 17 | 24 | 40 % | 40 % |
| El mayor de ellos | unos 1350 | 19 | 16 | 57 % | 61 % |
| Los demás | unos 890 | 15 | 31 | 34 % | 9 % |
| Bundles escritos a mano | unos 580 | 5 | 54 | 9 % | 1,6 % |

La impresión se confirma solo en parte. En el documento de trazabilidad mediano, el frontmatter es alrededor del 40 % de las líneas, cuatro veces la proporción de los bundles escritos a mano. Pero no creció. En el bundle de la herramienta, la proporción mediana era del 48 % en el primer commit y hoy es del 39 %: el frontmatter pasó de 14 a 17 líneas, y el cuerpo, de 17 a 27. Tres bundles de proyecto, con cinco muestras cada uno, bajaron o se mantuvieron (del 59 % al 57 % en el mayor).

En los 20 tipos que tienen al menos 30 documentos, la mediana del frontmatter va de 11 a 23 líneas y la del cuerpo, de 13 a 87, así que es el cuerpo el que decide la proporción. El frontmatter pesa más que el cuerpo cuando el cuerpo es un solo elemento corto: los requisitos y los diseños de pruebas de sistema del bundle más grande, importados en bloque con un escenario corto por documento; 12 de 13 referencias externas; 5 de 5 indicadores. No ocurre nunca en 286 registros de decisión ni en 131 informes de pruebas.

## Qué llena el frontmatter y qué se queda en el cuerpo

Contamos los caracteres de cada nombre de clave y de cada valor en los bundles de trazabilidad, y los clasificamos según para qué sirven:

- **Dónde están el código y las pruebas**: 34 %. Solo los nombres de las pruebas son el 18 %, porque nuestros nombres de prueba son frases completas ([Nombres de prueba como especificación](../checks/test-names-as-specification.md)).
- **Huellas digitales y registros de comprobación**: 27 %. Hashes, horas, cómo se hizo una comprobación y cuánto tiempo estuvo un diff en pantalla.
- **Las claves con las que se construye un índice** (`type`, `title`, `description`, `tags`): 17 %.
- **Confianza y ciclo de vida** (`status`, `generated`, `verified`, `sources`): 10 %.
- **Identidad y versión de la forma del documento**: 7 %.
- **Las relaciones en sí**, tipo de relación y destino: 2,6 %. Los registros que acompañan a cada enlace ocupan más del triple de caracteres que el propio enlace.
- **Valores de clasificación** (prioridad, cómo se ejecuta una prueba, características de calidad): 2,1 %.

Según quién los escribe, el 61 % de esos caracteres procede de una persona o de un agente y el 39 %, de la herramienta. En el bundle de la propia herramienta, el reparto se acerca a la mitad.

El cuerpo contiene lo que sopesa quien lee. Los encabezados más frecuentes son el enunciado, los criterios de aceptación y la justificación en los requisitos; el objetivo, los pasos y los resultados esperados en los diseños de pruebas; el contexto, la decisión y las consecuencias en los registros de decisión; la responsabilidad, el contrato y los invariantes en los diseños detallados. El 31 % de los documentos tiene una tabla en el cuerpo, el 9 % un bloque de código y el 3 % una figura. El 72 % lleva además un bloque de enlaces que la herramienta escribe a partir del frontmatter; ese bloque supone el 4,7 % de todas las líneas de cuerpo.

## El reparto que seguimos

**Un valor que una herramienta compara, sigue o cuenta va en el frontmatter. Un motivo, una historia o un ejemplo va en el cuerpo.** Un mismo concepto se reparte a menudo entre los dos:

```markdown
---
type: Requirement
title: Exports finish before the morning report
description: The nightly export completes within 30 minutes so the morning report reads complete data.
status: stable
x-acme-id: REQ-12
x-acme-priority: must
x-acme-scenario: { stimulus: nightly export starts, response: all files written, measure: 30 min }
x-acme-relations:
  - { type: derives, target: NEED-3, checked_fingerprint: 9b2e41c07d5a3f18 }
x-acme-fingerprint: 4c7d0e9a12b3f655
---

# Requirement

The export writes every file before the report job starts.

# Rationale

The report reads whatever files exist when it starts, and says nothing about missing ones.
```

Nuestros registros de diseño trazan la misma línea tres veces:

- **Los escenarios de calidad pasaron a ser claves de frontmatter** y no una sección del cuerpo. Leer una sección exigiría reglas de análisis, y la variación en cómo escribe cada persona se convertiría en variación en los resultados. Las claves quedan fuera de la huella digital, así que añadir una no invalida una revisión.
- **Una respuesta provisional a una pregunta abierta es una sección del cuerpo.** Su plazo, su responsable y lo que ocurre cuando vence son una clave de frontmatter.
- **Las preocupaciones sin comprobar de un registro de decisión se quedan como viñetas del cuerpo**, con tres marcas de línea que lee el checker («Checked:», «Not checking:», «Revisit:»). Una fecha de revisión usa la clave estándar `stale_after` (OKF v0.3 §5.5) en lugar de una clave nueva.

**Los valores que escribe la herramienta nunca se editan a mano.** La documentación de la herramienta indica, para cada clave, quién la escribe. Los hashes, las horas y los registros de comprobación son de la herramienta. Véase [Los valores de herramienta bajo claves simples que definió una versión posterior de la especificación provocaron una advertencia del validador 4 veces de 4, y bajo claves x-, 0 de 4; unos 620 bloques de frontmatter ajenos a OKF no tenían ninguna de esas claves](../extensions/keep-tool-data-in-extension-keys.md).

**Un dato, una copia. Si hace falta una segunda copia, se genera.** Las relaciones viven en el frontmatter, y el bloque de enlaces del cuerpo se regenera a partir de ellas, porque las herramientas genéricas solo leen los enlaces del cuerpo (OKF v0.3 §6.4; [Las herramientas genéricas ignoran las claves de extensión](../limits/generic-tools-ignore-your-extensions.md)). Incumplimos esta regla una vez. El motivo de un lote de nuevas revisiones se copió entero en cada entrada de enlace, de código y de prueba que abarcaba. La nota de cambios de la herramienta registra un bundle en el que esas copias sumaban 356 líneas, alrededor del 30 % de su frontmatter. Ahora el motivo vive una sola vez en un archivo del bundle, y cada entrada guarda un ID. Tres bundles de proyecto solo llevan los ID. En el bundle de la propia herramienta, las entradas antiguas no se han migrado: quedan unos 1100 motivos copiados en 164 documentos, el 11 % de los caracteres de su frontmatter.

Los resultados de herramientas lentas, como las ejecuciones de pruebas de mutación y las demostraciones, no van en ninguna de las dos partes: viven en archivos de registro aparte que lee la herramienta, y el documento solo guarda la declaración.

El recuento que hay detrás de la tabla ocupa menos de 100 líneas de código: partir por las líneas `---`, contar cada parte y sacar medianas. Conviene ejecutarlo sobre el propio bundle antes de decidir nada.

## Qué cuesta y cuándo no conviene hacerlo

- **Los diffs son sobre todo contabilidad.** De unos 7200 cambios de documentos en el historial de la herramienta, el 72 % solo cambió el frontmatter, y el 77 % de todas las líneas modificadas eran líneas de frontmatter. En los bundles de proyecto fueron el 71 % y el 47 %. Véase [Calcular la huella digital sobre el contenido normalizado](../extensions/fingerprint-normalized-content.md).
- **El cuerpo queda lejos del principio del archivo.** Quien abre un documento lee una mediana de 17 líneas antes de la primera línea del cuerpo.
- **Los renderizadores genéricos muestran el frontmatter como texto**, en todas las páginas que probamos ([El frontmatter rompe las herramientas que leen las páginas como texto plano](../adopt/frontmatter-breaks-exports.md)).
- **Quienes escriben en paralelo chocan en los valores que escribe la herramienta.** En nuestros documentos de diseño poco detallados, el 59 % de los cambios solo reescribía huellas digitales ([Varios agentes en paralelo en una misma copia de trabajo compiten por las mismas huellas digitales](../agents/parallel-agents-share-one-bundle.md)).
- **Un campo no se rellena por el hecho de existir.** 9 de unos 670 requisitos llevan un escenario de calidad, 9 de 286 registros de decisión tienen la sección de preocupaciones sin comprobar, y ninguna de 99 preguntas abiertas usa una respuesta provisional.

Si ninguna herramienta lee un valor, su sitio es el cuerpo. Un bundle escrito a mano solo necesita las tres claves que usa un índice; véase [Exigir title y description: con nombres de archivo numerados, un lector LLM encontró la página correcta desde el índice 95 veces de 100 con títulos y 6 sin ellos](require-three-keys.md). La mediana de su frontmatter es de 5 líneas, y es más largo que el cuerpo en el 1,6 % de las páginas. La cantidad depende de lo que una herramienta compara y registra: en nuestro historial creció tres líneas mientras su proporción bajaba.

## Cómo lo sabemos

Nivel de evidencia: `measured`, por un solo equipo, sobre unos 650 documentos del bundle de la herramienta, unos 2200 de unos 20 bundles de proyecto y unos 580 escritos a mano; cada recuento se hizo una vez. El frontmatter incluye las dos líneas `---`; el cuerpo es el resto, sin las líneas en blanco que siguen al bloque. Los caracteres se cuentan por nombre de clave y por valor, y se asignan a quien los escribe según la tabla documentada de la herramienta. El historial abarca unas dos semanas: 8 puntos en el bundle de la herramienta y 5 en cada uno de tres bundles de proyecto. Medida en bytes, la proporción del frontmatter es menor, porque buena parte del texto del cuerpo no es ASCII. No medimos si otro reparto costaría menos, cuánto tardan los lectores en llegar al cuerpo ni si cada cuerpo se lee bien sin su frontmatter. En otros casos las cifras pueden ser distintas.
