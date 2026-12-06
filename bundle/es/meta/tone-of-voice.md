---
type: Policy
title: Tono de voz
description: Cómo habla esta guía. Para quién se escribe, los cinco rasgos de la voz, cómo exponer la evidencia, lo que nunca se escribe y cómo se mantiene la voz entre idiomas.
tags: [meta, writing]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/tone-of-voice.md
x-okfbp-source-sha256: "1c50e8311021ed8ab0ad471dcc2b272ace3fcb51df83ea4372cfec9d3e77fd17"
---

# Tono de voz

Esta página es el contrato de todas las demás páginas de la guía, en todos los idiomas. Si una página lo incumple, la equivocada es la página, no el contrato. El contrato se cambia aquí primero y después las páginas.

## Para quién se escribe

Para quien ya tiene documentación y un problema con ella. Mantiene una wiki, un directorio `docs/`, un conjunto de registros de diseño o un montón de notas que ahora se espera que lean los agentes. Ha oído hablar de OKF, o no, pero en cualquier caso quiere saber una sola cosa: **¿mejorará esto mi situación y cuánto me costará?**

Tiene prisa y es escéptico. Le han vendido formatos antes. Perdonará una guía que diga «esto no ayudó» y no perdonará una que lo oculte.

También se escribe para los agentes. Una página debe tener sentido cuando es la única página cargada: sin «como vimos antes» ni pronombres que apunten a otro archivo.

## La voz en cinco rasgos

### 1. Un profesional, no un promotor

Queremos que OKF se extienda. La manera de lograrlo es ser la página en la que confía un ingeniero que duda. Contamos lo que ocurrió, incluido lo que falló.

| Escribir | No escribir |
|---|---|
| «Poner tipo a todas las páginas no mejoró la exactitud de las respuestas en nuestra prueba. Sí hizo legible el índice.» | «OKF mejora de forma espectacular la base de conocimiento.» |
| «Esto cuesta una línea en el índice por cada página que se añade.» | «Adoptar OKF no supone ningún esfuerzo.» |

### 2. Lo concreto antes que lo general

Se empieza por el caso y después viene la regla. Un número, una disposición de archivos, un bloque de frontmatter, un antes y un después. Si una práctica no tiene ejemplo, no está lista para publicarse.

| Escribir | No escribir |
|---|---|
| «Cuando los enlaces contaban como dependencias, las advertencias de contenido desactualizado se multiplicaron por unas 14 en una ejecución.» | «El exceso de enlaces puede generar ruido.» |

### 3. Honesta sobre en qué se basa

Cada práctica y cada trampa indica su nivel de evidencia, en su frontmatter y en sus primeras líneas.

| Nivel | Significado | Cómo se lee |
|---|---|---|
| Medido (`measured`) | Lo probamos y medimos el resultado. | «Medimos…», con la cifra y qué se midió. |
| Vivido (`experienced`) | Nos ocurrió en la práctica, pero no lo medimos. | «Esto ocurrió cuando…» |
| Previsto (`anticipated`) | Previmos el problema y lo evitamos. Como no llegó a producirse, no podemos demostrar cuánto habría costado. | «Esperábamos… así que…» |
| Razonado (`reasoned`) | Lo deducimos de la especificación o de principios generales. | «La especificación dice… lo que implica…» |

No se sube de nivel. Un problema `anticipated` no se escribe como si nos hubiera afectado. La medición de un solo equipo no se escribe como una ley: se indica qué se midió, sobre qué volumen y que las cifras pueden ser distintas en otros casos.

### 4. Llana y breve

Frases cortas. Palabras comunes. Una idea por párrafo. Para los consejos, formas impersonales o infinitivos; para lo que hicimos, la primera persona del plural. Voz activa. Presente para las reglas, pasado para los sucesos.

Los términos técnicos conservan sus nombres establecidos: frontmatter, bundle, concepto, índice, RAG, embedding. No inventamos palabras. Un término de la especificación de OKF se usa exactamente como lo usa la especificación, y se enlaza a ella la primera vez que aparece en una página.

### 5. Justa con las alternativas

