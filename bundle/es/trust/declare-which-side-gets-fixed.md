---
type: Practice
title: Declarar en cada página qué lado se corrige cuando no coincide con lo que describe
description: Un bundle no tiene una sola fuente de verdad. Marcamos cada página como escrita a mano, reflejada de una fuente externa o generada a partir del código, y esa marca indica qué lado corregir cuando los dos no coinciden. De unas 2800 páginas que declaran un origen, unas dos de cada tres están escritas a mano y una de cada tres procede del código.
tags: [trust, source-of-truth, mirrors, extensions]
x-okfbp-nav-title: "Declarar qué lado se corrige"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/declare-which-side-gets-fixed.md
x-okfbp-source-sha256: "d7ee2b3e8dffa0959696dcec2acdc819d70e746e9f3dbcad6b6fd1ea389110ad"
---

# Declarar en cada página qué lado se corrige cuando no coincide con lo que describe

No conviene intentar que un único lugar sea la fuente de verdad de todo el bundle. Cada página recibe un origen, y ese origen responde, antes de que nadie discuta, qué lado se corrige cuando la página y lo que describe no coinciden. La especificación no tiene ninguna clave para esto, así que añadimos una como clave de extensión.

## Qué pasó

Una advertencia de contenido desactualizado dice que una página y lo que describe ya no coinciden. No dice cuál de los dos está equivocado. En nuestros bundles, esa misma advertencia puede significar tres cosas distintas.

- Una página que escribimos a mano registra una decisión. El código cambió. O bien el código está mal, o bien la decisión ha cambiado y la página debe seguirla.
- Una página es un espejo de algo que no controlamos, como una licencia o los términos de un proveedor. La fuente cambió. La página está desactualizada y nadie debería discutir con la fuente.
- Una página se generó a partir del código con una herramienta o un agente, y nadie la ha revisado todavía. El código cambió. La página está desactualizada y debe generarse de nuevo.

Si la advertencia es igual en los tres casos, cada uno empieza con una conversación sobre quién tiene la razón. Esa conversación es el costo que queríamos eliminar.

## Qué hicimos

Toda página que tiene una contraparte lleva una clave, `x-acme-origin`, con tres valores. Una página sin la clave cuenta como `authored`.

| Origen | Fuente de verdad | Cuando los dos no coinciden | Ediciones a mano |
|---|---|---|---|
| `authored` | La página | Leer ambos. Corregir el código si el código está mal. Corregir la página si el cambio era intencionado | Sí |
| `mirrored` | Una fuente fuera del bundle | Regenerar la página a partir de la fuente | No |
| `derived` | El código, en el momento de la generación | Regenerar la página a partir del código | Solo dentro de una revisión |

```yaml
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged.
x-acme-origin: derived
---
```

El origen cambia durante la vida de una página, y la declaración cambia con él.

- **Una página `derived` pasa a ser `authored` cuando una persona la revisa.** A partir de ese momento la página es la fuente, y el código es el lado que debe seguirla. El checker avisa de que hay que hacer ese cambio una vez realizada la revisión, de modo que una página revisada no siga marcada como generada.
- **Una página `mirrored` pasa a ser `authored` cuando se elimina el original.** [Sacar documentos de un repositorio público en dos etapas y después limpiar lo que aún apunta a ellos](../adopt/moving-documents-out-of-a-public-repository.md) muestra cuándo hacer el cambio: después de que el original haya desaparecido y de haber confirmado que no cambió entretanto.
- **El checker redacta su aviso según el origen.** Para una página `mirrored` notifica que la fuente cambió. Para una página `authored` notifica que el código cambió y pide una lectura. Nadie tiene que averiguar de qué tipo de desfase se trata. Cómo mantenemos un espejo al día con su fuente se explica en [Reflejar una fuente externa con su huella digital y dejar que el checker avise cuando la fuente cambió](../staleness/mirror-outside-sources-with-a-fingerprint.md).

