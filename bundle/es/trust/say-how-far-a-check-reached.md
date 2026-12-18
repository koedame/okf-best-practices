---
type: Concept
title: Decir hasta dónde llegó una comprobación, y no dar por superado un generador de entradas que nunca alcanzó un estado
description: La palabra «comprobado» dice poco hasta que nombra su alcance. Nuestra herramienta de trazabilidad mantiene separados cuatro tipos de garantía, pide con cada uno límites, número de ejecuciones u objetivos sin resolver, y marca como fallida una prueba con entradas generadas cuando nunca se entró en un estado que debía alcanzar.
tags: [trust, evidence, assurance]
x-okfbp-nav-title: "Hasta dónde llegó una comprobación"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/say-how-far-a-check-reached.md
x-okfbp-source-sha256: "bae3079443bdd466c54bbc3f21ef84877f51c8638ceaa719ccc40b7e4741b46d"
---

# Decir hasta dónde llegó una comprobación, y no dar por superado un generador de entradas que nunca alcanzó un estado

«Verificado» es una sola palabra para cosas muy distintas. Un diseño comprobado en todos sus estados no dice nada sobre el código. Una prueba que ejecutó un millón de entradas aleatorias puede no haber probado nunca el límite. Conviene escribir qué cubrió una comprobación y en qué medida, y tratar como fallida una comprobación que no llegó al caso al que debía llegar.

Así registra la garantía nuestra herramienta de trazabilidad. Lo decidimos a partir de cómo fallan las afirmaciones. Ninguno de nuestros bundles lo usa todavía. Medimos el fallo contra el que protege en una pequeña simulación, descrita en «Cómo lo sabemos».

## Qué hicimos

**Cuatro tipos de garantía separados, no una escalera.** La herramienta registra lo que se comprobó en cuatro columnas, y no las ordena por rango:

| Columna | Qué se comprobó |
|---|---|
| diseño | El diseño en sí. |
| conformidad | Que la implementación sigue el diseño. |
| implementación | La implementación en sí. |
| operación | Que la regla se sigue cumpliendo mientras el sistema funciona. |

Un diseño comprobado en todos sus estados no dice nada sobre la implementación. La evidencia de cuando se construyó algo no dice nada sobre cómo se comporta una vez en funcionamiento.

**La solidez siempre va con su alcance.** Una solidez declarada sin su alcance no es una afirmación:

| Solidez | El registro debe indicar |
|---|---|
| exhaustiva | Los límites que se cubrieron. |
| aleatoria | El número de ejecuciones y, en un fuzzer, el tiempo dedicado y los cierres inesperados encontrados. |
| demostración | El número de objetivos sin resolver y el número de supuestos. |
| observada | El periodo, la tasa alcanzada, el recuento y cuándo se leyó. |

**Una prueba con entradas generadas dice qué estados alcanzó.** Una prueba basada en propiedades, o cualquier prueba que genere sus propias entradas, se puede escribir para que informe de cuántas veces se entró en cada estado de interés:

```yaml
# assurance record (an example)
kind: property-test
result: pass
reach:
  empty: 11
  at-limit: 0
  over-limit: 52
```

Si algún recuento es 0, la herramienta trata la evidencia como fallida, aunque el resultado diga `pass`, e imprime «state at-limit was never entered». Un registro de fuzzing es fallido cuando su recuento de cierres inesperados no es 0, diga lo que diga el resultado.

**Un registro queda desactualizado cuando cambia su material.** El registro lleva las huellas digitales de los archivos a partir de los que se hizo. En el fuzzing, el material incluye el código al que el fuzzer pasa las entradas, y no solo el objetivo de fuzzing. Si el objetivo no cambió pero sí el código que hay detrás, lo que se comprobó ha cambiado.

La regla de fallo ocupa unas pocas líneas:

```text
for state, count in record.reach.items():
    if count == 0:
        evidence = "failing"
        reason = f"state {state} was never entered"
if record.kind == "fuzz" and record.crashes != 0:
    evidence = "failing"
```

## Qué cuesta y cuándo no conviene hacerlo

- **Quien cuenta es la prueba, no la herramienta.** La herramienta lee del registro los números de `reach`. Escribirlos le corresponde al ejecutor de pruebas que use cada equipo. Nuestra herramienta no los lee de todos los ejecutores; la salida de al menos una biblioteca de pruebas basadas en propiedades todavía no es compatible.
- **Un recuento de estados no demuestra la cobertura.** Solo muestra que se detecta un generador de entradas que se aparta de los límites. Los estados que se listan son los estados en los que se pensó.
- **El nombre de la solidez no mide su valor.** No tenemos cifras sobre qué método encuentra más defectos, ni sobre cuántas horas de fuzzing bastan.

## Cómo lo sabemos

Nivel de evidencia: `measured`, para la afirmación del título. Simulamos una cola con un límite de 1000 y le introdujimos un defecto: rechazaba por error una cola de exactamente 1000 elementos. Una prueba le pasaba tamaños aleatorios de 0 a 10 000 y se daba por superada si nada fallaba. Ejecutamos cada uno de tres generadores de entradas 200 veces.

| Generador de entradas | Ejecuciones superadas con el defecto presente | Ejecuciones que alcanzaron el límite |
|---|---|---|
| Aleatorio uniforme, 100 entradas | 196 de 200 (98 %) | 4, y las 4 encontraron el defecto |
| Aleatorio uniforme, 1000 entradas | 173 de 200 (86,5 %) | 27, y las 27 encontraron el defecto |
| Una biblioteca de pruebas basadas en propiedades de uso extendido, 100 ejemplos | 198 de 200 (99 %) | 2, y las 2 encontraron el defecto |

En las 567 ejecuciones superadas, se entró 0 veces en el estado at-limit, así que la regla de esta página habría marcado como fallida cada una de ellas. La biblioteca llevó las entradas hacia los extremos del intervalo, 0 y 10 000, y no hacia un límite situado dentro de él. La regla tiene un costo: sin el defecto, la misma proporción de ejecuciones nunca llega al límite, y la regla también las marca como fallidas. Lo que informa es que la comprobación se quedó corta, no que el código esté mal. También dimos a nuestra herramienta un registro con `at-limit: 0` y otro con `at-limit: 3`. Marcó el primero como fallido con «state at-limit was never entered» y el segundo como al día.

Las cuatro columnas y los grados de solidez salen de preguntar, para cada tipo de evidencia, qué afirmación no puede sostener. No hemos usado la regla en nuestros bundles, y no ha señalado ninguna comprobación real nuestra. Probamos un tipo de defecto y tres generadores. No hemos medido cuántos defectos encontró cada método, ni qué tiempo de fuzzing o qué número de ejecuciones es un buen valor predeterminado. Las cifras de otros equipos pueden ser distintas.