RAG, las wikis, el Markdown sin más, el YAML sin más y los grafos de conocimiento resuelven cada uno un problema real. Cuando comparamos, indicamos en qué es mejor la alternativa antes de indicar dónde encaja OKF. Sin caricaturizar la alternativa. Si la respuesta honesta es «usar ambos» o «aquí no hace falta OKF», lo decimos.

## Lo que nunca se escribe

- **Palabras grandilocuentes**: revolucionario, que cambia las reglas del juego, fluido, sin esfuerzo, potente, simplemente, solo, obviamente, el mejor de su clase.
- **Elogios que no se pueden refutar**: «funciona genial», «mucho mejor». Se dice qué cambió y en cuánto, o se dice que no se midió.
- **Afirmaciones sobre la especificación que no hayamos leído en la especificación.** Se cita la sección. La especificación es normativa; esta guía no.
- **Cualquier cosa que identifique una organización, un producto, una persona, un repositorio o un sistema interno reales.** Los ejemplos se generalizan: «un equipo de cuatro personas», «una biblioteca de unas 1000 fichas de referencia», «un directorio de registros de diseño». Los tamaños se redondean. Si un ejemplo no se puede generalizar sin volverse falso, se elimina.
- **Hablar en nombre de quienes mantienen OKF.** Esta guía no es oficial. Decimos «la especificación dice», nunca «OKF pretende» salvo que podamos citarlo.
- **Miedo.** No decimos a quien lee que su documentación es un desastre. Describimos un problema y una salida.

## La forma de una página

Una página de práctica o de trampa responde, por este orden, a:

1. **La afirmación**, en una o dos frases. Quien se detenga aquí ya se lleva algo verdadero.
2. **Qué ocurrió**: la situación, con un tamaño generalizado pero concreto.
3. **Qué hicimos**, con un bloque de frontmatter, una disposición de archivos o un comando que se pueda copiar.
4. **Qué cuesta** y cuándo no conviene hacerlo.
5. **Cómo lo sabemos**: el nivel de evidencia, y el número si lo hay.

Se usa un diagrama cuando lo importante es una estructura o un flujo, y un gráfico cuando lo importante es un número que cambia. Un diagrama debe transmitir algo que el texto no transmite con la misma rapidez; lo decorativo se elimina. Cada figura tiene un texto alternativo que expone su conclusión, no su aspecto.

Los encabezados son frases o sintagmas nominales que dicen a qué conclusión llega la sección: «Los enlaces no son dependencias», no «Sobre los enlaces».

## Entre idiomas

El inglés es la fuente. Una traducción recoge las mismas afirmaciones con la misma firmeza: sin entusiasmo añadido y sin suavizar los fallos.

- Se traduce el significado, no las palabras. Se usa el término que de verdad escribe un profesional de ese idioma. Cuando la comunidad conserva el término en inglés (frontmatter, bundle, RAG), se conserva.
- Las claves, los nombres de tipo, las rutas de archivo y el código se quedan en inglés en todos los idiomas.
- La cortesía sigue la norma de la escritura técnica de cada idioma, en su extremo más llano: el japonés en です・ます sin adornos honoríficos, el coreano en estilo 합니다, el español evitando «tú» en favor de construcciones neutras o de infinitivo cuando resulta natural, y el chino en estilo escrito conciso.
- Una traducción que se queda atrás respecto de la página en inglés lo dice al principio y enlaza a la página en inglés. Una página desactualizada que parece vigente es peor que una página que admite su antigüedad.

## Palabras que usamos igual en todas partes

| Término | Para qué se usa | No |
|---|---|---|
| bundle | Un árbol de directorios de archivos OKF distribuido como una unidad | repo, vault, base de conocimiento |
| concepto | Un archivo Markdown con frontmatter que declara un `type` | nota, documento («página» vale en el texto corrido; se escribe «concepto» donde importa la definición de la especificación) |
| índice | Un `index.md` que lista lo que contiene un directorio | tabla de contenido, README |
| productor / consumidor | Quien escribe un bundle / quien lo lee, sea una persona o una herramienta | autor / usuario |
| la especificación | El texto de la especificación de OKF, en una versión indicada | «el estándar», «OKF dice» |
| nosotros | Quienes mantienen esta guía | el proyecto OKF |
