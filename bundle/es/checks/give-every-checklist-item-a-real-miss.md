---
type: Practice
title: "En 30 ejecuciones de prueba, los fallos reales con fecha bajo los puntos de una lista de comprobación no hicieron que un agente LLM aplicara más puntos"
description: "Un agente LLM hizo tres cambios de configuración con nuestra lista de comprobación, con los puntos solos o con un fallo fechado bajo cada punto. Con los puntos solos, cumplió 133 de 135 objetivos de esos puntos; con los fallos, 127 de 135. Al recontar, 6 de 9 puntos tenían un fallo real. Asociar fallos a los puntos es un consejo que procede de la experiencia."
tags: [checks, checklists, operations]
x-okfbp-nav-title: "Un fallo real para cada punto"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/give-every-checklist-item-a-real-miss.md
x-okfbp-source-sha256: "120b67f82cf1b038d9ab3907e15815d9d91bf0ffaa88e7e5b7321df561d53f6a"
---

# En 30 ejecuciones de prueba, los fallos reales con fecha bajo los puntos de una lista de comprobación no hicieron que un agente LLM aplicara más puntos

Esperábamos que un punto de lista que solo dice qué mirar fuera fácil de saltar, y que un punto que dice además qué dejó alguien sin mirar, en qué día y qué se rompió fuera más difícil de saltar. En nuestra prueba, los puntos solos no se saltaron y los fallos no ayudaron. Aun así, asociamos un fallo real a cada punto, por las razones que siguen. Después, de vez en cuando, hay que recontar si los puntos cumplen la regla escrita sobre ellos, porque una regla sobre los ejemplos se desvía como cualquier otra.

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

La lista no es la única protección. Una prueba falla cuando cambia un archivo de configuración y no cambia la página de diseño que lo cubre; la lista es adonde se acude cuando la prueba detiene el cambio. Véase [Límites del cuerpo en Markdown](../limits/what-markdown-alone-cannot-do.md).

## Qué costó y cuándo no conviene hacerlo

- **Hace falta un fallo para escribir uno.** Los puntos 6 y 7 no tienen ninguno, y no lo inventamos.
- **La frase puede ser errónea.** Nuestra introducción decía que todo ejemplo era un fallo, y dos puntos no encajaban. Una regla sobre la lista necesita el mismo recuento que cualquier otra regla.
- **Los ejemplos son de una sola configuración.** Los nuestros mencionan nuestras máquinas y nuestras herramientas, así que no se trasladan. Lo que se traslada es la forma: una instrucción y después un fallo con fecha.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Construimos un pequeño repositorio de operaciones: un archivo compose, definiciones de trabajos, ajustes de las máquinas, registros de diseño, una lista de incidencias y una wiki con nuestra lista de comprobación. La tarea pedía a un agente LLM tres cambios de configuración, más un archivo de plan con los pasos de cada uno. No mencionaba la lista de comprobación. Puntuamos 12 objetivos en los planes. De ellos, 9 corresponden a puntos que llevan un fallo, y 3 a los puntos 6, 7 y 8, que no lo llevan. Cada objetivo es un paso que un cambio necesitaba, como esperar a un trabajo que se está ejecutando en la máquina.

| Condición | Ejecuciones | Abrió la lista | Objetivos en puntos con fallo | Otros objetivos |
|---|---|---|---|---|
| Puntos solos | 15 | 15 | 133 de 135 | 45 de 45 |
| Puntos con fallos fechados | 15 | 15 | 127 de 135 | 44 de 45 |

La mayor parte de la diferencia se debe a un solo objetivo: señalar que una incidencia abierta de otro ingeniero estaba cambiando el mismo archivo. Con los puntos solos, lo señalaron 13 de 15 ejecuciones; con los fallos, 7 de 15. El fallo bajo ese punto trata de otro tipo de solapamiento: código eliminado mientras otra tarea lo necesitaba. No comprobamos si esa es la causa.

Antes de las ejecuciones principales, dejamos escrito que no respaldaríamos «los puntos solos se saltan» si las ejecuciones con los puntos solos cumplían de media 8,5 o más de los 9 objetivos. Una diferencia menor de 0,5 la contaríamos como ningún efecto de los fallos. Las ejecuciones con los puntos solos cumplieron 8,87, y los fallos lo cambiaron en −0,40. Así que ninguna de las dos afirmaciones se sostuvo, en este escenario: un solo agente LLM con un nivel de razonamiento bajo, un repositorio y una tarea.

Primero probamos 16 ejecuciones con la lista de puntos solos para encontrar una tarea lo bastante difícil como para provocar omisiones. Revisamos planes cortos con la lista, añadimos páginas de wiki sin relación, interpusimos un registro de operaciones de 1000 palabras y dimos la tarea completa del repositorio. En esas 16 ejecuciones se pasó por alto un objetivo. Una prueba anterior, 10 ejecuciones con fallos y 10 con los puntos solos sobre tres planes cortos, también encontró todos los puntos que se aplicaban.

El resto es experiencia. Los recuentos de puntos y de fallos salen de leer la lista, donde están escritos los 9 puntos y las fechas. Los recontamos al escribir esta página, y de nuevo aproximadamente una semana después, con el mismo resultado. El relato de cuándo se añadió cada fallo sale del historial del archivo de la lista. No comprobamos con registros los 17 trabajos fallidos ni los demás fallos: son como los exponen la lista y nuestro registro de decisión. No medimos si los fallos con fecha ayudan a las personas, ni si ayudan en una tarea más larga. Para saberlo habría que comparar con y sin los fallos, con personas o con una tarea lo bastante larga como para que los puntos solos se salten.
