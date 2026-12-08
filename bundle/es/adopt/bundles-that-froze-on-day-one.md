---
type: Pitfall
title: Los bundles llenados con lo que había para copiar se congelaron el día en que se crearon
description: Doce bundles pequeños se escribieron de una vez a partir de incidencias y páginas de wiki y después se detuvieron. En seis de ellos, los 41 documentos se crearon en 11 horas y no se añadió ninguno en los 7,5 días siguientes, mientras su código seguía avanzando y algunos documentos se quedaban atrás.
tags: [adoption, migration, staleness]
x-okfbp-nav-title: "Bundles congelados desde el primer día"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/bundles-that-froze-on-day-one.md
x-okfbp-source-sha256: "265516588d22aa6399a119dd94c6b0d6c4997f1ef03de9cd948435c23bd1f468"
---

# Los bundles llenados con lo que había para copiar se congelaron el día en que se crearon

Un bundle escrito de una vez a partir de registros existentes puede detenerse el mismo día en que se escribe. Solo contiene los tipos de documento que la fuente tenía por casualidad, así que los cambios del código que no cubre ningún tipo de documento no dejan rastro. Si además esos documentos no están ligados al código, ninguna comprobación se entera de que se quedan atrás.

## Qué ocurrió

Unos 20 bundles de proyecto comparten una misma herramienta de trazabilidad. Doce de ellos son pequeños, de 4 a 11 documentos cada uno. Se crearon de una vez para repositorios que aún no tenían bundle y se llenaron con lo que había para copiar: páginas de wiki, copiadas sin cambios, y registros que un script extrajo de las incidencias. Las notas legales y de seguridad se añadieron esa misma noche.

Después se detuvieron:

- **Ningún documento nuevo.** En seis de los bundles, los 41 documentos se crearon en las 11 horas siguientes a la creación del bundle. En los 7,5 días posteriores no se añadió ni uno. Pasado el primer día, solo cambiaron de texto las notas legales y los requisitos de seguridad de dos bundles.
- **Zonas de espera que nunca se vaciaron.** Cada registro de incidencias empezaba con una línea que decía que los elementos que pasaran a documentos de requisitos, de diseño o de decisión se borrarían de él. En seis bundles, esos 25 registros contenían 193 elementos, y 7,5 días después seguían todos ahí. En los otros seis bundles, 24 de 32 registros de este tipo entraron en un solo commit y no se volvieron a tocar. Ninguno de los doce bundles tiene un documento de requisitos, de diseño o de decisión al que pasar los elementos.
- **Código que siguió avanzando.** El código de esos repositorios sumó unos 70 commits después de crearse los bundles. Ningún documento de los doce bundles nombra un archivo de código.

Algunos documentos se quedaron atrás respecto al código:

- **Una premisa que desapareció en menos de dos horas.** Una nota legal describía un archivo de diseño que no contenía imágenes incrustadas. Un commit de código borró ese archivo 1 hora y 39 minutos después de escribirse la nota. La nota todavía lo describe.
- **Un mismo hecho en dos documentos, uno actualizado.** Un proyecto publicó su repositorio. Su documento de requisitos de seguridad registró la publicación 9,4 minutos después. Su modelo de amenazas, en el mismo bundle, sigue diciendo que el repositorio es privado. Ninguno de los dos enlaza al otro.
- **Un tipo de cambio sin tipo de documento.** Un bundle no tenía documento de seguridad, porque no había ninguna página de wiki de la que copiarlo. Su código recibió esa semana tres cambios de seguridad de dependencias, y otros dos bundles registraron el mismo tipo de cambio en sus documentos de seguridad. En este bundle los cambios no constan en ninguna parte.

Ninguna comprobación informó de nada de esto. Los documentos no nombran archivos de código, así que los cambios del código no generan para ellos ningún hallazgo de contenido desactualizado, y el detector de contenido desactualizado que la organización tiene aparte excluye la carpeta donde están los bundles de proyecto. Las comprobaciones propias de los bundles siguieron en verde porque sus reglas no tenían nada a lo que aplicarse; véase [Cero documentos comprobados no es un «correcto»](../checks/zero-subjects-is-not-a-pass.md).

El mismo patrón aparece en otros dos bundles de la misma tanda: en uno, 7 de 10 registros de incidencias no se cambiaron nunca; en otro, los siete registros de incidencias se quedaron tal como se escribieron mientras el código de la herramienta que describen sumaba unos 500 commits.

## Qué hicimos

Todavía no está resuelto. En los bundles congelados no ha cambiado nada: los registros de incidencias siguen en su sitio, y el modelo de amenazas y la nota legal siguen afirmando lo que ya no es cierto.

Dos tipos de documento sí se mantuvieron al día, y muestran qué funcionó:

- **Registros que escribe una herramienta.** Los registros de comprobaciones de seguridad, que una herramienta escribe después de un commit de código, llegaron entre 1 y 11 minutos después del commit en seis bundles.
- **Un documento que una regla liga a una tarea.** Un bundle que contiene la arquitectura en ejecución de una aplicación web tiene una regla según la cual el documento de arquitectura se actualiza en la misma tarea que un cambio de infraestructura. Tras los dos cambios de este tipo cuyos tiempos pudimos medir, se actualizó unos 2 minutos y 25 segundos después de cada fusión.

## Qué cuesta y cómo evitarlo

- **Documentos que parecen actuales.** Un documento congelado no lleva ninguna marca de antigüedad. Su último cambio puede ser una reescritura del frontmatter que lo hace parecer reciente.
- **Costos fijos sin el beneficio.** En los seis bundles, el archivo de configuración tiene por sí solo 86 u 87 líneas, frente a 4 a 9 documentos.

Para evitarlo:

- **Decidir los tipos de documento a partir del código, no de la fuente.** Si el código tiene dependencias, necesita un lugar donde registrar las decisiones sobre dependencias, existiera o no una página de wiki.
- **Dar a las zonas de espera un responsable y una fecha.** Un registro que dice «mover estos elementos y después borrarlos» necesita un tipo de documento al que moverlos y una tarea que lo haga.
- **Ligar cada documento al código o a una tarea.** Un documento ligado a archivos de código recibe hallazgos de contenido desactualizado. Un documento que no se puede ligar al código necesita una regla como la de la arquitectura de arriba, o una herramienta que lo escriba.
- **Si nada de eso compensa, no crear el bundle.** Véase [Puede que OKF no haga falta si la búsqueda ya responde, el conjunto es pequeño o nadie lee el índice](../start/when-not-to-use-okf.md). En [En un código base existente, documentar primero donde cambia el código y cubrir el resto a grandes rasgos](start-where-change-happens.md) se explica por dónde empezar en su lugar.

## Cómo lo sabemos

Nivel de evidencia: `measured`, a partir de los archivos de los bundles y de su historial de git, aproximadamente una semana después de crearse. Contamos los documentos por día y el día en que se creó cada uno, las líneas que empiezan con un marcador de lista en cada registro de incidencias al crearse y hoy, los commits por documento y los commits de código de cada repositorio posteriores a la creación del bundle, a partir de copias locales que no se actualizaron. Los documentos que se quedaron atrás se encontraron emparejando commits de código con commits de documentos por sus mensajes; encontramos 13 parejas en seis bundles, así que puede haber otros desfases. Los intervalos se calcularon con la hora del committer. No registramos si alguien abrió estos documentos, así que no podemos decir si un documento congelado confundió a algún lector.
