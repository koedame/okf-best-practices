---
type: Pitfall
title: La lentitud venía de recalcular, no de leer archivos
description: En un bundle de unos 1300 documentos, leer todos los archivos suponía alrededor del 1 % de una ejecución de lint lenta; el resto eran resultados recalculados en cada llamada. Conviene guardar los resultados en caché y acotar el recorrido antes de pasar el bundle a una base de datos o reescribir la herramienta.
tags: [scale, performance, tooling]
x-okfbp-nav-title: "Lentitud por recalcular"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/recomputation-not-reading.md
x-okfbp-source-sha256: "009efd6fe63153cb84bcd1d555405e4254305676a4b6a40950084f8ace1c4fd5"
---

# La lentitud venía de recalcular, no de leer archivos

Cuando una herramienta que trabaja sobre un bundle grande se vuelve lenta, es tentador culpar a los archivos: miles de archivos Markdown pequeños deben de ser lentos de leer, así que se empaquetan en una base de datos. Lo medimos, y la lectura era alrededor del 1 % de la espera. El tiempo se iba en volver a calcular los mismos resultados en cada llamada.

Los números proceden de un solo bundle, en una máquina de 16 núcleos que en ese momento estaba ocupada con otros trabajos. Conviene tomarlos como proporciones, no como benchmarks.

## Qué ocurrió

Nuestra herramienta de trazabilidad trabaja sobre un bundle de unos 1300 documentos, unos 14 MB de Markdown. Su comando de lint tardaba entre 2,5 y 5,3 segundos, según la carga de los demás trabajos de la máquina. Mostrar un solo documento tardaba 2,6 segundos. Los agentes llaman a estos comandos muchas veces mientras trabajan, así que los segundos se acumulaban.

## Qué medimos

Medimos el tiempo de cada parte antes de elegir una solución.

![Leer todos los archivos fue alrededor del 1 % de una ejecución de lint; el resto fue cálculo.](recomputation-not-reading.svg)

| Qué | Tiempo |
|---|---|
| Leer todos los documentos de los archivos | 37 ms (146 ms con la caché de páginas fría) |
| Leer todos los documentos de una base de datos de un solo archivo | 23 ms (42 ms con la caché de páginas fría) |
| Una ejecución de lint | de 2,5 a 5,3 segundos |

Pasar los documentos a una base de datos habría ahorrado unos 14 ms en una ejecución que tardaba segundos.

## Qué probamos y qué descartamos

| Opción | Qué medimos | Decisión |
|---|---|---|
| Empaquetar el bundle en una base de datos de un solo archivo | Lectura: 37 ms de los archivos, 23 ms de la base de datos | Descartada. La lectura es alrededor del 1 % de la espera, y una base de datos como fuente pierde el diff línea a línea, la fusión y grep. |
| Mantener un proceso residente con todo en memoria | Lint: 5,3 s, después 4,3 s con los documentos retenidos y 2,9 s con todo retenido | Descartada. Casi la misma ganancia que guardar los resultados en caché, más un proceso que gestionar y un estado desactualizado que descartar. |
| Reescribir en un lenguaje compilado | Solo el recorrido: de 724 ms a 4 ms. No se midió la ejecución completa | Descartada por ahora. Acotar el recorrido en el código existente lo redujo de 817 ms a 72 ms, sin una segunda base de código. |
| Repartir el trabajo entre procesos | No se midió | Descartada. La máquina ya tenía más de 15 de sus 16 núcleos ocupados con otros trabajos. |
| Desactivar la recolección de basura | Lint: de 5,3 s a 5,1 s | Descartada. Dentro de la variación entre ejecuciones. |

Lo que adoptamos:

1. **Dejar de recalcular en cada llamada.** Conservar los resultados de los pasos costosos y reutilizarlos mientras sus entradas no cambien.
2. **Acotar el recorrido.** Mirar solo las líneas que podrían coincidir, no todas las líneas de todos los documentos.
3. **No volver a comprobar un estado sin cambios.** La comprobación del final del turno de un agente omite el trabajo cuando nada ha cambiado desde la comprobación anterior.
4. **Aligerar el checker de formas, que es independiente.** Véase [acelerar el checker](../checks/make-the-checker-fast.md).

Los archivos Markdown siguen siendo la fuente. Toda caché o índice que añadimos es desechable: se borra y la herramienta lo reconstruye.

## Una trampa al comprobar que una versión más rápida sigue siendo correcta

Al acotar el recorrido, primero reescribimos el `\d` de un patrón como `[0-9]`. En la mayoría de los motores de expresiones regulares con Unicode activado, `\d` también coincide con dígitos de otras escrituras, como los dígitos de ancho completo. Nuestros archivos reales daban los mismos resultados con ambas formas, así que una prueba con archivos reales habría pasado. En su lugar comparamos la versión antigua y la nueva con 200 000 entradas aleatorias; discrepaban en unas 900. Conservamos el patrón original como referencia e hicimos que la versión más rápida coincidiera con él.

## Qué cuesta y cuándo replantearlo

Guardar resultados en caché exige código que sepa cuándo un resultado está desactualizado. Para que eso siguiera siendo sencillo, indexamos las cachés por contenido y no por tiempo ni por nombre de archivo: si el texto de entrada es el mismo, el resultado es el mismo.

Dejamos escrito cuándo reconsiderar las opciones descartadas, para que nadie las proponga de nuevo sin datos nuevos:

- el bundle supera unos 10 000 documentos, o
- una ejecución de lint sigue tardando más de 3 segundos con los resultados en caché.

Incluso entonces, el plan es mantener Markdown como fuente y añadir una base de datos solo como un índice que se pueda tirar.

## Una medición posterior sobre el mismo bundle

Más tarde, con el bundle en unos 1400 documentos, volvimos a medir el tiempo de la herramienta: lint tardó de 12,0 a 12,9 segundos en tres ejecuciones, y el comando status 13,1 segundos en dos. La máquina estaba ocupada en ese momento, con una carga media de entre 7 y 24 en 16 núcleos. No hemos buscado la causa, así que estas cifras ni confirman ni desmienten la conclusión anterior. Superan el umbral que dejamos escrito para reconsiderar, una ejecución de lint de más de 3 segundos con los resultados en caché, así que la cuestión vuelve a estar abierta para este bundle.

## Cómo lo sabemos

Nivel de evidencia: `measured`, una sola vez, en un bundle de unos 1300 documentos, en una máquina de 16 núcleos con la carga de otros trabajos. Los tiempos de ejecución variaron entre 2,5 y 5,3 segundos para el mismo comando, así que las diferencias pequeñas son ruido. La comparación de corrección usó 200 000 entradas aleatorias. La medición posterior consistió en cinco ejecuciones sobre el mismo bundle con unos 1400 documentos, en una máquina igual de ocupada, sin perfilado. Conviene medir la propia herramienta con un perfilador antes de elegir una solución; la causa puede ser distinta.
