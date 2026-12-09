---
type: Practice
title: "Ocultar el frontmatter, dejar que una IA lea el cuerpo y tratar las discrepancias como lugares donde mirar"
description: "Ocultamos el frontmatter de 176 documentos de cuatro bundles, pedimos a una IA que dedujera el tipo, el status y los enlaces solo a partir del cuerpo y comparamos. De 153 discrepancias que se mantuvieron en dos de tres ejecuciones, 30 eran desactualización real (3 en el cuerpo, 27 en el frontmatter), y 25 de ellas se podían encontrar sin una IA. Conviene usarlo como un hallazgo ocasional para un lector, no como una condición que detenga el trabajo."
tags: [checks, review, ai, frontmatter, consistency]
x-okfbp-nav-title: "Leer el cuerpo a ciegas"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/read-the-body-blind-and-compare-with-frontmatter.md
x-okfbp-source-sha256: "94fe2216ff10f2e599e20f5f6341a943a80d666ad5dc98739e1fe3a9b2c1721b"
---

# Ocultar el frontmatter, dejar que una IA lea el cuerpo y tratar las discrepancias como lugares donde mirar

Un bundle dice muchas cosas dos veces: en el frontmatter y otra vez en el cuerpo. Ese solapamiento puede servir de detector. Se oculta el frontmatter, se da a una IA solo el cuerpo, se le pide que deduzca el tipo, el status y los enlaces, y se compara su deducción con lo que dice el frontmatter. Donde no coinciden, puede que la página esté desactualizada. La respuesta de la IA no es la verdad. La clave de corrección es el frontmatter, y la discrepancia solo indica a una persona dónde leer.

## Qué ocurrió

Lo ejecutamos sobre cuatro de nuestros bundles: tres con tipo, status y enlaces (49, 33 y 31 documentos) y uno solo con tipo y status (63 documentos: todos sus documentos `stable` y obsoletos y 20 de sus borradores). Cada documento se entregó a la IA por separado, sin el frontmatter y sin la sección de trazabilidad generada por una máquina. Ejecutamos cada bundle tres veces. La IA fue un único modelo de tamaño medio, sin herramientas.

Contamos como discrepancia el caso en que al menos dos de las tres ejecuciones diferían del frontmatter. Salieron 153. Después, un revisor, un agente de IA que trabaja para nosotros, leyó el cuerpo de cada una y la clasificó. La clasificación es el juicio de una sola persona y los límites entre las clases tienen margen.

| En qué quedó | Cantidad | Proporción |
|---|---|---|
| El cuerpo está desactualizado | 3 | 2 % |
| Al frontmatter le falta algo o está desactualizado | 27 | 18 % |
| La IA se equivocó: el cuerpo no da pruebas, así que nadie podía verlo | 58 | 38 % |
| La IA se equivocó: confundió u omitió algo que el cuerpo sí dice | 59 | 39 % |
| No se pudo decidir | 6 | 4 % |

Así, 30 de 153, aproximadamente una de cada cinco, eran reales. Las otras cuatro de cada cinco eran un error de la propia IA o una pregunta que el cuerpo no puede responder.

Destacaron tres cosas.

- **La mayoría de los hallazgos reales no necesitaban una IA.** 25 de los 27 hallazgos del frontmatter eran enlaces que el cuerpo nombra, con todas las letras, como base o como premisa, pero que el frontmatter no lista. Un script que lea los ID escritos en el cuerpo y los compare con los enlaces del frontmatter los encuentra. Solo 2 necesitaron a la IA.
- **El cuerpo estaba desactualizado solo en 3 casos, y los tres eran documentos marcados como obsoletos.** Su texto no decía nada sobre haber sido retirados y se leía como vigente. Las deducciones de tipo y de status produjeron 70 discrepancias, de las cuales 3 eran reales. Los 30 documentos `stable` del cuarto bundle se dedujeron como borradores, porque el status lo decide la confirmación de una persona y el cuerpo no la dice.
- **Muchos enlaces tampoco se pueden comprobar por ninguna de las dos vías.** Contando los enlaces en los que el cuerpo de ninguno de los dos extremos nombra al otro, encontramos 34 de 48 en un bundle, 14 de 27 en otro y 21 de 21 en el tercero. En esos casos, ni un script ni una IA tienen nada con que comparar.

Las ejecuciones difirieron entre sí. El mismo tipo salió en las tres ejecuciones para el 82–98 % de los documentos, según el bundle, y el mismo status para el 90–100 %. El mismo conjunto de enlaces salió en las tres solo para el 54–79 %. Un documento costó entre 0,6 y 1,1 centavos de dólar estadounidense, y los cuatro bundles a tres ejecuciones cada uno costaron 4,68 dólares en total.

## Qué hicimos

1. **Ejecutar primero la parte determinista.** Se comparan los ID que nombra un cuerpo con los enlaces de su frontmatter, en ambos sentidos. No cuesta nada y no tiene varianza.
2. **Reservar el paso de la IA para lo que el script no puede leer.** En nuestros datos, son los documentos cuyo cuerpo debería señalar su estado, como los obsoletos.
3. **Entregar cada discrepancia a un lector.** El informe lista el documento, el elemento, el valor del frontmatter y en cuántas de las tres ejecuciones coincidieron. Un lector decide qué lado está equivocado, o que la IA se equivocó.
4. **Ejecutarlo pocas veces.** Cuesta una pasada por todos los documentos y da una lista distinta cada vez.
5. **No detener el trabajo por ello.** Una comprobación determinista puede detener un merge porque da siempre la misma respuesta. Esta no puede, porque la lectura de una IA varía y la mayoría de sus discrepancias son errores suyos.

Esto no pide escribir más cosas dos veces. Aprovecha el solapamiento que ya existe. [Escribir un valor una sola vez y apuntar a él](../links/write-a-value-once-and-point-to-it.md) elimina copias para evitar que se desfasen, y esta comprobación ayuda donde quedan copias, como un status en el frontmatter que el cuerpo también da a entender. Sobre qué debe ir en el frontmatter, véase [qué pasa al frontmatter y qué se queda en el cuerpo](../frontmatter/what-moves-to-frontmatter-and-what-stays-in-the-body.md).

## Qué cuesta y cuándo no conviene hacerlo

- **Cuatro de cada cinco hallazgos son ruido.** Un lector que deba abrir 153 lugares para encontrar 30 dejará de leer.
- **Solo ve lo que dice el cuerpo.** Un status que descansa en la confirmación de una persona no se puede deducir del texto, así que la comprobación no dice nada sobre él.
- **La lectura varía.** Conviene usar el número de ejecuciones que coincidieron como señal aproximada, y no tomar una sola ejecución como respuesta.
- **No usarlo donde basta un script.** Si el problema es un enlace que el cuerpo nombra y el frontmatter no tiene, se leen los ID con un script.
- **Un bundle pequeño que se lee a menudo puede no necesitarlo.** De todos modos se notará una página obsoleta que esté desactualizada.

## Cómo lo sabemos

Esto es `measured`: lo ejecutamos y contamos. Los límites son estos. Un solo revisor clasificó las 153 discrepancias, y ese revisor era un agente de IA. Leímos el cuerpo entero solo en una parte de los documentos; en el resto leímos las líneas que rodean a los ID nombrados y la evidencia citada por la IA. No clasificamos los ID que el cuerpo nombra y que la IA no eligió (18 en un bundle). Usamos un solo modelo de IA y cuatro bundles, todos nuestros. No hemos medido si encontrar los 30 casos reales cambió lo que hizo la gente después, ni lo hemos ejecutado sobre un bundle escrito por otra persona.
