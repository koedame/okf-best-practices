---
type: Practice
title: Escribir un valor contado una vez y apuntar a la página que lo posee
description: "Un número o un rango escrito en dos páginas queda desactualizado en una de ellas. Conviene nombrar una página como propietaria de cada valor, apuntar a ella por ID desde las demás y, para un valor contado, escribir cómo contar, no las cifras. Una máquina solo sugiere candidatos; quien lee los juzga."
tags: [links, duplication, consistency, review]
x-okfbp-nav-title: "Escribir una vez un valor contado"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/write-a-value-once-and-point-to-it.md
x-okfbp-source-sha256: "4de118bb2c05d9234ed6cd1ce2958ed69de502f20e1865637487b6703ff07eea"
---

# Escribir un valor contado una vez y apuntar a la página que lo posee

Cuando dos páginas indican el mismo número, rango o nombre, una de ellas será incorrecta tras la siguiente edición. Conviene elegir la página que decide el valor. Todas las demás apuntan a ella por ID y no lo repiten. Si una página necesita un recuento, se escribe cómo contarlo (qué página, qué filas) y se omiten las cifras.

## Qué pasó

El manual de nuestra herramienta de trazabilidad da dos ejemplos de este desfase. Una tabla de estados pasa de 30 a 42 celdas, mientras un diseño de pruebas sigue diciendo «las 30 celdas». Un control de velocidad ofrece 0,5, 1 y 2, y la página de la notación admite de 0,25 a 4. Son ejemplos del manual, no recuentos de nuestros bundles.

El mismo manual dice qué puede detectar una máquina y qué no. Nuestro linter compara nombres entre documentos. No puede comparar números, rangos ni valores de claves, así que no hace nada ante los dos casos anteriores. El consejo del manual es eliminar las copias antes de construir cualquier comprobación para ellas.

Sí añadimos algo: dos puntos de revisión para una pasada de revisión con IA. Uno pregunta si un valor contado en una tabla se ha copiado como cifras en otra página. El otro pregunta si las páginas que nombran el mismo término o la misma página discrepan sobre un valor, un rango, un nombre o una clave. El commit que los añadió dice que, en un bundle en el que el linter pasó con 0 errores, un lector sin contexto encontró 25 discrepancias entre páginas. No podemos decir de qué bundle se trataba.

Después, dos bundles pequeños ejecutaron esos puntos durante una semana aproximadamente. El punto de los valores copiados produjo 666 resultados: 67 hallazgos y 599 «ok». De los 67 hallazgos, 24 se corrigieron en la misma pasada, 39 se notificaron para que una persona decidiera y 4 se plantearon como preguntas abiertas. El punto de los valores compartidos produjo 670 resultados: 89 hallazgos y 581 «ok».

Esos recuentos son juicios de una IA. Ninguna persona los comprobó, así que no son el número de errores reales. Un hallazgo fue una página de diseño que copiaba, como las cifras «1 a 7», el número de elementos de una lista de una página de interfaz. Añadir un elemento a la lista habría dejado la cifra incorrecta.

## Qué hicimos

Cuatro reglas, en el orden en que las aplicamos.

1. **Un propietario por valor.** La página que define un rango, un nombre o una clave lo contiene. Las demás escriben «las opciones de velocidad están en la tabla de la notación (SPEC-0003)».
2. **Escribir cómo contar.** Para un recuento de celdas, filas o elementos, se escribe el método.

   ```markdown
   Expected result: one row for every state in the state table (SPEC-0005),
   times one column for every event in the same table.
   ```

   El texto nombra la página que posee la tabla, así que el número cambia cuando cambia la tabla.
3. **Un valor distinto puede ser una relación.** Las opciones del control (0,5, 1, 2) son un subconjunto del rango de la notación (de 0,25 a 4). Se escribe la relación, «un subconjunto del rango de la notación», y el rango se mantiene en un solo lugar.
4. **Tratar la salida de la máquina como candidatos.** Los puntos de revisión enumeran lugares que leer. Quien lee decide qué página es la correcta. Cuando no está claro, el punto plantea una pregunta a una persona y no edita.

Es la misma idea que [escribir cada relación una sola vez](write-links-in-one-direction.md), aplicada a los valores. Un valor que vive fuera del bundle sigue [la regla del espejo](../staleness/mirror-outside-sources-with-a-fingerprint.md).

## Qué cuesta y cuándo no conviene hacerlo

- **Quien lee debe seguir un puntero.** Una página que dice «véase SPEC-0003» es menos cómoda que una que muestra las cifras. Conviene mantener el puntero donde el número pueda cambiar y admitir las cifras directas donde no.
- **Las reglas de recuento requieren cuidado.** «Filas por columnas» es exacto solo mientras la tabla siga siendo una cuadrícula.
- **La revisión es lenta.** Ejecutar los puntos exigió una pasada por todos los documentos. Los números anteriores proceden de dos bundles pequeños.
- **Un número fijo no lo necesita.** El número de días de una semana no merece un ID.

## Cómo lo sabemos

Esto es `experienced`. Escribimos la regla después de encontrar el desfase, ejecutamos la revisión con IA en dos bundles y contamos los resultados registrados.

Los recuentos anteriores son hallazgos de la IA, no errores confirmados. No medimos cuántas discrepancias evitó eliminar las copias. No contamos cuántas páginas reescribimos para seguir la regla.
