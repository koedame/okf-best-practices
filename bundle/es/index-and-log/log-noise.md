---
type: Pitfall
title: Aproximadamente una cuarta parte de nuestro registro de cambios decía que no había cambiado nada
description: Aproximadamente una cuarta parte de las entradas de nuestro registro de cambios de estructura anotaba una renovación de la huella digital sin cambio de contenido, y en aproximadamente una de cada siete no cambió ningún texto de página. Las mismas pocas páginas aparecían una y otra vez. Aparte, 20 líneas estaban por encima del primer encabezado de fecha, donde no miraban ni nuestra comprobación de formato ni el validador oficial. El historial del control de versiones tenía el mismo problema a mayor escala; en unos 20 bundles de proyecto, entre el 58 % y el 96 % de los commits eran actualizaciones automáticas de la herramienta.
tags: [log, fingerprints, checks]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/log-noise.md
x-okfbp-source-sha256: "2c3768f2049cc4c5c1a0c2647f38f1878363bdc0a84ac0ac810dfbaef4d7f32f"
---

# Aproximadamente una cuarta parte de nuestro registro de cambios decía que no había cambiado nada

Un registro de cambios sirve cuando cada línea dice que algo cambió. En el nuestro, aproximadamente una de cada cinco entradas decía que una página se había vuelto a comprobar sin que cambiara lo que dice cuando contamos por primera vez, y aproximadamente una cuarta parte cuando volvimos a contar con más cuidado. Los cambios reales seguían ahí, pero quien lee tenía que saltarse el ruido para encontrarlos.

## Qué ocurrió

Nuestras páginas de diseño llevan una huella digital de los archivos de configuración que describen. Cuando un archivo de configuración cambia, la huella digital deja de coincidir y las pruebas fallan hasta que alguien vuelve a leer la página y renueva la huella digital. Esa es la idea del diseño: una página no puede quedar desfasada en silencio respecto a lo que describe.

La huella digital cubría el archivo en bruto, así que cualquier cambio hacía fallar las pruebas, incluido un cambio en un comentario o una línea añadida que no afectaba a lo que dice la página. Cuando tomamos esa decisión, lo esperábamos y juzgamos que volver a leer una página era un costo pequeño. Al decidir no tuvimos en cuenta el registro de cambios: según nuestras reglas, cada renovación era un cambio de estructura, así que cada una recibía una línea en el registro de cambios.

Nuestro primer recuento buscó una sola frase en el registro de cambios y encontró unas 55 de aproximadamente 270 líneas (21 %). Para esta página volvimos a contar. Buscamos en cada entrada todas las frases que habíamos usado para una renovación sin cambio de contenido, y leímos cada coincidencia:

| Entradas del registro de cambios | Número | Proporción |
|---|---|---|
| Todas las entradas | unas 280 | |
| Anotan una renovación de la huella digital sin cambio de contenido | 70 | 25 % |
| ...y no cambiaron ningún texto de página | 42 | 15 % |
| ...y además editaron otras páginas | 28 | 10 % |

Las entradas «sin ningún texto de página» anotan un cambio en un archivo de configuración o en el código y, a continuación, que las páginas que lo describen se volvieron a leer y no necesitaban nada. Las entradas mixtas editan una página y enumeran varias otras que solo recibieron una renovación.

Hicimos el mismo recuento en cada una de las aproximadamente 290 versiones del registro de cambios. La proporción fue inferior al 8 % en los primeros días, subió hasta un máximo del 36 % al cabo de una semana y bajó de nuevo hasta alrededor del 25 % a medida que las entradas posteriores traían más cambios reales. De las entradas añadidas en los últimos nueve días, el 18 % seguía anotando una renovación sin cambio de contenido.

Las mismas páginas aparecían una y otra vez. Las 70 entradas nombran 24 páginas por su identificador. Una página aparece en 16 de ellas, y 30 de las 70 (43 %) nombran al menos una de las mismas cinco páginas. Algunas entradas nombran las páginas por su descripción en lugar de por su identificador, así que la repetición real es mayor de lo que muestran estas cifras.

![Nuestro primer recuento: aproximadamente una de cada cinco líneas del registro de cambios no anotaba ningún cambio de contenido.](log-noise.svg)

