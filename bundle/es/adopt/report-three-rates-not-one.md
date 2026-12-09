---
type: Practice
title: Informar de lo documentado, lo revisado y lo verificado como tres tasas, y medir una conjetura basada en el historial antes de usarla
description: Un único porcentaje de adopción oculta las lagunas. En un bundle, el 74,9 % de los archivos de código tenía un documento, el 2,2 % de los documentos tenía la revisión de una persona y la parte verificada no se podía leer. Una herramienta que conjetura la intención a partir del historial encontró el requisito del responsable para el 46,1 % de los archivos, así que conviene medir su tasa de aciertos en el propio historial antes de fiarse.
tags: [adoption, measurement, brownfield]
x-okfbp-nav-title: "Informar de tres tasas de adopción"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/report-three-rates-not-one.md
x-okfbp-source-sha256: "55917931255643a013d77c5354f3b5840ebe02778dc76efcdbf4e01257668f6d"
---

# Informar de lo documentado, lo revisado y lo verificado como tres tasas, y medir una conjetura basada en el historial antes de usarla

Al incorporar a OKF un código existente, la pregunta «cuánto llevamos» tiene tres respuestas distintas. Cuánto código tiene un documento, cuántos documentos ha revisado una persona y cuántos requisitos tienen pruebas que pasan son números separados, y avanzan a velocidades distintas. Conviene informar de los tres juntos. Si se usa una herramienta que propone la intención de un archivo a partir de su historial, hay que medir con qué frecuencia acierta en el propio historial antes de fiarse de ella.

## Qué ocurrió

Ejecutamos el comando de estado de nuestra herramienta de trazabilidad en nuestro bundle más grande y leímos tres tasas. La salida de un día, en un bundle de 365 documentos que cubren 1281 archivos de código dentro del alcance:

- **Documentado: 74,9 %.** 959 de 1281 archivos están asignados a un documento. Eso indica que cada uno de esos archivos tiene un responsable, pero no que el documento sea correcto, y un resumen general que cubre muchos archivos cuenta igual que uno detallado.
- **Revisado: 2,2 %.** 8 de los 365 documentos tienen una revisión humana. Los otros 357 no tienen ninguna. Véase [Registrar una confirmación humana solo cuando esa persona haya comprobado ese documento](../people/what-human-confirmation-means.md).
- **Verificado: no se puede leer.** La salida de estado enumera lo que falta, 141 sin evidencia y 12 sin pruebas, pero no el número de los que pasaron. No pudimos informar de una tasa sin recurrir a los resultados de base.

![El 74,9 % de los archivos de código tenía un documento, una persona revisó el 2,2 % de los documentos y la tasa de verificación no se pudo leer.](report-three-rates-not-one.svg)

Una sola cifra de «cobertura de documentación» habría sido la primera, 74,9 %, y se habría leído como casi terminado.

## Una conjetura basada en el historial necesita su propia medición

Para un archivo sin documento, nuestra herramienta puede proponer un responsable y un requisito a partir del historial de commits. Tiene un modo que se pone a prueba a sí mismo: para los archivos que ya tienen responsable, comprueba si este aparece entre los candidatos que habría propuesto. En nuestro historial de 16 466 commits, para los 959 archivos con responsable:

| Pregunta | Archivos | Tasa |
|---|---|---|
| El responsable estaba entre los candidatos | 296 | 30,9 % |
| El requisito del responsable estaba entre los candidatos | 442 | 46,1 % |
| La herramienta no hizo ninguna conjetura | 38 | 4,0 % |

El registro de cambios de la propia herramienta da 92 archivos de su historial, con tasas del 56,5 % (52 archivos) y del 79,3 % (73 archivos). No lo volvimos a medir. Los dos historiales dan tasas que difieren en un factor de entre 1,7 y 1,8, y no averiguamos por qué. El historial de otro equipo podría ser mejor o peor que cualquiera de los dos.

## Qué hicimos

- **Informar de tres números, nunca de su suma.** Documentado, revisado y verificado van en una sola línea, cada uno con su propio denominador. Si una tasa no se puede leer, se dice, como arriba.
- **Contar aparte los documentos generales.** Un documento que cubre una carpeta con una etiqueta aproximada no equivale a uno escrito para un archivo.
- **Probar la conjetura antes de usarla.** Se ejecuta la autoprueba en el propio historial y se lee la tasa de aciertos. Si es baja, se pregunta a quien conoce el código en lugar de dejar que los candidatos rellenen los documentos.
- **Confirmar cada candidato con los commits.** Un candidato pasa a un documento solo después de que alguien haya leído los commits de los que salió.

## Qué cuesta y cuándo no hacerlo

- **Un informe menos alegre.** Tres tasas se leen peor que una. Es lo que se busca, pero hay que esperar la pregunta «¿por qué solo un 2 %?».
- **Una tasa no es un objetivo.** No tenemos opinión sobre qué nivel es bueno en ninguna de las tres, y no medimos qué pasa con la calidad del código cuando sube la parte revisada.
- **La autoprueba solo cubre archivos que ya tienen responsable.** No dice nada de los archivos que nunca lo tuvieron, que pueden ser los más difíciles.

## Cómo lo sabemos

Medido (`measured`). Leímos las tres tasas de la salida de estado de la herramienta y las tasas de acierto de su autoprueba un día, en un bundle, una vez. Las cifras de los 92 archivos salen del registro de cambios de la herramienta y no se volvieron a medir. Las cifras de otros equipos serán distintas.
