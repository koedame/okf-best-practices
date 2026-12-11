---
type: Pitfall
title: "Encadenar pasos de IA multiplica sus errores, así que conviene cerrar la salida con una comprobación que dé el mismo veredicto en cada ejecución"
description: "Poner una revisión de IA después de un borrador de IA no compensa los errores entre sí. Si cada uno de cinco pasos seguidos acierta 9 de cada 10 veces y los pasos son independientes, la cadena entera acierta unas 6 de cada 10. Conviene poner en la salida una sola comprobación que dé el mismo veredicto en cada ejecución, y hacerla más pesada a medida que crece el posible daño. Es un argumento y no lo medimos."
tags: [checks, agents, ci, reliability]
x-okfbp-nav-title: "Encadenar pasos de IA multiplica errores"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/chained-ai-steps-multiply-their-errors.md
x-okfbp-source-sha256: "edb1a85054d9080591e2bc4544cc8d67d0f8fd43d63be042d70866eda04b3339"
---

# Encadenar pasos de IA multiplica sus errores, así que conviene cerrar la salida con una comprobación que dé el mismo veredicto en cada ejecución

Cuando un paso de IA produce un trabajo y el siguiente paso de IA lo revisa, el par no es más seguro que un solo paso por defecto. Cada paso puede equivocarse a su manera, y una cadena solo acierta cuando aciertan todos sus eslabones. Un diseño más seguro mantiene pocos pasos de IA y pone en la salida una sola comprobación que responde igual en cada ejecución.

## La aritmética

Supongamos que un paso acierta 9 de cada 10 veces. Si se encadenan pasos que no dependen unos de otros, la probabilidad de que todos acierten es 0,9 multiplicado por sí mismo una vez por cada paso.

| Pasos seguidos | Probabilidad de que acierte cada paso |
|---|---|
| 1 | 90 % |
| 3 | 73 % |
| 5 | 59 % |
| 5 pasos, cada uno acierta 19 de cada 20 veces | 77 % |

Una cadena típica en torno a un documento tiene más de un paso de IA: una conversación para decidir qué escribir, un borrador, una revisión por otro agente y una segunda revisión. Cada uno se añadió para atrapar lo que el anterior pasó por alto. Según esta aritmética, cada uno añade también una manera de que la cadena falle.

## Dónde la aritmética es aproximada

El 90 % es un ejemplo, no una medición, y no medimos la tasa de acierto de ningún paso nuestro. Tres cosas mueven la cifra real.

- **Los pasos no son independientes.** Dos pasos que leen la misma petición poco clara tienden a cometer el mismo error, así que la probabilidad de un error que nadie atrapa puede ser mayor de lo que sugiere el producto.
- **Un paso posterior puede reparar uno anterior.** Un revisor que de verdad encuentra un defecto aumenta la probabilidad de que la cadena termine bien. El producto supone que esto nunca ocurre.
- **No todos los errores pesan igual.** Una coma equivocada y una cifra equivocada cuentan ambas como un fallo.

Por eso la tabla debe leerse como la dirección del efecto, no como un pronóstico. Lo que muestra es que añadir un paso del mismo tipo no hace bajar por sí solo la tasa de fallos. Tiene que encontrar algo que los pasos anteriores no pueden encontrar.

## Qué hicimos y qué sugerimos

No hemos hecho este experimento, así que lo que sigue es un diseño que esperamos que funcione, no uno sobre el que informemos.

**Cerrar la salida con una comprobación que no pueda variar.** Lo último antes de dar un cambio por terminado es un programa que da el mismo resultado, correcto o fallido, cada vez que se ejecuta con la misma entrada: una compilación, una comprobación de tipos, una prueba, el checker del bundle. No se cansa, no lee dos veces la misma petición poco clara y no da la razón porque el autor sonara seguro. [Hacer cumplir el formato con comprobaciones, no con una regla escrita](enforce-with-checks-not-prose.md) describe dónde se ejecuta una comprobación así.

**Hacer la comprobación más pesada a medida que crece el posible daño.** Una comprobación pesada en cada cambio es lenta y cuesta más que un error pequeño. Conviene elegir el peso según lo que cuesta un error.

| Lo que cuesta un error | Lo que hace la comprobación de salida |
|---|---|
| Un prototipo o un script que solo usa tu equipo | Comprobación de tipos, compilación y una ejecución que muestre que arranca |
| Una pantalla o un flujo por el que la gente hace clic | Prueba de extremo a extremo, comparación de capturas de pantalla, sin errores en la consola |
| Inicio de sesión, pagos, una migración de base de datos | Comprobaciones con un modelo aparte o con entradas aleatorias, y una migración que se ejecuta hacia adelante y hacia atrás |

**Hacer que un fallo diga qué corregir.** Una comprobación que solo dice «falló» manda al agente a adivinar. Conviene imprimir el archivo, la línea, qué regla se rompió y cómo repararlo, en segundos ([Un checker se ejecuta mucho más a menudo de lo que parece, así que conviene hacerlo rápido](make-the-checker-fast.md)).

**Mantener un lector de IA para lo que un programa no puede juzgar.** Una decisión de diseño o una frase que es verdadera pero no ayuda necesita un lector. Conviene usar uno, al final y solo para esa parte. [Después de redactar, hacer que un lector que no escribió los documentos lea el conjunto entero](../agents/fresh-reader-after-drafting.md) es un caso que encontró defectos que el checker no podía encontrar.

## Qué cuesta y cuándo no conviene hacerlo

- **Una comprobación determinista solo cubre lo que se puede escribir como regla.** Lo que queda lo sigue juzgando una IA o una persona, y esa parte sigue variando.
- **Escribir la barrera lleva trabajo al principio.** Para un script de un solo uso, una compilación y una ejecución pueden ser todo lo que la barrera merece.
- **Una barrera que los agentes pueden alcanzar y cambiar no es una barrera.** De eso trata la página [Mantener al juez fuera del alcance del agente que implementa](keep-the-judge-out-of-the-implementers-reach.md).
- **Menos pasos no siempre es mejor.** Si los pasos atrapan tipos distintos de error y cada hallazgo es real, el producto es el modelo equivocado para esa cadena.

## Cómo lo sabemos

Es `reasoned`. La multiplicación es aritmética, y su supuesto de independencia es el punto débil. No se apoya en recuentos propios de la frecuencia con que acierta un paso de IA ni en una comparación de antes y después de cadenas.

La idea procede de una publicación de karamage en Zenn, del 11/12 ([el artículo](https://zenn.dev/karamage/articles/b43b54961559ea), [la publicación en X](https://x.com/kara_mage/status/2131218484239663125)). Tal como la leemos, el autor sostiene que apilar pasos no deterministas sobre pasos no deterministas, como especificaciones en lenguaje natural, revisiones adversarias y la revisión de cada línea por una persona, reduce la probabilidad de un buen resultado. El remedio que propone es una barrera determinista en la salida cuyo peso siga el posible daño, y los tres niveles de arriba siguen su lista. Es un resumen nuestro, no una cita. No hemos probado los niveles.

Para el reparto entre lo que un programa puede comprobar y lo que queda como prosa, véase [OKF pone en la estructura lo que una máquina puede comprobar y deja el resto como prosa](../start/what-a-machine-checks-and-what-stays-prose.md).
