---
type: Practice
title: Empezar un bundle desde cero como borrador marcado y activar todas las comprobaciones cuando lleguen el código y las pruebas
description: En un proyecto nuevo sin nada que migrar se escribieron 84 documentos en 13 minutos, y ninguno de los 54 requisitos tenía un diseño de pruebas. Conviene marcar un bundle así como borrador, reconstruir sus índices en el mismo cambio y activar todas las comprobaciones en cuanto estén vinculados el código y los resultados de las pruebas; un bundle lo hizo al cabo de unas 22 horas.
tags: [adoption, checks, drafting]
x-okfbp-nav-title: "Empezar desde cero"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/starting-from-nothing.md
x-okfbp-source-sha256: "9c36520e5ad5bc5f838980e1cc55c8fb0a5bc0724b9fd95fd79db562bd971b98"
---

# Empezar un bundle desde cero como borrador marcado y activar todas las comprobaciones cuando lleguen el código y las pruebas

[Un primer bundle](your-first-bundle.md) parte de un directorio que ya se mantiene. Un proyecto nuevo no tiene ese directorio. Tres de nuestros bundles de proyecto se escribieron desde cero, antes que el primer código o a la vez que este. Se llenaron en minutos o en días, sus comprobaciones todavía no tenían con qué contrastar, y los índices se quedaron por detrás de los documentos mientras el código se adelantaba a ellos.

## Qué ocurrió

**84 documentos en 13 minutos, ninguno comprobado.** Un bundle se creó con una configuración de cuatro archivos y una marca en esa configuración que indicaba que todavía estaba en redacción. En 13 minutos, tres commits añadieron 84 documentos: 9 responsables y necesidades, 54 requisitos y 21 diseños de pruebas de aceptación, decisiones y preguntas abiertas. Cuando lo contamos, el checker daba 54 advertencias porque ningún requisito tenía un diseño de pruebas. La comprobación de publicación de la herramienta contaba 51 requisitos y decía que los 51 estaban sin verificar; no comprobamos por qué contaba 51 y no 54. Ninguna de las 8 necesidades se había validado, y ninguno de los 62 documentos que esperaban una revisión la tenía.

**Los índices no se reconstruyeron y la rama principal se puso en rojo.** Los commits que añadieron los documentos no reconstruyeron los índices ni las secciones de trazabilidad generadas. Una comprobación en la rama principal falló y bloqueó la fusión de un cambio ajeno. Veinte minutos después de crearse el bundle, un commit los reconstruyó y tocó 83 documentos. Esa sola reconstrucción supone el 41,3 % de los 201 cambios de documentos del historial del bundle. No medimos cuánto tiempo estuvo en rojo la rama principal.

**Después, el bundle casi se detuvo.** Tenía 86 documentos 27 minutos después de crearse, y los mismos 86 cuando lo contamos, unas cinco horas más tarde. Ese mismo día, los borradores y materiales del proyecto recibieron 28 commits y su repositorio público 31, frente a 9 del bundle. Los documentos escritos en los primeros minutos se quedaron como estaban. Doce bundles más pequeños llenados con material existente se congelaron de la misma manera; véase [Los bundles llenados con lo que había para copiar se congelaron el día en que se crearon](../adopt/bundles-that-froze-on-day-one.md).

**Una marca de borrador, retirada cuando hubo evidencia.** Un proyecto con un dispositivo físico empezó su bundle con la misma marca de borrador: 29 archivos de necesidades, requisitos y preguntas abiertas, y nada de código ni de pruebas. Unas 22 horas después se vincularon el código de los tres primeros hitos y los resultados de las pruebas unitarias, en emulador y en navegador, y el checker mostró 0 advertencias. Entonces se retiró la marca, con el motivo como comentario en la configuración. Las advertencias se quedaron en 0 desde entonces.

**Escribir el bundle antes que el código.** En otro proyecto nuevo, el primer commit del bundle llegó 9 minutos antes que el primer commit del repositorio de código. El primer commit en bloque añadió 84 documentos, y la primera implementación se fusionó unas 10,5 horas después de crearse el bundle. Los unos 210 documentos del bundle se añadieron todos en 7 días. En 9 días, el bundle recibió 155 commits que no eran actualizaciones de la herramienta, y el repositorio de código 79. Los 52 archivos de código acabaron todos vinculados a un documento. El checker sigue informando de 6 lugares en los que una especificación se escribió después de su código, y 7 preguntas abiertas piden ajustar documentos a código que ya se había publicado o fusionado. Para una versión, la especificación se escribió antes que la implementación, sus documentos se marcaron como en curso y la marca se retiró cuando el trabajo estuvo construido. Después, los documentos se volvieron a ajustar al código fusionado.

## Qué hicimos

- **Marcar el bundle como borrador desde su primer commit.** Los dos primeros bundles de arriba lo hicieron. Aquel en el que se retiró la marca tenía una condición para ello: código y resultados de pruebas vinculados, y el checker limpio. La marca se retira cuando se cumple la condición, y el motivo se deja junto al ajuste.
- **Reconstruir los índices en el mismo cambio que añade los documentos.** Un commit en bloque que deja atrás los índices hace fallar la siguiente comprobación, y esa comprobación puede detener el trabajo de otras personas. Véase [Crear documentos en bloque sin recargar el bundle cada vez](../scale/bulk-creation.md).
- **Marcar como en curso las especificaciones escritas antes que el código**, y retirar la marca cuando el código exista. Mientras la marca está puesta, un desfase entre un documento y el código se lee como algo esperado, no como desactualización.

## Qué cuesta y cuándo no conviene hacerlo

Una marca de borrador rebaja las comprobaciones, así que oculta desfases reales mientras siga puesta. El checker no dice cuándo retirarla. En el primer bundle la marca seguía puesta cuando lo contamos, menos de cinco horas después de crearse; en el segundo se retiró al cabo de unas 22 horas porque la condición estaba escrita.

Escribir antes que el código obliga a reescribir para acercarse a él. El proyecto que escribió primero tuvo casi el doble de commits en el bundle que en el código, y aun así mantenía una cola de preguntas sobre ajustar documentos a código ya publicado.

Si el proyecto ya tiene documentos, no conviene empezar desde cero. Lo indicado es seguir [Un primer bundle es un directorio, un índice en la raíz y cinco reglas desde el primer día](your-first-bundle.md) y mover un directorio que ya se mantiene.

## Cómo lo sabemos

Nivel de evidencia: `measured`, una vez por bundle. Contamos tres bundles de proyecto creados para proyectos nuevos, a partir de su historial del control de versiones y de la salida del checker y del estado de la herramienta, cada uno en un momento dado. El primer bundle tenía menos de cinco horas cuando lo contamos, así que tiene un día de historial. El segundo y el tercero tenían de 7 a 9 días. Los recuentos de documentos por commit y por día, los recuentos de commits de los repositorios de código en esos mismos días y las advertencias del checker son medidos. No medimos cuánto tiempo dedicaron a escribir las personas o los agentes, no medimos cuánto tiempo estuvo en rojo la rama principal y no comparamos estos proyectos con proyectos que empezaron migrando documentos.
