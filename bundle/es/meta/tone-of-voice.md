---
type: Policy
title: Tono de voz
description: Cómo habla esta guía. Para quién se escribe, los cinco rasgos de su voz, cómo se presenta la evidencia, qué no se escribe nunca y cómo se conserva la voz al traducir.
tags: [meta, writing]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/tone-of-voice.md
x-okfbp-source-sha256: "16eefdae31a25f9da15a49d98c6db717b27db2c09031b04e471b5227b2563156"
---

# Tono de voz

Esta página fija las reglas que siguen todas las demás páginas de la guía, en todos los idiomas. Si una página se aparta de ellas, lo que hay que corregir es la página, no las reglas. Para cambiar una regla, se cambia primero aquí y después en las páginas.

## Para quién se escribe

Para quien ya tiene documentación y un problema con ella. Mantiene una wiki, un directorio `docs/`, un conjunto de registros de diseño o un montón de notas que ahora se espera que lean los agentes. Puede que conozca OKF y puede que no; en cualquier caso, quiere saber una sola cosa: **¿mejorará esto mi situación y cuánto me costará?**

Tiene prisa y desconfía, porque ya le han vendido otros formatos. A una guía que reconoce «esto no ayudó» se lo perdona; a una que lo oculta, no.

También se escribe para los agentes. Cada página tiene que entenderse aunque sea la única que se ha cargado, así que no se escribe «como vimos antes» ni se usan pronombres que remitan a otro archivo.

## La voz en cinco rasgos

### 1. Un profesional, no un promotor

Queremos que OKF se extienda, y para eso esta guía tiene que ser la página en la que confía un ingeniero que todavía duda. Por eso contamos lo que ocurrió, también lo que salió mal.

| Escribir | No escribir |
|---|---|
| «Poner tipo a todas las páginas no mejoró la exactitud de las respuestas en nuestra prueba. Sí hizo legible el índice.» | «OKF mejora de forma espectacular la base de conocimiento.» |
| «Esto cuesta una línea en el índice por cada página que se añade.» | «Adoptar OKF no supone ningún esfuerzo.» |

### 2. Lo concreto antes que lo general

Primero el caso y después la regla. El caso puede ser un número, una disposición de archivos, un bloque de frontmatter o un antes y un después. Una práctica sin ejemplo no está lista para publicarse.

| Escribir | No escribir |
|---|---|
| «Cuando los enlaces contaban como dependencias, las advertencias de contenido desactualizado se multiplicaron por unas 14 en una ejecución.» | «El exceso de enlaces puede generar ruido.» |

### 3. Transparente con la evidencia

Cada práctica y cada trampa indica su nivel de evidencia, en su frontmatter y en sus primeras líneas.

| Nivel | Significado | Cómo se lee |
|---|---|---|
| Medido (`measured`) | Lo probamos y medimos el resultado. | «Medimos…», con la cifra y qué se midió. |
| Vivido (`experienced`) | Nos ocurrió en la práctica, pero no lo medimos. | «Esto ocurrió cuando…» |
| Previsto (`anticipated`) | Previmos el problema y lo evitamos. Como no llegó a producirse, no podemos demostrar cuánto habría costado. | «Esperábamos… así que…» |
| Razonado (`reasoned`) | Lo deducimos de la especificación o de principios generales. | «La especificación dice… lo que implica…» |

Nunca se presenta algo con un nivel más alto del que tiene. Un problema `anticipated` no se cuenta como si nos hubiera afectado, y lo que midió un solo equipo no se presenta como una ley: se dice qué se midió, con qué volumen y que en otros casos las cifras pueden ser distintas.

### 4. Llana y breve

Frases cortas, palabras comunes y una idea por párrafo. Los consejos se escriben con formas impersonales o infinitivos, y lo que hicimos, en primera persona del plural. Voz activa, presente para las reglas y pasado para lo que sucedió.

Ninguna frase en inglés pasa de 50 palabras, y `tools/check-bundle` falla si alguna lo hace. Un elemento de lista cuenta como una frase y un fragmento de código cuenta como una palabra. La frase mediana de la guía tiene 15 palabras y el 90 % tiene 28 o menos, así que el límite solo recorta las frases que amontonan varios hallazgos en una. La página en inglés es el original de cuatro traducciones, y un original corto es el más fácil de traducir igual cada vez.

Los términos técnicos conservan sus nombres establecidos: frontmatter, bundle, concepto, índice, RAG, embedding. No inventamos palabras. Los términos de la especificación de OKF se usan con el mismo sentido que les da la especificación, y la primera vez que aparecen en una página se enlazan a ella.

### 5. Justa con las alternativas

RAG, las wikis, el Markdown sin más, el YAML sin más y los grafos de conocimiento resuelven cada uno un problema real. Al comparar, primero decimos en qué es mejor la alternativa y después dónde encaja OKF, sin caricaturizar la alternativa. Si la respuesta honesta es «usar ambos» o «aquí no hace falta OKF», lo decimos.

## Lo que nunca se escribe

