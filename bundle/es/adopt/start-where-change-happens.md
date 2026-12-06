---
type: Practice
title: Documentar primero donde cambia el código y cubrir el resto a grandes rasgos
description: No conviene intentar escribir documentos detallados para todo un código base a la vez. Se añaden documentos detallados donde el código está cambiando, se cubre el resto con resúmenes generales cuyo desfase se lista en lugar de señalarse con advertencias, y los registros que no siguen al código se dejan fuera del bundle que sigue al código.
tags: [adoption, scope, traceability]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/start-where-change-happens.md
x-okfbp-source-sha256: "358c62d9cc830384366af1df07d7dc7f1e701e1f63c1720ac2a9d2eba889606c"
---

# Documentar primero donde cambia el código y cubrir el resto a grandes rasgos

Al empezar a vincular documentos con el código, conviene escribir documentos detallados solo donde el código está cambiando. Todo lo demás se cubre con documentos de resumen general que no piden una revisión cada vez que cambia su código. Se dejan fuera los documentos que nunca estuvieron pensados para seguir al código.

## Qué ocurrió

Añadimos una herramienta de trazabilidad que mantiene los documentos de OKF vinculados a los archivos de código fuente que describen y avisa cuando cambia un archivo vinculado. El código base tenía unos 730 archivos y ningún documento de ese tipo. En los 30 días anteriores, unos 540 de esos archivos habían cambiado, unas 2100 veces en total.

Esperábamos dos problemas si documentábamos todo al detalle de una vez. No daríamos abasto para revisar tantos documentos nuevos. Y con tanto cambio, cada commit generaría avisos del tipo «el código cambió, comprobar el documento», en casi todas las tareas, para documentos que nadie había pedido.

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
| Cubrir todo a grandes rasgos y revisar en cada cambio | Los documentos se mantienen actualizados, pero casi todas las tareas cargan con una revisión |
| Documentar solo los cerca de 170 archivos centrales | Se sigue sin saber a quién pertenecen los cerca de 550 archivos restantes |

## Qué costó y cuándo no conviene hacerlo

- **Los resúmenes se desactualizan en los detalles.** Ninguna comprobación evita que se desfasen. Quien lea uno tiene que confirmar los detalles en el código.
- **La cobertura parece mejor de lo que es.** Cada archivo pertenece a algún documento, pero la mayoría de los documentos son generales. Conviene marcarlos como tales y hacer que los informes muestren por separado la cobertura general y la detallada.
- **Dos reglas que explicar.** Quienes contribuyen necesitan saber qué documentos bloquean y cuáles solo informan.

Si el código base es pequeño o cambia poco, se documenta al detalle una vez y se prescinde de la capa general. En [Documentos generales, alertas generales](../staleness/coarse-documents-coarse-alerts.md) se explica cómo tratar las advertencias de desfase en los documentos generales.

## Cómo lo sabemos

Nivel de evidencia: `anticipated`. Lo elegimos antes de documentar el código base y nunca ejecutamos la alternativa de todo al detalle, así que no podemos mostrar cuál habría sido su carga de revisión. Los recuentos de archivos y de cambios proceden de los últimos 30 días del historial del repositorio.
