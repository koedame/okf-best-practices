---
type: Practice
title: Registrar quién preparó, ejecutó y juzgó cada prueba en un dispositivo físico
description: En un proyecto con un dispositivo físico, un agente juzgó los 12 resultados de prueba, incluidos los 2 en los que una persona hizo el trabajo físico, así que una persona comprobó de principio a fin 0 de 15 requisitos. Conviene registrar por separado la preparación, la ejecución y el juicio, conservar las ejecuciones fallidas junto a las que las sustituyeron y escribir como omitidos los elementos que no se probaron.
tags: [trust, testing, hardware, agents]
x-okfbp-nav-title: "Quién juzgó una prueba física"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/record-who-judged-a-physical-test.md
x-okfbp-source-sha256: "19ee88a18b225dee03f2a6f4f4fca27877d002c7b252a1b26330035377c94b0a"
---

# Registrar quién preparó, ejecutó y juzgó cada prueba en un dispositivo físico

Una prueba sobre hardware real tiene más de un actor. Alguien prepara el dispositivo, alguien ejecuta los pasos y alguien decide si el resultado es correcto. Conviene registrar los tres. Cuando lo hicimos, se vio que una persona había hecho trabajo físico en algunas pruebas y no había juzgado ninguna.

## Qué ocurrió

Un bundle de proyecto cubre un pequeño dispositivo físico que se controla a través de una red local. Sus pruebas sobre el dispositivo real se guardan en el bundle como registros de ejecución: 6 ejecuciones con 12 resultados, de los que 10 se superaron, 1 se omitió y 1 falló.

Cada resultado registra quién preparó y ejecutó la prueba y quién la juzgó:

| | Agente | Persona |
|---|---|---|
| Preparó y ejecutó | 10 | 2 |
| Juzgó si se superó o falló | 12 | 0 |

En los 2 resultados en los que una persona hizo el trabajo, como enchufar el dispositivo y apagarlo y encenderlo, el resultado lo decidió igualmente un agente. El checker del bundle lista 10 de los 12 resultados como juzgados solo por un agente, en el nivel informativo (no comprobamos por qué los otros 2 no están en su lista), y la pantalla de estado no cuenta ninguno como comprobación de una persona. Así que el veredicto de publicación fue «no se puede publicar», con 15 de 15 requisitos sin verificar, y el informe de salud de la herramienta dijo que había 0 requisitos verificados de principio a fin.

**Se conservó una ejecución fallida.** Una versión intentó que el dispositivo fuera más fácil de encontrar en la red. La comparación de antes y después sobre el dispositivo real mostró que la resolución de nombres no fallaba menos que antes. Esa ejecución se registró como fallida. Se encontró la causa y se anotó, se retiró el cambio y los criterios de superación se reescribieron como lo que el dispositivo promete. La ejecución de la versión siguiente se superó, con un fallo de resolución en 31 intentos, y se registró junto a la fallida. El registro fallido no se borró.

**Un elemento que no se probó se escribió como omitido.** Una comprobación en el propio ordenador del responsable dejó sin probar algunos casos de navegador y de red. Primero se registró como bloqueada y después se cambió a omitida. «Bloqueada» indica que la prueba falla, y el checker se detiene ante ella. No había fallado nada; esos casos no se habían probado. Tampoco se marcó la prueba como superada.

**Un procedimiento para el dispositivo real estaba fuera del bundle.** En un segundo proyecto, que se comunica con un dispositivo de medición físico a través de un enlace inalámbrico, los pasos para comprobar con el dispositivo real estaban en notas privadas. Se trasladaron al bundle como una guía de operación de unas 150 líneas, lo que supuso añadir un tipo de documento a la configuración del bundle y actualizar las referencias en 9 archivos. Era el único procedimiento para hardware real entre seis bundles pequeños que contamos. No ha cambiado desde que se trasladó.

## Qué hicimos

Un registro de ejecución guarda los tres papeles como campos separados, con el resultado junto a ellos:

```yaml
run: device-discovery-v2
results:
  - test: discovery-before-after
    setup:    { by: "human:alex" }    # plugged the device in, cycled its power
    operated: { by: "acme-agent" }
    judged:   { by: "acme-agent" }    # judged by an agent only
    outcome: pass
  - test: browser-cases
    setup:    { by: "acme-agent" }
    operated: { by: "acme-agent" }
    judged:   { by: "acme-agent" }
    outcome: skip
    reason: "Second browser and network cases not tried on the owner's machine"
```

- **Tres campos, tres respuestas.** Una persona que enchufó un cable no juzgó el resultado. El registro lo dice, y un checker puede contar los resultados que ninguna persona juzgó.
- **Una prueba superada que solo juzgó un agente se muestra como tal.** No se cuenta como comprobación de una persona. Por qué el nivel humano sigue siendo estricto se explica en [Cuando un agente reescribe una página, la revisión humana pasa a ser historial](ai-edits-demote-human-review.md).
- **Las ejecuciones fallidas se quedan.** La ejecución superada se añade junto a la fallida, no encima. Véase [Cuando se sustituye una decisión, conservar el registro antiguo y marcarlo](../people/supersede-dont-delete.md).
- **Lo que no se probó se marca como omitido, no como bloqueado.** Bloqueado se usa solo cuando la prueba falla y debe detener el trabajo.
- **El procedimiento para el dispositivo real va en el bundle**, junto a los requisitos que comprueba, para que la siguiente persona o el siguiente agente puedan ejecutarlo de la misma manera.

## Qué cuesta y cuándo no conviene hacerlo

- Registrar los papeles deja ver la carencia, pero no la cubre. En este bundle, ningún requisito puede verificarse de principio a fin hasta que una persona juzgue un resultado. Si la publicación necesita el juicio de una persona, hay que programarlo; el registro solo dirá que todavía no ha ocurrido.
- Cada resultado lleva tres campos más, y las ejecuciones fallidas añaden archivos que el lector tiene que saltarse.
- Un procedimiento que nunca se vuelve a ejecutar se queda desactualizado. No comprobamos si el procedimiento trasladado sigue funcionando con el dispositivo.
- Si nadie más que un banco de pruebas automatizado toca nunca el hardware, puede bastar con un solo campo de actor. La separación importa cuando personas y agentes se reparten el trabajo.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en dos bundles pequeños. Contamos una vez los registros de ejecución del primer bundle, aproximadamente una semana después de crearse: 6 ejecuciones, 12 resultados y el actor de cada papel. La lista del checker de resultados juzgados solo por agentes, el veredicto de publicación y el informe de salud salen de la salida de la herramienta del mismo día. La ejecución fallida conservada y el cambio de bloqueada a omitida salen del historial de versiones de ese bundle. El procedimiento para hardware real sale del historial del segundo bundle. El código del primer proyecto dejó de cambiar a los dos días, así que estos recuentos describen un proyecto breve. Las cifras de otros casos pueden ser distintas.
