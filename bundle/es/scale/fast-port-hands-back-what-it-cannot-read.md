---
type: Practice
title: "Una reimplementación rápida debe devolver cualquier entrada de la que no esté segura"
description: "Nuestro port a Rust de dos comandos procesa solo las entradas que puede leer igual que el original en Python y devuelve el resto sin imprimir nada. En nuestro propio bundle de unos 660 documentos, un comando tardó 0,07 segundos en lugar de entre 0,16 y 0,45, y 2 de nuestros 20 bundles tenían entradas que volvieron a Python."
tags: [scale, performance, tools]
x-okfbp-nav-title: "Un port rápido devuelve lo que no lee"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/fast-port-hands-back-what-it-cannot-read.md
x-okfbp-source-sha256: "f71bbe9365635bf8c099ae0710ea5654082ef93a4fcf1fe285409057ccbd8660"
---

# Una reimplementación rápida debe devolver cualquier entrada de la que no esté segura

Al reescribir un comando lento en un lenguaje más rápido, la versión nueva se encontrará con entradas que la antigua trataba por casualidad: YAML extraño, claves duplicadas, un valor que dos versiones de YAML leen como tipos distintos. Conviene que la versión nueva procese solo las entradas que puede leer igual y devuelva todo lo demás a la versión antigua, sin salida.

## Qué ocurrió

Añadimos una implementación en Rust de dos comandos de nuestro checker: uno que exporta un índice del bundle y otro que lista los documentos que afecta un cambio. La versión lenta es de Python. El punto de entrada sigue en Python y el programa en Rust queda detrás.

El código antiguo aceptaba algunas entradas por motivos que nadie había dejado escritos. Entre nuestros 20 bundles, 2 contenían entradas así: un archivo de configuración con una clave repetida y un `description` que YAML 1.1 lee con un tipo distinto del que le dan las versiones posteriores. Un port que adivine en estos casos daría una respuesta distinta de la del original.

## Qué hicimos

El punto de entrada llama primero al programa en Rust. Python toma el relevo, y da su propia salida, en cualquiera de estos casos:

- falta el ejecutable de Rust, o es de otra versión;
- el ejecutable falla;
- un interruptor del entorno lo desactiva, que usamos para saber de qué lado viene una diferencia;
- termina con un código dedicado (75) que significa «no puedo leer esta entrada igual».

El punto de entrada imprime la salida de Rust solo cuando el código de salida es 0.

```python
result = run_rust(args)              # None if the binary is missing or the version differs
if result and result.code == 0:
    print(result.stdout)             # printed only on success
else:
    run_python(args)                 # same output, slower
```

Antes de cambiar, comparamos byte a byte la salida antigua y la nueva para cada ID de documento del bundle que probamos.

## Qué valió la pena

Medimos el tiempo de la exportación del índice en nuestro propio bundle, de unos 660 documentos. Python tardó 0,45, 0,18 y 0,16 segundos en tres ejecuciones. Leímos la primera como una caché fría. El programa en Rust tardó 0,067, 0,066 y 0,066 segundos. Ambos imprimieron 91 bytes; en este nuevo recuento no los comparamos byte a byte. Nuestro registro anterior indica que el otro comando bajó de 0,34 a 0,09 segundos.

También movimos a Rust, de la misma manera, una parte de las comprobaciones de lint. El registro de cambios no anota ninguna aceleración ahí: el tiempo de CPU pasó de 2,52 a 2,66 segundos. Un port rápido solo ayuda donde se iba el tiempo.

## Qué cuesta y cuándo no conviene hacerlo

- **Se mantienen dos implementaciones.** La antigua no se puede borrar mientras alguna entrada pueda volver a ella.
- **«No puedo leer» debe ser conservador.** El port tiene que decirlo siempre que no esté seguro. Un port que está seguro y se equivoca es peor que uno lento.
- **La ganancia depende del bundle.** Medimos un comando en un bundle. Para una herramienta que se ejecuta pocas veces, la implementación adicional no compensa 0,1 segundos.

Para el trabajo previo a una reescritura, véase [Un checker se ejecuta mucho más a menudo de lo que parece, así que conviene hacerlo rápido](../checks/make-the-checker-fast.md).

## Cómo lo sabemos

Los tiempos son nuestros, tomados tres veces en un bundle y una máquina, así que conviene tomarlos como aproximados. El dato de 2 bundles de 20 procede de nuestro registro de decisión del port. Los tiempos anteriores del segundo comando no se repitieron. Sus entradas serán distintas, y también la proporción que vuelva.