Las líneas con ruido tenían este aspecto:

```markdown
* **Update** Refreshed the fingerprint of the session page; content unchanged.
* **Update** Refreshed the fingerprint of the session page after a comment-only change to its config file.
```

## Un segundo problema en el mismo archivo

Al leer el registro de cambios con atención, encontramos 17 líneas por encima del primer encabezado de fecha. Cuando volvimos a contar para esta página, eran 20. Cada una se había escrito en un día posterior al del primer encabezado que tenía debajo: quienes escribían seguían añadiendo entradas nuevas al principio del archivo sin abrir un nuevo encabezado de fecha. La primera línea fuera de sitio apareció un día después de ese encabezado, y su número creció en 7 días distintos. La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) exige encabezados de fecha (OKF v0.3 §9), y una entrada fuera de todo encabezado no tiene una fecha en la que un lector pueda confiar.

Nuestra comprobación de formato dio el archivo por bueno. Comprueba que los encabezados sean fechas y que vayan con la más reciente primero. No mira las líneas anteriores al primer encabezado. El validador oficial se comporta igual. Ejecutamos ambos sobre una copia del registro de cambios de tres maneras:

| Cambio en la copia | Líneas por encima del primer encabezado | Validador oficial | Nuestro checker |
|---|---|---|---|
| Ninguno | 20 | no informa de nada | no informa de nada |
| Una línea más por encima del primer encabezado | 21 | no informa de nada | no informa de nada |
| Los dos primeros encabezados de fecha intercambiados (control) | 20 | advertencia sobre el orden de los encabezados | error sobre el orden de los encabezados |

Ambas comprobaciones detectan encabezados desordenados. Ninguna informa de entradas que quedan fuera de todo encabezado.

## Qué hicimos y qué sigue abierto

Mantuvimos la obligación de volver a leer la página. Renovar sin leerla dejaría sin sentido la huella digital. Más adelante pasamos las páginas de diseño a un único mecanismo de huella digital compartido con nuestras otras herramientas; véase [dos mecanismos de huella digital acabaron haciendo el mismo trabajo](../staleness/one-fingerprint-mechanism.md). Seguimos anotando en el registro de cambios las renovaciones sin cambio de contenido. Esta trampa no está resuelta.

Hay dos cambios que lo resolverían. Aún no hemos hecho ninguno, así que conviene tomarlos como no probados:

- Calcular la huella digital sobre el contenido normalizado en lugar de sobre los bytes en bruto, de modo que un cambio solo en un comentario no haga fallar las pruebas. Véase [calcular la huella digital sobre el contenido normalizado, no sobre el archivo en bruto](../extensions/fingerprint-normalized-content.md).
- No anotar una renovación que no cambió ningún contenido. La huella digital ya registra que la página se comprobó; el registro de cambios puede reservarse para los cambios de significado.

Para el segundo problema, la comprobación debería rechazar cualquier línea no vacía por encima del primer encabezado e indicar dónde le corresponde estar:

```python
lines = log_path.read_text().splitlines()
first = next((i for i, line in enumerate(lines) if line.startswith("## ")), len(lines))
stray = [line for line in lines[:first] if line.strip()]
if stray:
    print(f"{log_path}: {len(stray)} lines above the first date heading. "
          f"Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)")
```

```text
design/log.md: 20 lines above the first date heading. Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)
```

## El mismo ruido en el historial del control de versiones

La mayoría de nuestros bundles de proyecto no mantienen un registro de cambios, así que su constancia de los cambios es el historial de commits. Contamos unos 20 de ellos, y el historial tenía el mismo problema que nuestro registro de cambios, a mayor escala.

Nuestra herramienta de trazabilidad registra, en un pequeño archivo por bundle, a qué versión de la herramienta se actualizó el bundle por última vez. Un proceso programado toma cada versión nueva de la herramienta en cuanto pasan sus pruebas, ejecuta la actualización en cada bundle y hace commit del resultado. En ocho días, la herramienta pasó por 90 versiones menores en 109 commits de actualización. En la mayoría de los bundles, cada uno de esos commits cambiaba una línea: la versión registrada.

