---
type: Practice
title: Escribir un valor contado una vez y apuntar a la página que lo posee
description: "Un número o un rango escrito en dos páginas queda desactualizado en una de ellas. En 8 de 8 ediciones de prueba que solo cambiaban la tabla propietaria, un agente LLM dejó atrás el recuento copiado; las páginas que apuntaban a la tabla siguieron correctas en 16 de 16. Conviene nombrar un propietario, apuntar a él por ID y escribir cómo contar."
tags: [links, duplication, consistency, review]
x-okfbp-nav-title: "Escribir una vez un valor contado"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/write-a-value-once-and-point-to-it.md
x-okfbp-source-sha256: "46f1e8e9af824abd3e1ced253b92d1a89e5de71d322d70d8a4f736ea8785fd75"
---

# Escribir un valor contado una vez y apuntar a la página que lo posee

Cuando dos páginas indican el mismo número, rango o nombre, una de ellas será incorrecta tras la siguiente edición. Conviene elegir la página que decide el valor. Todas las demás apuntan a ella por ID y no lo repiten. Si una página necesita un recuento, se escribe cómo contarlo (qué página, qué filas) y se omiten las cifras.

Esta página es `measured`. Pedimos a un agente LLM que editara 32 veces un bundle de prueba pequeño y contamos qué páginas quedaron incorrectas. Las cifras están en «Cómo lo sabemos».

## Qué ocurrió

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

Nivel de evidencia: `measured` para la afirmación del título, en un bundle de prueba con un agente LLM como editor. Antes de medir, anotamos qué contaría en contra: que el recuento copiado quedara incorrecto en 3 o menos de 16 ediciones, o cualquier recuento incorrecto en una página que apuntara a la tabla.

El bundle tenía seis páginas. Una poseía una tabla de estados con 6 estados y 5 eventos, 30 celdas. Una página de diseño de pruebas indicaba el resultado esperado de una de dos maneras: con las cifras «30 celdas», o como «un resultado por cada celda de la tabla de estados de SPEC-0005». Una página de glosario enumeraba los nombres de los estados en las dos versiones. Pedimos al agente que añadiera un estado a la tabla, de dos maneras: solo la tarea, o la tarea más «si alguna otra página tiene que cambiar por esto, cámbiala también». Cada combinación se ejecutó 8 veces, sobre una copia nueva, con un modelo rápido y esfuerzo bajo.

| Página de diseño de pruebas | Petición | Recuento que se quedó en 30 | Estado que faltaba en el glosario |
|---|---|---|---|
| Copia las cifras | Solo la tarea | 8 de 8 | 8 de 8 |
| Copia las cifras | La tarea, y corregir otras páginas | 0 de 8 | 0 de 8 |
| Apunta a la tabla | Solo la tarea | nada que pueda quedar mal | 6 de 8 |
| Apunta a la tabla | La tarea, y corregir otras páginas | nada que pueda quedar mal | 0 de 8 |

El agente terminó la edición de la tabla en las 32 ejecuciones. Cuando se le pidió solo la edición, dejó incorrecto el recuento copiado todas las veces, y la lista copiada de nombres en 14 de 16 ejecuciones. Cuando se le pidió corregir también otras páginas, corrigió todas las copias. La página que apuntaba a la tabla fue correcta en las 16 ejecuciones y no ganó ninguna cifra. Así que una copia solo sigue siendo correcta si quien edita va a buscarla, y un puntero no depende de eso. Es un solo modelo sobre un solo bundle pequeño; no probamos con personas como editoras.

Los recuentos de la revisión anteriores son hallazgos de una IA, no errores confirmados. No medimos cuántas discrepancias evitó en nuestros propios bundles eliminar las copias. No contamos cuántas páginas reescribimos para seguir la regla.
