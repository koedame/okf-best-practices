---
type: Practice
title: Escribir las descripciones para que el índice sirva como tabla de consulta
description: Poner en cada descripción las palabras que un lector buscaría, de modo que leer un índice responda a «¿hay una página sobre esto?» sin abrir ninguna página. En nuestra biblioteca de unas 1000 fichas de referencia, cada descripción indica para qué se usa la ficha.
tags: [index, description]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "526c818cae91c4b3791fca9fd9088a719ee9dfd491bd8f6e92a4346ca887647f"
---

# Escribir las descripciones para que el índice sirva como tabla de consulta

Un índice solo es una tabla de consulta si sus líneas contienen las palabras que la gente busca. Escribimos cada `description` de modo que quien recorre el índice pueda saber, solo con esa línea, si la página responde a su pregunta. Es una regla que fijamos, no una que medimos.

## La situación

La mayor sección de nuestro bundle es una biblioteca de unas 1000 fichas de referencia, cada una con una idea reutilizable. Su índice tiene unas 1000 líneas, una por ficha. Nadie lee 1000 líneas para encontrar una ficha solo por el título, porque el título nombra la idea y el lector llega con un problema.

## Qué hicimos

La descripción de cada ficha dice qué es la idea y dónde se aplica, con las palabras de las situaciones en las que resulta útil. La línea del índice repite la descripción, como recomienda la [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) para los elementos de índice (OKF v0.3 §8).

Una descripción que nombra la idea:

```markdown
* [Retry with jitter](retry-with-jitter.md) - A pattern for retries.
* [Circuit breaker](circuit-breaker.md) - A resilience pattern.
```

Una descripción que responde a una consulta:

```markdown
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay; use for HTTP clients, queue consumers and scheduled jobs that fail together.
* [Circuit breaker](circuit-breaker.md) - Stop calling a failing dependency for a cool-down period; use when timeouts pile up and exhaust worker threads.
```

Quien busca «scheduled jobs» o «worker threads» encuentra ahora una línea leyendo el archivo de índice o buscando en él, sin abrir ninguna ficha.

Nuestras reglas de redacción dicen:

- Una o dos frases. La primera dice qué afirma o qué contiene la página. La segunda, si hace falta, indica dónde se aplica.
- La línea del índice usa el mismo texto que la `description` del frontmatter. Una frase, dos lugares, sin divergencias.

La especificación describe `description` como una sola frase (OKF v0.3 §4.1). Nosotros permitimos una segunda cuando una frase no basta para decir a la vez qué es la página y dónde se aplica. Quien prefiera ceñirse a una sola frase puede usar un punto y coma, que cumple la misma función, como en los ejemplos anteriores.

## Dónde ayuda esto y dónde no

Esto trata de ver qué existe. No hace que un agente responda mejor. En nuestra prueba, las preguntas cuya respuesta se podía hallar buscando una palabra distintiva dieron los mismos resultados con la estructura de OKF y sin ella; véanse [dar a los documentos la forma de OKF no mejoró la precisión de las respuestas de un agente](../agents/structure-did-not-raise-accuracy.md) y [en las preguntas a las que la búsqueda ya llega, la estructura de OKF no ayudó](../compare/okf-and-search.md). El valor de un índice que se puede leer como tabla de consulta es que una persona o un agente puede ver el conjunto entero de una vez y fijarse en lo que hay, incluidas cosas que no sabía que debía buscar.

## Qué cuesta y cuándo no conviene hacerlo

Las descripciones se alargan, y el índice con ellas. Un índice de 1000 líneas es largo aunque cada línea sea útil; véanse [los índices crecen más de lo previsto](indexes-grow.md) y [mantener los índices fuera del contexto que se carga siempre](indexes-in-always-loaded-context.md). Escribir una descripción que anticipe las palabras del lector exige leer la página, que es el mismo costo que [escribir cada descripción después de leer la página](../frontmatter/write-descriptions-by-reading.md).

Si los lectores siempre llegan con un nombre único, como un código de error o el nombre de una función, la búsqueda simple encuentra la página y la descripción solo necesita confirmar la coincidencia.

## Cómo lo sabemos

Es `reasoned`. Fijamos la regla al pasar las fichas a OKF, porque un índice que se pudiera recorrer era una de las razones para adoptar el formato. No medimos con qué frecuencia los lectores encontraban una ficha desde el índice, ni comparamos estas descripciones con otras más cortas. Quien lo pruebe debería medir las consultas fallidas: preguntas en las que existía la página correcta y el lector no la encontró desde el índice.