| Bundles | Commits que eran actualizaciones automáticas de la herramienta |
|---|---|
| Seis bundles pequeños, de 4 a 9 documentos cada uno | Del 92 % al 96 % |
| Otros seis bundles pequeños, de 9 a 11 documentos cada uno | Del 89 % al 91 % |
| Siete bundles de 8 a unos 1400 documentos | Del 58 % al 93 % |
| Un bundle nuevo de unos 210 documentos, en el que las actualizaciones también reescribían documentos | 41 % |
| Un bundle de un día | 1 de 9 |

En 19 de los 21 bundles, entre el 58 % y el 96 % de los commits eran estas actualizaciones. En los doce bundles pequeños, las actualizaciones no cambiaron ningún documento; solo cambió el archivo de versión.

Por eso el historial engañaba visto desde fuera:

- **El número de commits no muestra actividad.** En un bundle pequeño, 109 commits lo tocaron y ninguno lo escribió una persona para el bundle. En otro, el código no había cambiado durante un mes antes de que se creara el bundle; 107 de sus 114 commits eran actualizaciones de la herramienta.
- **Las actualizaciones siguen cuando el trabajo se detiene.** En el bundle de un proyecto con un dispositivo físico, todos los commits no automáticos cayeron en sus dos primeros días. Durante los cinco días siguientes, todos los commits fueron actualizaciones de la herramienta. Su historial parece vivo.
- **Los cambios reales quedan escondidos entre las actualizaciones.** Los seis bundles más pequeños tenían entre 4 y 20 commits que cambiaban contenido, repartidos entre unas 105 actualizaciones.

Hubo algo que ayudó. Como la actualización solo cambiaba el archivo de versión, que está fuera del directorio de documentos, un historial limitado al directorio de documentos no muestra ninguna actualización. No hemos cambiado cómo se registra la versión, así que esto es un hábito de lectura, no una solución.

## Cuándo vigilar este problema

Cualquier regla que obligue a escribir una línea de registro de cambios por un evento mecánico llenará el registro de cambios con ese evento. Si se combinan huellas digitales con un registro de cambios, conviene decidir de antemano qué eventos cuentan como un cambio de significado. Una marca que dice «solo trivial» tiene su propio riesgo cuando se usa en un cambio real; véase [un sello trivial sobre un cambio real lo oculta al nivel de confianza y a la comprobación permanente](../trust/trivial-stamps-hide-real-changes.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un solo registro de cambios que mantiene un equipo pequeño, de unas 300 líneas en el momento del recuento.

- Entradas sin cambio de contenido: buscamos en cada entrada cada frase que habíamos usado para una renovación sin cambio de contenido, leímos después las 70 coincidencias y las separamos en entradas que no cambiaron ningún texto de página y entradas que además editaron páginas. La búsqueda por sí sola clasificó mal 8 de las 70; las cifras de arriba son posteriores a la lectura. Las entradas redactadas de un modo que no buscamos quedan fuera, así que la proporción real puede ser mayor. El primer recuento (unas 55, 21 %) usó una sola frase.
- Evolución: la misma búsqueda, ejecutada en cada versión del registro de cambios a lo largo de su historial.
- Líneas por encima del primer encabezado: contadas con un script en cada versión, y fechadas a partir del historial de versiones de cada línea.
- Comprobaciones: una ejecución de nuestro checker y otra del validador oficial sobre copias con los tres cambios de la tabla.

- Historial del control de versiones: en cada uno de unos 20 bundles de proyecto, cada commit que tocó el bundle, clasificado por la línea de asunto y por los archivos que cambió. Una actualización automática de la herramienta es un commit cuyo asunto nombra una actualización de la herramienta; en los doce bundles pequeños comprobamos además que el archivo de versión fuera el único archivo que cambiaba. Una sola pasada, en un momento dado, unos ocho días después de que se creara la mayoría de los bundles.

Las proporciones dependen de cómo redacte cada equipo las entradas de su registro de cambios y de la frecuencia con que cambien sus archivos de configuración. Las proporciones del historial dependen de la frecuencia con que la herramienta publicaba versiones y de cuánto cambiaba el bundle por otros motivos. No hemos medido cuánto tiempo le cuesta el ruido a quien lee.
