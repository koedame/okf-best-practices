---
type: Practice
title: "Un checker se ejecuta mucho más a menudo de lo que parece, así que conviene hacerlo rápido"
description: "Nuestro checker de bundles se ejecutó unas 660 veces en unas 1100 sesiones de trabajo de agentes, y también al final de cada turno de agente que cambiaba un archivo. El perfilado mostró que dominaban el análisis de YAML y el trabajo repetido, y tres rondas llevaron una comprobación de 4,0–4,9 segundos a 0,11 segundos."
tags: [checks, performance, tools]
x-okfbp-nav-title: "Un checker rápido"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/make-the-checker-fast.md
x-okfbp-source-sha256: "9fdce6255e3dea6594886ee9d57ebc7c7712e9b7ad24051e29c3d59fbc2151b4"
---

# Un checker se ejecuta mucho más a menudo de lo que parece, así que conviene hacerlo rápido

Antes de decidir que el checker es lo bastante rápido, conviene contar con qué frecuencia se ejecuta de verdad. El nuestro se ejecuta en el conjunto de pruebas, antes de cada integración y al final de cada turno de agente que cambia un archivo. Unos segundos por ejecución acabaron sumando mucho. El perfilado, no las suposiciones, mostró dónde se iba el tiempo: en analizar YAML y en hacer dos veces el mismo trabajo.

## Qué ocurrió

Contamos las llamadas a herramientas en los registros de trabajo de nuestros agentes: unas 1100 sesiones de trabajo y unos 54 000 comandos de shell. El checker de bundles se llamó directamente unas 660 veces, la cuarta herramienta más llamada. Además, nuestra herramienta de trazabilidad ejecuta el checker al final de cada turno de agente que cambió un archivo, y el conjunto de pruebas lo ejecuta otra vez.

Al principio, una comprobación de todos nuestros bundles, unas 1700 páginas, tardaba entre 4,0 y 4,9 segundos.

## Qué hicimos

### Ronda 1: analizar YAML con la biblioteca en C y leer cada página una sola vez

Con un perfilador, una comprobación tardaba unos 8,5 segundos, y unos 7 de ellos se iban en analizar YAML con el cargador en Python puro. Además, distintas reglas leían algunas páginas más de una vez.

Pasamos al cargador en C de la biblioteca de YAML e hicimos que el checker lea cada página una sola vez y comparta el resultado entre las reglas. Una comprobación pasó a tardar entre 1,4 y 1,9 segundos. Con todas las páginas, ambas versiones dieron los mismos resultados.

```python
# before
data = yaml.load(text, Loader=yaml.SafeLoader)
# after: same safe subset, C implementation
data = yaml.load(text, Loader=yaml.CSafeLoader)
```

### Ronda 2: guardar en caché las páginas analizadas y recorrer el árbol una sola vez

Una comprobación al final de un turno de agente tardaba ahora entre 1,5 y 1,7 segundos. El perfil se dividía en dos partes: el lint propio de la herramienta de trazabilidad, que el checker ejecuta como subproceso, y el trabajo propio del checker de leer el frontmatter y recorrer el árbol de directorios, unos 1,0 segundos.

Guardamos en caché el resultado del análisis de cada página, con la huella digital del archivo como clave, e hicimos que una comprobación recorra el árbol de directorios una sola vez. El tiempo de CPU del propio checker bajó de unos 1,0 a unos 0,3 segundos, con la misma salida y los mismos códigos de salida.

El lint como subproceso seguía tardando unos 1,4 segundos. Añadimos una vía para que el programa que llama al checker le pase el resultado del lint si ya lo había ejecutado. Con eso, una comprobación pasó a tardar unos 0,3 segundos de CPU en lugar de unos 2,0. Pero el programa para el que lo construimos acabó ejecutando el lint junto al checker en lugar de pasarle el resultado, así que el atajo no se usó. Hoy el lint es la parte más lenta de la comprobación.

La herramienta de trazabilidad recibió un cambio parecido: guarda en caché los resultados del análisis de YAML, con un hash del propio texto como clave. Con unos 250 documentos sin cambios, su comprobación de fin de turno pasó de 195 a 128 milisegundos de CPU. Como la clave es el texto, un documento editado nunca puede recuperar un resultado antiguo; una caché borrada o corrupta solo significa volver a leer.

### Ronda 3: reescribir en Rust

Después reescribimos el checker en Rust y eliminamos la caché. En la comparación que ejecutamos entonces, una comprobación tardó 0,11 segundos, frente a 0,21 segundos de la versión en Python con caché. Comparamos ambas versiones con unos 30 tipos de entradas rotas a propósito; solo difirieron en la redacción de tres mensajes.

![Arreglar el análisis de YAML redujo una comprobación en unos dos tercios, y una reescritura la llevó a una décima de segundo aproximadamente.](make-the-checker-fast.svg)

## Qué cuesta y cuándo no conviene hacerlo

- **La ronda 1 fue casi gratis**: un cargador distinto y un refactor para leer las páginas una sola vez. Conviene empezar por ahí.
- **Las cachés tienen que ser correctas.** Deben tener como clave el contenido o una huella digital del archivo, nunca la ruta y la hora. Al actualizar la biblioteca de YAML, hay que vaciar la caché. Los valores que el formato de la caché no puede guardar con exactitud no deben guardarse en ella.
- **Una reescritura es una segunda implementación que hay que verificar.** Ejecutamos la versión antigua y la nueva en paralelo sobre entradas rotas antes de hacer el cambio.

Si el checker se ejecuta solo en CI sobre unos cientos de páginas, unos segundos son aceptables. Conviene contar primero las llamadas. Si se ejecuta en un hook de editor, en un hook de commit o al final de cada turno de agente, está en el camino crítico de alguien, y los segundos cuentan. Véase también [Recalcular, no leer](../scale/recomputation-not-reading.md).

## Cómo lo sabemos

Todas las cifras proceden de mediciones, sobre bundles de un equipo con unas 1700 páginas, en nuestras propias máquinas. Los tiempos se tomaron varias veces por cambio y se muestran como rangos. La máquina estaba sometida a cargas variables, así que las diferencias pequeñas deben tomarse con cautela. Los recuentos de llamadas proceden de un solo recuento sobre los registros de trabajo de nuestros agentes. Con otro tamaño de bundle, otra forma de página u otro hardware, las cifras serán distintas; conviene perfilar antes de optimizar.
