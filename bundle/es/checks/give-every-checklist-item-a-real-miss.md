---
type: Practice
title: "Dar a cada punto de una lista de comprobación un fallo real, con su fecha, y contar si la regla se cumple"
description: Nuestra lista de comprobación para cambios de configuración asocia a cada punto un fallo que ocurrió de verdad, con su fecha y lo que se rompió. Al recontar, 6 de 9 puntos tenían un fallo real y la propia regla de la lista sobre los ejemplos no se cumplía con exactitud. No medimos si los ejemplos redujeron los fallos.
tags: [checks, checklists, operations]
x-okfbp-nav-title: "Un fallo real para cada punto"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/give-every-checklist-item-a-real-miss.md
x-okfbp-source-sha256: "b10c489a37a89b75e03a169400a4178c273f634e4ae1a90cd04c532a23a30ab0"
---

# Dar a cada punto de una lista de comprobación un fallo real, con su fecha, y contar si la regla se cumple

Un punto de lista que solo dice qué mirar es fácil de saltar. Un punto que dice además qué dejó alguien sin mirar, en qué día y qué se rompió es más difícil de saltar. Conviene asociar un fallo real a cada punto. Después, de vez en cuando, hay que recontar si los puntos cumplen la regla escrita sobre ellos, porque una regla sobre los ejemplos se desvía como cualquier otra.

## Qué ocurrió

Mantenemos una lista de comprobación para los cambios de configuración: trasladar una función de una máquina a otra, añadir un worker, cambiar la configuración de los contenedores o los ajustes de acceso. Tiene 9 puntos en tres grupos: 4 antes de empezar, 3 durante el cambio y 2 antes de terminar. Las primeras líneas dicen que el «ejemplo» bajo un punto es un fallo que ocurrió de verdad.

Recontamos los puntos frente a esa frase:

| Qué contamos | Puntos |
|---|---|
| Puntos que contienen la palabra «ejemplo» | 6 (puntos 1, 2, 3, 4, 5 y 8) |
| Puntos que contienen un fallo real | 6 (puntos 1, 2, 3, 4, 5 y 9) |
| Puntos sin ejemplo y sin fallo | 2 (puntos 6 y 7) |
| Fallos reales en total | 9 |

Dos puntos no encajan con la frase. El ejemplo del punto 8 no es un fallo: registra dónde se hizo una de esas comprobaciones. El fallo del punto 9 es real, pero no lleva la palabra «ejemplo». Registra dos commits que cambiaron solo un archivo de configuración y llegaron sin que se actualizara la página de diseño, y la ejecución completa de las pruebas siguió en rojo unas 2,5 horas, que es el caso de [Los cambios sin sello actualizado dejaron la rama principal en rojo durante 2 horas y 39 minutos](unstamped-changes-break-main.md).

Las fechas muestran cómo creció la lista. 7 de los 9 fallos son de un solo día, y 5 de ellos estaban en la primera versión de la lista. Los otros 2 se añadieron más tarde ese mismo día. El fallo del punto 9 es del día siguiente. Unos diez días después se añadió un fallo más al punto 5: tras trasladar unos ajustes a un directorio nuevo, fallaron 17 trabajos en cola en unos 20 minutos. La lista es el lugar donde ponemos el fallo una vez que nos ha costado algo.

## Qué hicimos

Cada punto está escrito como una instrucción, seguida de uno o más fallos, cada uno con su fecha y lo que se rompió:

```markdown
3. **Secrets and permissions**: list the secrets the feature needs and the
   names it may write.
   Example: a cleanup job tried to create a status value and was refused
   with a 403 (day 1).
```

Tres hábitos la mantienen útil:

- **Un fallo nuevo va bajo el punto al que pertenece.** El punto 5 obtuvo su segundo fallo de esa manera.
- **La fecha va con el ejemplo.** Dice al lector hace cuánto ocurrió. Cuando teníamos la corrección, también se nombra.
- **Recontamos.** El recuento de arriba salió de buscar la palabra «ejemplo» y las fechas, y de leer cada punto.

La lista no es la única protección. Una prueba falla cuando cambia un archivo de configuración y no cambia la página de diseño que lo cubre; la lista es adonde se acude cuando la prueba detiene el cambio. Véase [Lo que el cuerpo en Markdown no pudo hacer por sí solo](../limits/what-markdown-alone-cannot-do.md).

## Qué costó y cuándo no conviene hacerlo

- **Hace falta un fallo para escribir uno.** Los puntos 6 y 7 no tienen ninguno, y no lo inventamos.
- **La frase puede ser errónea.** Nuestra introducción decía que todo ejemplo era un fallo, y dos puntos no encajaban. Una regla sobre la lista necesita el mismo recuento que cualquier otra regla.
- **Los ejemplos son de una sola configuración.** Los nuestros mencionan nuestras máquinas y nuestras herramientas, así que no se trasladan. Lo que se traslada es la forma: una instrucción y después un fallo con fecha.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Los recuentos de puntos y de fallos salen de leer la lista, donde están escritos los 9 puntos y las fechas. Los recontamos al escribir esta página. El relato de cuándo se añadió cada fallo sale del historial del archivo de la lista. No comprobamos con registros los 17 trabajos fallidos ni los demás fallos: son como los exponen la lista y nuestro registro de decisión. No medimos si añadir ejemplos redujo los fallos.

Volvimos a contar aproximadamente una semana después. Seguía habiendo 9 puntos y 9 fallos con fecha, y los puntos 6 y 7 seguían sin ejemplo ni fallo. También intentamos medir el efecto de los ejemplos con un agente LLM. El agente revisó tres planes de cambio cortos con la lista de verificación, 10 ejecuciones con los ejemplos y 10 con los puntos sin ejemplos. En las dos condiciones, todas las ejecuciones encontraron todos los puntos que se aplicaban. La lista sin ejemplos produjo un punto que no se aplicaba, en una ejecución. Así que esta prueba no pudo mostrar ninguna diferencia: en un plan corto revisado punto por punto, no se omitió nada ni siquiera sin ejemplos. Lo que afirma esta página se refiere a una lista de verificación leída en mitad de una tarea larga, y esta prueba no llegó a ese caso.
