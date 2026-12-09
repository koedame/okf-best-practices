---
type: Practice
title: Los documentos escritos a partir del código existente recogen lo que hace el código, no lo que alguien pretendía
description: Un documento generado a partir del código describe el comportamiento actual del código, errores incluidos. Conviene marcarlo como derivado, dejar que solo lo confirme una persona que lo haya leído y convertir cada punto que no se pueda distinguir como defecto o como intención en una pregunta abierta, en lugar de escribirlo en el texto.
tags: [adoption, brownfield, trust]
x-okfbp-nav-title: "Lo derivado no es intención"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/derived-docs-record-what-the-code-does.md
x-okfbp-source-sha256: "286a284adc702d643986c2ee17ada7354bc4c013fc3bf92399b1b6d79124199b"
---

# Los documentos escritos a partir del código existente recogen lo que hace el código, no lo que alguien pretendía

Al incorporar OKF a un código que no tiene documentos, los primeros documentos se escriben a partir del código, a menudo con un agente LLM. Un documento así dice lo que el código hace hoy, pero no lo que debía hacer. Conviene mantener separadas las dos cosas: marcar el documento como derivado, darlo por confirmado solo cuando una persona lo haya leído y poner cada punto que no se pueda clasificar en una pregunta abierta propia.

## Qué decidimos

Esperábamos un problema y fijamos las reglas antes de generar nada. El razonamiento es breve. Una función que redondea un precio en el sentido equivocado y otra que lo redondea así a propósito son iguales para quien lee el código. Si el documento generado enuncia ese comportamiento como un requisito, el defecto pasa a ser la especificación, y cada prueba y cada revisión construidas sobre ese documento lo protegen.

Nuestras reglas para los documentos generados a partir de código existente:

- **Marcar el origen del contenido.** Nuestra herramienta de trazabilidad tiene una clave para esto, con el valor `derived` hasta que una persona revisa el documento y se pasa a `authored`. La especificación no tiene esa clave. Es una clave `x-` propia, que la especificación deja a cargo de los productores (OKF v0.3 §4.1).
- **No confirmar en bloque.** Un evento `verified` con un actor `human:` dice que esa persona comprobó el documento (OKF v0.3 §7). Añadirlo a toda una tanda generada equivale a decir que personas leyeron documentos que nadie ha leído. Véase [Registrar una confirmación humana solo cuando esa persona haya comprobado ese documento](../people/what-human-confirmation-means.md).
- **No mejorar el comportamiento al describirlo.** Si el código devuelve `null` donde se esperaría un error, el documento dice que devuelve `null`.
- **No inventar un origen.** Un requisito que nada anterior explica queda sin enlace ascendente. Una comprobación de trazabilidad lo señala entonces como una laguna, y es cierto.
- **Convertir cada duda en una pregunta abierta.** Si no se distingue un defecto de una intención, no se escribe una frase con reservas en el texto. Se crea una pregunta por punto, como documento propio, y se enlaza con el documento al que se refiere.

Una pregunta tiene este aspecto. El tipo `Question` es un tipo de documento propio para las preguntas abiertas:

```markdown
---
type: Question
title: Does a refund of zero units mean "cancel" or "invalid"?
description: The refund function accepts zero units and returns success without a record. Nothing we found says whether that is intended.
tags: [refunds]
---

# Does a refund of zero units mean "cancel" or "invalid"?

What the code does: accepts 0, writes nothing, returns success.
What we found: no test, no comment, no caller that passes 0.
Document concerned: [Refund behavior](/specs/refund-behavior.md)
```

La pregunta es el único lugar donde vive la duda. El documento de comportamiento sigue diciendo lo que hace el código. Cuando una persona responde la pregunta, la respuesta pasa al documento de comportamiento o a una corrección, y la pregunta se cierra.

## Cuando el documento va por delante del código, o por detrás

A veces un documento es el objetivo y el código ha seguido otro camino. Solo hay dos casos en los que conviene devolver el documento al estado del código: una persona responsable de la decisión aprobó el cambio que hizo el código, o dos documentos se contradicen por un error de copia o por una nota de avance caducada y el lado correcto está claro. Si no hay pruebas, o la elección decide cómo se comporta el producto, se devuelve a quien decide. Cuando se cambia el documento, se anota quién decidió y con qué base; una decisión tomada por un agente sin una persona que se la delegara debe rechazarse.

## Qué cuesta y cuándo no hacerlo

- **Primeros documentos más lentos.** Los documentos generados esperan sin confirmar hasta que alguien los lee. Si nadie los va a leer nunca, la marca de derivado es honesta, pero los documentos siguen con poca confianza.
- **Una lista de preguntas que crece.** Cada duda se convierte en un documento. Al principio hay muchas, y conviene decidir quién las responde antes de generar.
- **No hace falta cuando los documentos van primero.** Si las personas escriben el documento y después el código, el documento recoge la intención y nada de esto se aplica.

## Cómo lo sabemos

Razonado (`reasoned`). Elegimos estas reglas a partir de cómo funcionan las descripciones generadas, y no hemos medido su efecto. No contamos cuántos defectos sacaron a la luz los documentos derivados ni cuántas preguntas llevaron a una corrección. En un bundle de unos 370 documentos, unos 270 llevan la marca de derivado y unos 100 la de `authored`, y una persona ha revisado 8. No comprobamos si alguna decisión de ese bundle devolvió un documento al estado del código. Las cifras de otros equipos serán distintas.