- **Palabras grandilocuentes**: revolucionario, que cambia las reglas del juego, fluido, sin esfuerzo, potente, simplemente, solo, obviamente, el mejor de su clase.
- **Elogios que nadie puede rebatir**: «funciona genial», «mucho mejor». Se dice qué cambió y cuánto, o que no se midió.
- **Afirmaciones sobre la especificación que no hayamos leído en ella.** Se cita la sección. La especificación es normativa; esta guía no.
- **Cualquier cosa que identifique una organización, un producto, una persona, un repositorio o un sistema interno reales.** Los ejemplos se generalizan: «un equipo de cuatro personas», «una biblioteca de unas 1000 fichas de referencia», «un directorio de registros de diseño». Los tamaños se redondean. Si un ejemplo deja de ser cierto al generalizarlo, se quita.
- **Hablar en nombre de quienes mantienen OKF.** Esta guía no es oficial. Decimos «la especificación dice», nunca «OKF pretende» salvo que podamos citarlo.
- **Alarmismo.** No decimos a quien lee que su documentación es un desastre. Describimos un problema y cómo salir de él.

## Cómo se organiza una página

Una página de práctica o de trampa responde, por este orden, a:

1. **La afirmación**, en una o dos frases. Quien se detenga aquí ya se lleva algo verdadero.
2. **Qué ocurrió**: la situación, con un tamaño generalizado pero concreto.
3. **Qué hicimos**, con un bloque de frontmatter, una disposición de archivos o un comando que se pueda copiar.
4. **Qué cuesta** y cuándo no conviene hacerlo.
5. **Cómo lo sabemos**: el nivel de evidencia, y el número si lo hay.

Cuando lo importante es una estructura o un flujo, se usa un diagrama; cuando es un número que cambia, un gráfico. Un diagrama tiene que mostrar algo que el texto no transmite igual de rápido; si solo decora, se quita. Cada figura lleva un texto alternativo que dice a qué conclusión lleva, no qué aspecto tiene.

Los encabezados son frases o sintagmas nominales que dicen a qué conclusión llega la sección: «Los enlaces no son dependencias», no «Sobre los enlaces».

El título de una página es una frase así, y una frase no cabe donde las páginas se listan por nombre: la barra lateral, la ruta de navegación y los enlaces a la página anterior y a la siguiente. Cuando un título supera los 40 caracteres (20 en japonés, chino y coreano, cuyos caracteres son más o menos el doble de anchos), la página lleva además un nombre corto en `x-okfbp-nav-title`. Escríbelo como un sintagma nominal que nombre el tema, no como una frase cortada, y dentro del mismo límite. El encabezado de la propia página, su `<title>`, `llms.txt` y los resultados de MCP conservan el título completo. `tools/check-bundle` falla si un título largo no tiene nombre corto y si un nombre corto supera el límite.

## Qué propósito cumple una página

El sitio también lista las páginas según lo que el lector venía a hacer, con los cuatro propósitos de [Diátaxis](https://diataxis.fr/): tutoriales (aprender haciendo), guías prácticas (hacer una tarea), referencia (consultar un dato) y explicación (entender el porqué). Una página no elige su propósito: lo determina su `type`. `Playbook` es un tutorial, `Practice` es una guía práctica, `Reference` y `Policy` son referencia, y `Concept`, `Pitfall`, `Comparison` y `Overview` son explicación. La tabla está en `tools/lib/diataxis.js`, y `check-bundle` rechaza cualquier `type` que no figure en ella. Al añadir un tipo, conviene preguntarse qué busca el lector al abrir sus páginas: que lo lleven de cero a un resultado, terminar una tarea, comprobar una regla o conocer el motivo; el tipo se coloca bajo el propósito que responde a esa necesidad. Solo se asigna a una página un propósito distinto cuando se demuestra que un tipo contiene páginas que sirven con claridad a dos.

## Al traducir

El texto original es el inglés. Al traducir no cambia ni lo que se afirma ni la firmeza con que se afirma: no se añade entusiasmo ni se suaviza lo que salió mal.

- Se traduce el significado, no las palabras. Se usa el término que de verdad escribe un profesional de ese idioma. Cuando la comunidad conserva el término en inglés (frontmatter, bundle, RAG), se conserva.
- Las claves, los nombres de tipo, las rutas de archivo y el código se quedan en inglés en todos los idiomas.
- La cortesía sigue la norma de la escritura técnica de cada idioma, en su extremo más llano: el japonés en です・ます sin adornos honoríficos, el coreano en estilo 합니다, el español evitando «tú» en favor de construcciones neutras o de infinitivo cuando resulta natural, y el chino en estilo escrito conciso.
- La traducción al japonés se comprueba además con textlint según la guía de estilo japonesa de JTF, y `tools/check-bundle` falla ante cualquier hallazgo. Una regla está desactivada porque contradice el estilo de la casa del glosario; el motivo está en `tools/.textlintrc.yml`.
- Si una traducción no está al día con la página en inglés, lo avisa al principio y enlaza al original. Es peor una página desactualizada que parece vigente que una que reconoce que se ha quedado atrás.

## Términos que usamos siempre igual

| Término | Para qué se usa | No |
|---|---|---|
| bundle | Un árbol de directorios de archivos OKF distribuido como una unidad | repo, vault, base de conocimiento |
| concepto | Un archivo Markdown con frontmatter que declara un `type` | nota, documento («página» vale en el texto corrido; se escribe «concepto» donde importa la definición de la especificación) |
| índice | Un `index.md` que lista lo que contiene un directorio | tabla de contenido, README |
| productor / consumidor | Quien escribe un bundle / quien lo lee, sea una persona o una herramienta | autor / usuario |
| la especificación | El texto de la especificación de OKF, en una versión indicada | «el estándar», «OKF dice» |
| nosotros | Quienes mantienen esta guía | el proyecto OKF |