De las páginas que declaran un origen en nuestros 23 bundles, unas 1900 son `authored`, unas 940 son `derived` y 18 son `mirrored`. Las páginas `derived` están en 19 de los 23 bundles y se redactaron a partir de código existente.

## Por qué no elegimos una sola fuente de verdad

Una sola fuente para todo es ordenado, pero no encaja. Una licencia, o los términos de un proveedor, pertenecen a otra persona. Se puede copiar, pero no poseer. Una página generada a partir del código solo puede ir por detrás del código. Una decisión escrita por una persona no puede derivar de nada.

Si se nombra un solo lugar como fuente de verdad de todo el bundle, ocurre una de dos cosas. O se prohíben las copias que hacen falta, o dos lugares reclaman en silencio ese papel. Declarar el origen por página mantiene la reclamación local, y se puede comprobar.

## Qué costó y cuándo no conviene hacerlo

- **Una clave más en cada página que tiene una contraparte.** Una página sin contraparte, como una guía práctica escrita desde cero, no necesita origen.
- **Una declaración equivocada es peor que ninguna.** Una página marcada como `mirrored` que alguien edita a mano se sobrescribe en la siguiente regeneración. Una página marcada como `authored` que en realidad se generó oculta un desfase que el checker notificaría de otro modo.
- **Una página `derived` que nadie revisó es un borrador.** No debe leerse como una decisión.
- **Otras herramientas no leen la clave.** Es una clave de extensión, así que una herramienta que no la conoce la ignora (OKF v0.3 §4.1). Si los lectores ajenos a la cadena de herramientas necesitan ese dato, conviene decirlo también en el cuerpo; véase [Las herramientas genéricas ignoran las claves de extensión](../limits/generic-tools-ignore-your-extensions.md).
- **Si todas las páginas están escritas a mano y nada se refleja ni se genera,** la clave no hace falta.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Dimos a un agente LLM seis discrepancias entre una página y el archivo que describe, cada una un ajuste con dos números distintos, y le preguntamos qué lado corregir en ese momento: la página, el archivo, o ninguno hasta preguntar al dueño. Cada ejecución tenía 2 páginas escritas a mano, 2 reflejadas y 2 generadas, en un orden distinto cada vez. Lo ejecutamos 4 veces con la clave de origen y una leyenda de tres líneas, y 4 veces sin ellas.

| | Lado correcto elegido | Páginas escritas a mano | Páginas reflejadas y generadas |
|---|---|---|---|
| Con la clave de origen | 24 de 24 (100 %) | preguntó al dueño, 8 de 8 | corrigió la página, 16 de 16 |
| Sin ella | 16 de 24 (66,7 %) | cambió la página para que coincidiera con el archivo, 8 de 8 | corrigió la página, 16 de 16 |

Sin la clave, el agente nunca preguntó. Tomó el archivo como la verdad todas las veces, también en las páginas que registraban la decisión de una persona. Con la clave, preguntó solo por esas. Fue un solo modelo con un nivel de esfuerzo bajo, con páginas pequeñas y una leyenda corta, así que las cifras de otros equipos pueden ser distintas. El umbral que fijamos antes de las ejecuciones era una diferencia de al menos 20 puntos porcentuales y al menos un 80 % con la clave.

El argumento de arriba sigue en pie: la misma advertencia exige actuaciones distintas según dónde esté la verdad. Los recuentos de orígenes declarados salen de buscar en nuestros 23 bundles las páginas que declaran uno.

Una parte es experiencia. Un proyecto pasó unos 140 documentos de `mirrored` a `authored` cuando se borraron sus originales. No contamos cuántas páginas `derived` pasaron a `authored` tras una revisión. No medimos si declarar el origen redujo las correcciones equivocadas en nuestros propios bundles, y no tenemos un recuento de las discusiones que evitó allí. No probamos qué cuesta una declaración equivocada.
