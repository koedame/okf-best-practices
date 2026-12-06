---
type: Practice
title: Escribir las descripciones para que el índice sirva como tabla de consulta
description: Poner en cada descripción las palabras que un lector buscaría, de modo que leer un índice responda a «¿hay una página sobre esto?» sin abrir ninguna página. En nuestra biblioteca de unas 1000 fichas de referencia, cada descripción indica para qué se usa la ficha.
tags: [index, description]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "cefe66ce28db523ac45368ebf1c042456c93998ae6dfc5141fc4a96f1ee943a9"
---

# Escribir las descripciones para que el índice sirva como tabla de consulta

Un índice solo sirve como tabla de consulta si sus líneas contienen las palabras que la gente busca. Escribimos cada `description` de modo que quien recorre el índice pueda saber, solo con esa línea, si la página responde a su pregunta. Es una regla que fijamos. Cuando la probamos con un LLM como lector, las descripciones no marcaron ninguna diferencia; se explica más abajo.

## La situación

La mayor sección de nuestro bundle es una biblioteca de unas 1000 fichas de referencia, cada una con una idea reutilizable. Su índice tiene unas 1000 líneas, una por ficha. El título nombra la idea, pero el lector a menudo llega con un problema. Quien no conoce el nombre de la idea no puede encontrarla solo por los títulos.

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

Quien busca «scheduled jobs» o «worker threads» ahora encuentra la línea al leer el archivo de índice o buscar en él, sin abrir ninguna ficha.

En nuestro índice de fichas, todas las líneas (unas 1000) repiten exactamente el título y la descripción de la ficha, y todas las descripciones indican dónde se aplica la ficha. Las descripciones son unas seis veces más largas que los títulos (mediana de 105 caracteres frente a 17).

Nuestras reglas de redacción dicen:

- Una o dos frases. La primera dice qué afirma o qué contiene la página. La segunda, si hace falta, indica dónde se aplica.
- La línea del índice usa el mismo texto que la `description` del frontmatter. Es una sola frase en dos lugares, y no deben divergir.

La especificación describe `description` como una sola frase (OKF v0.3 §4.1). Permitimos una segunda cuando una frase no basta para decir a la vez qué es la página y dónde se aplica. Quien prefiera ceñirse a una sola frase puede usar un punto y coma, que cumple la misma función, como en los ejemplos anteriores.

## Dónde ayuda y dónde no

Probamos la consulta con un agente LLM como lector. Tomamos una de cada diez líneas del índice de fichas (unas 100 líneas) y redactamos 15 preguntas; cada una describía un problema que resuelve una ficha, sin nombrar la idea. El agente recibía el índice y tenía que nombrar una ficha por pregunta. En una condición, el índice tenía títulos y descripciones; en la otra, solo títulos. Ejecutamos cada condición 3 veces.

| Índice que recibió el agente | Respuestas correctas |
|---|---|
| Títulos y descripciones | 45 de 45 |
| Solo títulos | 45 de 45 |

Aquí las descripciones no marcaron ninguna diferencia. El agente conocía los nombres de las ideas de este campo y pasaba del problema al nombre sin ayuda. Redactamos las preguntas conociendo las respuestas, lo que puede haberlas hecho más fáciles. La prueba llegó a su techo, así que no confirma ni descarta un beneficio para lectores que no conocen los nombres, ni para un índice de 1000 líneas.

Un índice así sirve para ver qué existe, no para que un agente responda mejor. En nuestra prueba, las preguntas cuya respuesta se podía hallar buscando una palabra distintiva dieron los mismos resultados con la estructura de OKF y sin ella; véanse [la estructura no mejoró la exactitud](../agents/structure-did-not-raise-accuracy.md) y [en las preguntas a las que la búsqueda ya llega, la estructura de OKF no ayudó](../compare/okf-and-search.md). Un índice que se lee como tabla de consulta permite a una persona o a un agente ver el conjunto entero de una vez y fijarse en lo que hay, incluidas cosas que no sabía que debía buscar.

## Qué cuesta y cuándo no conviene hacerlo

Las descripciones se alargan, y el índice con ellas. Un índice de 1000 líneas es largo aunque cada línea sea útil; véanse [los índices crecen más de lo previsto](indexes-grow.md) y [mantener los índices fuera del contexto que se carga siempre](indexes-in-always-loaded-context.md). Escribir una descripción que anticipe las palabras del lector exige leer la página, el mismo costo que tiene [escribir cada descripción después de leer la página](../frontmatter/write-descriptions-by-reading.md).

Si los lectores siempre llegan con un nombre único, como un código de error o el nombre de una función, la búsqueda simple encuentra la página y la descripción solo necesita confirmar la coincidencia. Lo mismo vale para los lectores, personas o agentes, que ya conocen los nombres que se usan en el campo, como muestra nuestra prueba.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. Fijamos la regla al pasar las fichas a OKF, porque un índice que se pudiera recorrer era una de las razones para adoptar el formato. Medimos dos partes. Primero, que las fichas siguen la regla: un script comparó cada línea del índice (alrededor de 1000) con el frontmatter de su ficha (todas coincidían) y buscó en cada descripción palabras que indicaran dónde se aplica (el 99 % las tenía; leímos el resto, y también las tenían). Segundo, la prueba de consulta descrita arriba: un solo modelo de LLM, unas 100 líneas del índice, 15 preguntas, 3 ejecuciones por condición, y todas las respuestas puntuadas por coincidencia exacta con el identificador de la ficha. No mostró ninguna diferencia, así que la afirmación central, que las descripciones ayudan a un lector que llega con un problema, sigue sin probarse en el caso que importa.

Una prueba capaz de mostrar una diferencia usaría lectores que no conocen los nombres del campo, el índice completo y preguntas redactadas por alguien que no ha visto las respuestas. Si alguien lo prueba, conviene que mida las consultas fallidas: preguntas en las que existía la página correcta y el lector no la encontró desde el índice.
