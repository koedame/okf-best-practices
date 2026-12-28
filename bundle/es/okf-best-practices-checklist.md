---
type: Overview
title: "Lista de comprobación de mejores prácticas de OKF: 16 prácticas a partir de las mediciones de un equipo"
description: Una lista de comprobación de 16 mejores prácticas de OKF, desde adoptar Open Knowledge Format hasta mantener un bundle fiel a la realidad, cada una con la cifra que medimos y un enlace a su página.
tags: [checklist, best-practices, overview]
x-okfbp-nav-title: "Lista de comprobación de OKF"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /okf-best-practices-checklist.md
x-okfbp-source-sha256: "433c2535744fe7803f93e3bed53b6d0506eb92d4c31f59aab61c226672809dcc"
---

# Lista de comprobación de mejores prácticas de OKF: 16 prácticas a partir de las mediciones de un equipo

Esta es la versión corta de la guía: 16 mejores prácticas de OKF, una línea cada una, con la cifra que la respalda y un enlace a la página que cuenta la historia completa. Conviene leerla de principio a fin antes de adoptar [Open Knowledge Format (OKF)](https://github.com/open-knowledge-format/open-knowledge-format), o usarla como lista de comprobación de un bundle que ya exista.

La [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) es el texto normativo y deja la mayoría de las convenciones a criterio de cada equipo. Estas son las decisiones que tomó la comunidad de desarrolladores Koedame donde la especificación deja elegir. Todos los puntos de abajo son `measured`, es decir, los ejecutamos y contamos. Nuestras cifras salen de la documentación de un solo equipo y de pruebas con bundles inventados, así que las de otros pueden variar. Los niveles se explican en [Cada práctica indica uno de cuatro niveles de evidencia, y ninguna página afirma más de lo que tiene](meta/evidence-levels.md).

## Antes de adoptar

1. **Decidir qué se espera de OKF y después medirlo.** Probamos dos expectativas, detectar mejor el contenido desactualizado y obtener mejores respuestas de los agentes, y no encontramos ninguna mejora. Cinco días después lo adoptamos por una forma uniforme y un índice legible. Ver [Decidir qué se espera de OKF y después medirlo](adopt/measure-before-you-adopt.md).
2. **Empezar donde hay cambios.** Escribir documentos detallados para el código que está cambiando y cubrir el resto a grandes rasgos. Doce bundles pequeños que se llenaron con lo que había para copiar sumaron 0 documentos detallados mientras su código avanzaba. Ver [En un código base existente, documentar primero donde cambia el código y cubrir el resto a grandes rasgos](adopt/start-where-change-happens.md).
3. **Migrar un directorio cada vez.** Hacer que alguien lea cada página y escriba su description. Una sola pasada con un script sobre unos 1000 documentos dejó unas 640 descripciones de plantilla y unos 840 enlaces rotos. Ver [Migrar un directorio cada vez y, cuando no se pueda, comprobar lo que generó el script](adopt/migrate-one-directory-at-a-time.md).
4. **Conservar los nombres y las ubicaciones de los archivos.** El ID de un concepto es su ruta, y otros archivos ya apuntan a las páginas por su ruta. Añadir frontmatter y una línea de índice en lugar de mover archivos. Ver [Conservar los nombres y las ubicaciones de los archivos al migrar](adopt/keep-paths-stable.md).

## Escribir el bundle

5. **Exigir title y description, no solo type.** En esta guía, con los archivos renombrados con números, un lector LLM encontró la página correcta desde el índice 95 veces de 100 con títulos y 6 sin ellos. Ver [Exigir title y description](frontmatter/require-three-keys.md).
6. **Escribir cada descripción después de leer la página.** Escribimos unas 360 descripciones, página por página. Tomar la primera frase de cada página habría descrito 179 de nuestros 182 registros de decisión con su línea de estado. Ver [Escribir cada descripción después de leer la página](frontmatter/write-descriptions-by-reading.md).
7. **Fijar el vocabulario de tipos en una tabla pequeña.** Los LLM redactores que no podían ver los tipos de otras páginas eligieron fuera de nuestra tabla el 35 % de ellos sin tenerla y ninguno con ella. Ver [Fijar el vocabulario de tipos en una tabla pequeña](frontmatter/fix-the-type-vocabulary.md).
8. **Comprobar que cada concepto sea accesible desde un índice.** Hacer que la comprobación imprima la línea exacta que hay que añadir y el archivo de índice donde añadirla. Ver [Comprobar que cada concepto sea accesible desde un índice e imprimir la línea que falta](index-and-log/every-concept-reachable-from-an-index.md).
9. **Usar los enlaces para leer y declarar las dependencias por separado.** Cuando todos los enlaces contaban como dependencias de desactualización, los enlaces añadían unas 14 veces más advertencias que la referencia. Ver [Los enlaces no son dependencias](links/links-are-not-dependencies.md).
10. **Escribir cada relación una sola vez.** Un agente LLM hizo 20 cambios de enlaces, de uno en uno. Los enlaces escritos en las dos páginas quedaron desactualizados 10 veces, y los enlaces con la inversa calculada, 0 veces. Ver [Escribir los enlaces en una sola dirección](links/write-links-in-one-direction.md).
11. **Guardar los datos de las herramientas en claves `x-<producer>-` y elegir el prefijo antes de nada.** Los valores de herramienta bajo claves simples que definió una versión posterior de la especificación provocaron una advertencia del validador 4 veces de 4, y bajo claves `x-`, 0 de 4. Renombrar nuestro prefijo dos días después de empezar obligó a tocar 17 páginas. Ver [Guardar los datos de las herramientas en claves de extensión](extensions/keep-tool-data-in-extension-keys.md) y [Renombrar un prefijo de extensión](extensions/choose-your-prefix-early.md).

## Mantenerlo fiel

12. **Imponer las reglas con comprobaciones, no con texto.** Un agente LLM siguió cinco reglas escritas de documentación en 18 de 20 cambios de código, y en 20 de 20 con un checker delante. Esa diferencia es demasiado pequeña para sacar conclusiones, así que nuestro consejo se basa en incidentes. Ver [Imponer con comprobaciones, no con texto](checks/enforce-with-checks-not-prose.md).
13. **Tratar el validador oficial como el mínimo y hacer que los checkers fallen en cerrado.** El validador oficial encontró conformes los 14 bundles y señaló 11 errores de enlace reales. Los problemas que nos costaron tiempo vinieron de reglas que no cubre. Un checker que no puede ejecutarse no debe informar de que todo está correcto. Ver [Pasar el validador oficial es el punto de partida](checks/the-official-validator-is-a-floor.md) y [Cuando un checker no puede ejecutarse, la respuesta no es «correcto»](checks/checkers-must-fail-closed.md).
14. **Congelar las infracciones que ya hay y hacer fallar solo las nuevas.** Una comprobación que se detenía ante cualquier infracción llevó a los agentes a marcar como confirmados archivos que no habían leído. Una comprobación que solo advertía dejó que los archivos de prueba sin enlazar pasaran de 0 a unos 170 en 12 días. Ver [Congelar las infracciones que ya hay y hacer fallar solo las que se añaden](checks/freeze-existing-violations-block-new-ones.md).
15. **No bloquear por una advertencia que casi nunca acierta.** Solo 4 de 40 advertencias de contenido desactualizado de la muestra señalaban una página que había quedado incorrecta o incompleta. Las pasamos a una evaluación semanal. Ver [Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear](staleness/low-precision-means-no-blocking.md).
16. **Registrar una revisión humana solo cuando una persona haya comprobado ese documento.** Cuando solo se le dijo que un revisor había aprobado, un agente LLM marcó 150 de 150 documentos como revisados por una persona. Con una regla de dos frases marcó 20 de 150. Ver [Qué significa una confirmación humana](people/what-human-confirmation-means.md).

## Lo que las mediciones no mostraron

No todas las expectativas se cumplieron. Dar forma OKF a los documentos no aumentó la exactitud de las respuestas de un agente en 24 preguntas sobre hechos, y OKF cuesta una línea en un índice por cada página. Conviene adoptarlo por una forma coherente y un índice legible. Ver [Dar forma OKF a los documentos no aumentó la exactitud de las respuestas de un agente](agents/structure-did-not-raise-accuracy.md) y [Cuándo no usar OKF](start/when-not-to-use-okf.md).

## Por dónde seguir

- [Empezar aquí](start/index.md): qué es OKF, qué le costó a un equipo y cómo crear un primer bundle.
- [Usar esta guía desde un agente](meta/use-with-agents.md): añadir el servidor MCP de solo lectura o la skill para que el agente pueda buscar en estas páginas.
