---
type: Practice
title: Documentar primero donde cambia el código y cubrir el resto a grandes rasgos
description: No conviene intentar escribir documentos detallados para todo un código base a la vez. Se añaden documentos detallados donde el código está cambiando, se cubre el resto con resúmenes generales cuyo desfase se lista en lugar de señalarse con advertencias, y los registros que no siguen al código se dejan fuera del bundle que sigue al código.
tags: [adoption, scope, traceability]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/start-where-change-happens.md
x-okfbp-source-sha256: "3e2ac5fa91f250700e97b2d93c0ae623ab2db60686dc49bfd21d7b6f1d66b8c2"
---

# Documentar primero donde cambia el código y cubrir el resto a grandes rasgos

Al empezar a vincular documentos con el código, conviene escribir documentos detallados solo donde el código está cambiando. Todo lo demás se cubre con documentos de resumen general que no piden una revisión cada vez que cambia su código. Se dejan fuera los documentos que nunca estuvieron pensados para seguir al código.

## Qué ocurrió

Añadimos una herramienta de trazabilidad que mantiene los documentos de OKF vinculados a los archivos de código fuente que describen y avisa cuando cambia un archivo vinculado. El código base tenía unos 730 archivos y ningún documento de ese tipo. En los 30 días anteriores, unos 540 de esos archivos habían cambiado, unas 2100 veces en total.

Esperábamos dos problemas si documentábamos todo al detalle de una vez. No daríamos abasto para revisar tantos documentos nuevos. Y con tanto cambio, los commits generarían sin parar avisos del tipo «el código cambió, comprobar el documento» para documentos que nadie había pedido. Más tarde reprodujimos el historial: alrededor de la mitad de todas las tareas habría generado uno, frente al 8 % con el diseño que elegimos (véase «Cómo lo sabemos»).

## Qué hicimos

Decidimos en dos pasos, el mismo día.

**Paso 1: documentos detallados donde hay cambios.** Los documentos de requisitos, de arquitectura y de diseño se añadieron solo para el área que una tarea estaba cambiando. Descartamos cubrir todo el código base con documentos de arquitectura generales en esta fase. Las tareas en paralelo habrían provocado avisos de «el código cambió, el documento no» en cada cambio y habrían competido por actualizar las mismas huellas digitales en el mismo frontmatter.

**Paso 2: resúmenes generales sobre todo lo demás.** Unos 720 archivos seguían sin estar vinculados a ningún documento, y de ninguno de ellos se podía saber a qué funcionalidad pertenecía. Así que los cubrimos todos con un documento de resumen por funcionalidad, marcado como general, con el código como fuente de verdad:

```yaml
---
type: Module Overview
title: Reminder delivery
description: Schedules reminders and sends them through the notification queue. Entry points, boundaries and dependencies only.
x-acme-detail: overview
x-acme-written-from: code
x-acme-covers: [src/reminders/, src/queue/sender.py]
---
```

Para estos documentos, un cambio en el código vinculado se lista como información, no se emite como advertencia. Un resumen solo se edita cuando cambian las responsabilidades, los puntos de entrada, los límites o las dependencias de la funcionalidad. Los documentos de diseño detallados mantienen la regla estricta: si cambia su código, la comprobación detiene el cambio hasta que alguien actualice o confirme el documento.

![El seguimiento estricto se aplica solo donde el código está cambiando; el resto se cubre a grandes rasgos o queda fuera del seguimiento frente al código.](start-where-change-happens.svg)

**No todos los documentos siguen al código.** Movimos al bundle que sigue al código solo unas 16 páginas de diseño. Los registros de decisión se quedaron donde estaban: registran una decisión y no cambian después. Las guías prácticas, las notas de investigación y el material de los proyectos también se quedaron, en bundles de OKF corrientes. Seguirlos frente al código solo produciría avisos que no exigen ninguna acción. Véase [No copiar lo que ya está citado](dont-copy-what-is-already-cited.md).

También consideramos y descartamos:

| Opción | Por qué no |
|---|---|
| Cubrir todo a grandes rasgos y revisar en cada cambio | Los documentos se mantienen actualizados, pero alrededor de la mitad de todas las tareas carga con una revisión |
| Documentar solo los cerca de 170 archivos centrales | Se sigue sin saber a quién pertenecen los cerca de 550 archivos restantes |

## Qué costó y cuándo no conviene hacerlo

- **Los resúmenes se desactualizan en los detalles.** Ninguna comprobación evita que se desfasen. Quien lea uno tiene que confirmar los detalles en el código.
- **La cobertura parece mejor de lo que es.** Cada archivo pertenece a algún documento, pero la mayoría de los documentos son generales. Conviene marcarlos como tales y hacer que los informes muestren por separado la cobertura general y la detallada.
- **Dos reglas que explicar.** Quienes contribuyen necesitan saber qué documentos bloquean y cuáles solo informan.

Si el código base es pequeño o cambia poco, se documenta al detalle una vez y se prescinde de la capa general. En [Documentos generales, alertas generales](../staleness/coarse-documents-coarse-alerts.md) se explica cómo tratar las advertencias de desfase en los documentos generales.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Lo elegimos antes de documentar el código base y nunca ejecutamos la alternativa de todo al detalle. Después reprodujimos el historial del repositorio para contar con qué frecuencia cada diseño habría pedido una revisión.

- **Qué contamos.** Para cada commit de los 30 días anteriores a la decisión, los archivos de código que cambiaba. Agrupamos los commits en tareas según el número de tarea del mensaje del commit: unas 810 tareas. Con «cada archivo tiene un documento detallado», cualquier tarea que cambiara código habría generado un aviso. Con el diseño elegido, solo lo generaría una tarea que cambiara uno de los 11 archivos con documentos de diseño estrictos.
- **Resultado antes de la decisión.** El 52,7 % de las tareas (el 28,7 % de los commits) cambiaba código y habría generado un aviso con el diseño de todo al detalle. El 8,0 % de las tareas (el 4,6 % de los commits) tocaba un archivo con seguimiento estricto.
- **Resultado en uso.** En las cerca de dos semanas posteriores a la decisión, unas 1150 tareas: el 55,4 % cambiaba código, y el 10,8 % tocaba un archivo con seguimiento estricto.

Así que el diseño de todo al detalle habría pedido una revisión en alrededor de la mitad de todas las tareas, no en casi todas como esperábamos al principio, y 6,6 veces más a menudo que el diseño que elegimos. Esto cuenta las tareas que generarían un aviso, no el tiempo que lleva una revisión. El alcance del código y la lista de archivos estrictos son los vigentes el día de la decisión, las cifras proceden de un solo repositorio con un equipo pequeño y muchas tareas de agentes en paralelo, y un código base que cambie más despacio mostrará tasas más bajas. Los recuentos de archivos de «Qué ocurrió» proceden del mismo historial.
