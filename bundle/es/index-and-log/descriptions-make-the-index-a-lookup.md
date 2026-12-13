---
type: Practice
title: Escribir las descripciones para que el índice sirva como tabla de consulta
description: Poner en cada descripción las palabras que un lector buscaría, de modo que quien no conoce el nombre de una página pueda elegirla desde el índice sin abrir ninguna página. En nuestra biblioteca de unas 1000 fichas de referencia, cada descripción indica para qué se usa la ficha.
tags: [index, description]
x-okfbp-nav-title: "Descripciones y índice de consulta"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "11219e746f6a27a20382ad4448dbe3b3eadf18ef3f81ec051dc3af4dc404c64a"
---

# Escribir las descripciones para que el índice sirva como tabla de consulta

Un índice solo sirve como tabla de consulta si sus líneas contienen las palabras que la gente busca. Escribimos cada `description` de modo que quien recorre el índice pueda saber, solo con esa línea, si la página responde a su pregunta. Es una regla que fijamos, y la medimos con un LLM como lector. Cuando los títulos eran nombres que el lector no conocía, las descripciones subieron sus aciertos del 65 % al 89 %. Cuando el lector ya conocía los nombres, no marcaron ninguna diferencia.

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

Así que hicimos una segunda prueba con un índice cuyos nombres un lector no puede conocer: el índice raíz de 17 bundles de proyecto, cuyos títulos son nombres en clave de proyectos. Las descripciones eran las que se escribieron después de leer cada bundle. Otro redactor, que no vio ni el índice ni las descripciones, leyó dos documentos de cada bundle y redactó una pregunta para cada uno. Las preguntas de 4 bundles que quedaron fuera del índice no tenían respuesta correcta. El agente nombraba un bundle por pregunta, o decía que no había ninguno, tres veces por condición.

| Índice que recibió el agente | Bundle correcto (72 respuestas) | Otro bundle | Dijo «ninguno» cuando el bundle había quedado fuera (24 respuestas) |
|---|---|---|---|
| Títulos y descripciones | 64 (89 %) | 8 (11 %) | 7 |
| Solo títulos | 47 (65 %) | 25 (35 %) | 0 |

Aquí las descripciones sí marcaron la diferencia (p = 0,001, prueba exacta de Fisher). Pregunta por pregunta, ayudaron en 7 preguntas y no perjudicaron en ninguna. Ayudaron menos a decir que no existe ninguna página: incluso con descripciones, la mayoría de las preguntas sobre un bundle ausente acabaron en un bundle de un tema cercano.

Un índice así sirve para ver qué existe, no para que un agente responda mejor. En nuestra prueba, las preguntas cuya respuesta se podía hallar buscando una palabra distintiva dieron los mismos resultados con la estructura de OKF y sin ella; véanse [la estructura no mejoró la exactitud](../agents/structure-did-not-raise-accuracy.md) y [OKF y la búsqueda](../compare/okf-and-search.md). Un índice que se lee como tabla de consulta permite a una persona o a un agente ver el conjunto entero de una vez y fijarse en lo que hay, incluidas cosas que no sabía que debía buscar.

## Qué cuesta y cuándo no conviene hacerlo

Las descripciones se alargan, y el índice con ellas. Un índice de 1000 líneas es largo aunque cada línea sea útil; véanse [los índices crecen más de lo previsto](indexes-grow.md) y [mantener los índices fuera del contexto que se carga siempre](indexes-in-always-loaded-context.md). Escribir una descripción que anticipe las palabras del lector exige leer la página, el mismo costo que tiene [escribir cada descripción después de leer la página](../frontmatter/write-descriptions-by-reading.md).

Si los lectores siempre llegan con un nombre único, como un código de error o el nombre de una función, la búsqueda simple encuentra la página y la descripción solo necesita confirmar la coincidencia. Lo mismo vale para los lectores, personas o agentes, que ya conocen los nombres que se usan en el campo, como muestra nuestra prueba.

## Cómo lo sabemos

Nivel de evidencia: `measured`, para lectores que no conocen los nombres de un índice. Fijamos la regla al pasar las fichas a OKF, porque un índice que se pudiera recorrer era una de las razones para adoptar el formato.

Medimos tres partes. Primero, que las fichas siguen la regla: un script comparó cada línea del índice (alrededor de 1000) con el frontmatter de su ficha (todas coincidían) y buscó en cada descripción palabras que indicaran dónde se aplica (el 99 % las tenía; leímos el resto, y también las tenían). Segundo, la prueba de consulta de fichas descrita arriba: un solo modelo LLM, unas 100 líneas del índice, 15 preguntas y 3 ejecuciones por condición. No mostró ninguna diferencia, porque el lector conocía los nombres.

Tercero, la prueba de consulta de bundles, que es donde se probó la afirmación central. Usó un solo modelo LLM, un índice de 17 líneas, 32 preguntas y 3 ejecuciones por condición. Las preguntas las escribió un redactor que no había visto el índice, y un script comprobó que no contuvieran nombres de proyecto. En las dos pruebas, todas las respuestas se puntuaron por coincidencia exacta. Antes de las ejecuciones dejamos escrito qué contaría en contra de la afirmación: una mejora de menos de 10 puntos porcentuales, o una p de 0,05 o más. La mejora fue de 24 puntos, con p = 0,001.

No probamos el índice de 1000 fichas con lectores que no conocen el campo, ni con lectores humanos. Las cifras de otros equipos pueden ser distintas. Si se prueba con el propio índice, conviene medir las consultas fallidas: preguntas en las que existía la página correcta y el lector no la encontró desde el índice.
