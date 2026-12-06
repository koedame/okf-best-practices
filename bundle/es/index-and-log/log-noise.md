---
type: Pitfall
title: Una quinta parte de nuestro registro de cambios decía que no había cambiado nada
description: Aproximadamente una de cada cinco líneas de nuestro registro de cambios de estructura anotaba solo que se había renovado la huella digital de una página sin que cambiara el contenido, y las mismas pocas páginas aparecían una y otra vez. Aparte, 17 líneas estaban por encima del primer encabezado de fecha, donde la comprobación de formato no miraba.
tags: [log, fingerprints, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/log-noise.md
x-okfbp-source-sha256: "e832136097cb055242b4f912e20ea8f9f65a424d8da22c3afdfc1a9b925f371d"
---

# Una quinta parte de nuestro registro de cambios decía que no había cambiado nada

Un registro de cambios sirve cuando cada línea dice que algo cambió. En el nuestro, aproximadamente una de cada cinco líneas decía que una página se había vuelto a comprobar sin que cambiara lo que dice. Los cambios reales seguían ahí, pero quien lee tenía que saltarse el ruido para encontrarlos.

## Qué ocurrió

Nuestras páginas de diseño llevan una huella digital de los archivos de configuración que describen. Cuando un archivo de configuración cambia, la huella digital deja de coincidir y las pruebas fallan hasta que alguien vuelve a leer la página y renueva la huella digital. Esa es la idea del diseño: una página no puede quedar desfasada en silencio respecto a lo que describe.

La huella digital cubría el archivo en bruto, así que cualquier cambio hacía fallar las pruebas, incluido un cambio en un comentario o una línea añadida que no afectaba a lo que dice la página. Cuando tomamos esa decisión, lo esperábamos y juzgamos que volver a leer una página era un costo pequeño. Al decidir no tuvimos en cuenta el registro de cambios: según nuestras reglas, cada renovación era un cambio de estructura, así que cada una recibía una línea en el registro de cambios.

Al contar, unas 55 de las aproximadamente 270 líneas del registro de cambios (21 %) decían solo que se había renovado una huella digital o que se había hecho coincidir un hash de origen, sin ningún cambio de contenido. Las mismas pocas páginas aparecían en esas líneas una y otra vez.

![Aproximadamente una de cada cinco líneas del registro de cambios no anotaba ningún cambio de contenido.](log-noise.svg)

Las líneas con ruido tenían este aspecto:

```markdown
* **Update** Refreshed the fingerprint of the session page; content unchanged.
* **Update** Refreshed the fingerprint of the session page after a comment-only change to its config file.
```

## Un segundo problema en el mismo archivo

Al leer el registro de cambios con atención, encontramos 17 líneas por encima del primer encabezado de fecha. Algunas describían cambios de fechas posteriores a la del primer encabezado que tenían debajo. La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) exige encabezados de fecha (OKF v0.3 §9), y una entrada fuera de todo encabezado no tiene una fecha en la que un lector pueda confiar.

Nuestra comprobación de formato dio el archivo por bueno. Comprueba que los encabezados sean fechas y que vayan con la más reciente primero. No mira las líneas anteriores al primer encabezado.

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
design/log.md: 17 lines above the first date heading. Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)
```

## Cuándo vigilar este problema

Cualquier regla que obligue a escribir una línea de registro de cambios por un evento mecánico llenará el registro de cambios con ese evento. Si se combinan huellas digitales con un registro de cambios, conviene decidir de antemano qué eventos cuentan como un cambio de significado. Una marca que dice «solo trivial» tiene su propio riesgo cuando se usa en un cambio real; véase [un sello trivial sobre un cambio real lo oculta a todo lo que depende de él](../trust/trivial-stamps-hide-real-changes.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Contamos las líneas una sola vez, buscando en el registro de cambios la redacción usada para las renovaciones sin cambio de contenido, y leímos a ojo el principio del archivo para encontrar las líneas anteriores al primer encabezado. Es un solo registro de cambios, de un solo equipo, contado una vez. El recuento depende de cómo redactamos esas entradas, así que puede que se hayan pasado por alto o contado mal algunas.
