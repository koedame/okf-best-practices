---
type: Practice
title: Escribir cada descripción después de leer la página
description: No hay que rellenar las descripciones en bloque a partir de un texto que nadie ha leído. Una descripción es lo que usa quien lee un índice para decidir si abre una página, así que una descripción errónea lo lleva al lugar equivocado; escribimos unas 360, página por página. Tomar en su lugar la primera frase de cada página habría descrito 179 de nuestros 182 registros de decisión con su línea de estado.
tags: [frontmatter, description, migration]
x-okfbp-nav-title: "Escribir descripciones tras leer"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/write-descriptions-by-reading.md
x-okfbp-source-sha256: "f6e261cb8d457f9174437eb86eeb637651f356fe97c08c4930ca6b1415f5e67b"
---

# Escribir cada descripción después de leer la página

Una `description` es una promesa sobre lo que contiene una página. Decidimos no generar descripciones en bloque y escribimos cada una después de leer la página que describe. Esa regla la fijamos antes de migrar. Más tarde medimos lo que evita. En un índice de 17 bundles de proyecto cuyos títulos son nombres en clave, un lector LLM eligió el bundle correcto en el 89 % de las preguntas cuando las descripciones se habían escrito después de leer. Cuando 12 de ellas llevaban la misma frase de plantilla, acertó en el 71 %, más o menos lo mismo que sin ninguna descripción (65 %).

## Por qué hay que leer la página antes de escribir su descripción

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) da a `description` dos funciones. En un concepto, es un resumen de una frase (OKF v0.3 §4.1). En un índice, cada línea DEBERÍA incluirla (OKF v0.3 §8), y en la raíz del bundle es la frase que «an agent that has access to many bundles can read … to select a bundle» (un agente con acceso a muchos bundles puede leer… para elegir un bundle) (OKF v0.3 §8.1).

En ambas funciones el lector usa la descripción en lugar de abrir la página. Si la frase es errónea, el lector no lo descubre hasta que ha abierto la página equivocada, o nunca llega a abrir la correcta. Una frase producida a partir de un nombre de archivo o de un primer párrafo, sin que nadie la contraste con la página, puede ser verdadera y aun así no decir nada sobre la página. En nuestras páginas ocurrió a menudo, como muestran los recuentos de más abajo.

## Qué hicimos

Teníamos unas 360 páginas existentes que pasar a OKF. Una conversión en bloque las habría reescrito todas de una pasada y habría rellenado cada `description` de forma mecánica. No lo hicimos. Migramos los directorios de uno en uno y escribimos cada descripción mientras leíamos la página; véase [migrar un directorio cada vez](../adopt/migrate-one-directory-at-a-time.md). Las reglas de escritura del bundle ahora lo dicen sin rodeos: no generar descripciones en bloque.

El paso a OKF añadió frontmatter y no cambió el texto de ningún cuerpo. Las descripciones, unas 360, son todas distintas entre sí, y ninguna es una frase copiada de su página.

Lo que exige la regla es leer; da igual quién teclee. Quien escribe, sea una persona o un agente, cumple la regla si abre la página y redacta la frase a partir de lo que dice. Un script que rellena cientos de descripciones a partir de los nombres de archivo, no.

La diferencia se ve en el índice:

```yaml
# written from the file name
description: Notes about the restore script.

# written after reading the page
description: Restores one database from last night's snapshot; refuses to run while the service is still accepting writes.
```

La primera frase es verdadera para casi cualquier página del directorio. La segunda dice al lector si esta página responde a su pregunta.

Para la biblioteca de fichas de referencia fuimos un paso más allá y pusimos en cada descripción las palabras que buscaría un lector, de modo que el índice pueda usarse como una tabla de consulta. Véase [las descripciones convierten el índice en una tabla de consulta](../index-and-log/descriptions-make-the-index-a-lookup.md).

## Qué habría escrito un conversor

En cada página, unas 360 en total, tomamos lo que un conversor sencillo pondría en `description`: la primera frase de prosa de la página tal como estaba antes del paso a OKF, saltándose encabezados, listas, tablas y código.

| Páginas | Qué era la primera frase |
|---|---|
| 179 de 182 registros de decisión (98 %) | la línea de estado, como «Accepted» con una fecha |
| 38 páginas de procedimientos | la misma frase de plantilla, que dice que la página es una sección de una guía mayor |
| 217 de unas 360 (61 %) | o una línea de estado o una frase compartida con otra página |

Un conversor que sabe saltarse la sección de estado lo hace mejor, aunque las 38 frases idénticas siguen ahí y unas pocas páginas empiezan remitiendo a otra. En los registros de decisión, la primera frase tras el estado pasa a ser el contexto, es decir, lo que iba mal. Pero lo que el lector necesita leer en la descripción es qué se decidió. En los cinco registros que comparamos a mano, la primera frase daba el contexto y la descripción que escribimos daba la decisión.

También dimos a un LLM, en el papel de lector, un índice de 90 de estas páginas y 15 preguntas, cada una escrita a partir del cuerpo de una página como un problema que alguien podría plantear. Tenía que responder a cada pregunta con una página. Tres versiones del índice solo se diferenciaban en la descripción: la que escribimos, la primera frase después del estado o una frase hecha a partir del nombre del archivo. Cada versión se ejecutó tres veces:

| Línea de índice | Escrita después de leer | Primera frase | A partir del nombre del archivo |
|---|---|---|---|
| Título, ruta y descripción | 45/45 | 45/45 | 45/45 |
| Ruta y descripción, sin título | 45/45 | 42/45 (93 %) | 41/45 (91 %) |

Con títulos, el lector encontró todas las páginas dijera lo que dijera la descripción: nuestros títulos estaban escritos a mano y bastaban para encontrarlas. Sin títulos, las frases del conversor perdieron algunas respuestas. El índice de primeras frases falló la misma pregunta las tres veces. Esa página recoge la decisión de aislar una máquina que está en casa de otra persona, y su primera frase solo dice por qué se colocó allí la máquina. La prueba es pequeña, las preguntas las escribió alguien que había visto las descripciones y el lector era un modelo, así que las cifras muestran una dirección, no una magnitud.

## Qué ocurrió en los bundles donde las descripciones se rellenaron en bloque

La regla se cumplió en el bundle descrito arriba. No se cumplió en unos 20 bundles que mantenemos para otros proyectos; a la mayoría los creó un script de una sola pasada. Esto es lo que contamos después:

| Dónde | Qué se rellenó de forma mecánica | Qué dice |
|---|---|---|
| Índice raíz de 16 de 21 bundles | La misma frase predeterminada de la plantilla de la herramienta | Que el bundle contiene requisitos, diseños y diseños de pruebas con enlaces de trazabilidad. Varios de estos bundles no contienen nada de eso, y sus documentos están escritos en otro idioma. |
| 25 notas en seis bundles pequeños, extraídas de registros de tareas | Una frase de rellenar huecos | De qué registros de tareas salieron los elementos y que nadie los revisó. El título era «Registros de tareas:» seguido de un tema. |
| Unos 640 requisitos en un bundle, traídos desde tablas | Un patrón de frase | De qué fila de la tabla salió el requisito y la fecha del traslado. Nada sobre el requisito. |

La descripción raíz es la frase que lee un agente para elegir entre bundles (OKF v0.3 §8.1). Con 16 bundles que la comparten, solo sus títulos los distinguen.

## Qué le hizo la frase de plantilla a un lector

Más tarde, las 16 frases de plantilla se reescribieron en un solo cambio, cada una después de leer el bundle. Eso nos dio los mismos bundles, con los mismos títulos, y dos clases de descripción: rellenada en bloque y escrita después de leer. Los títulos son nombres en clave de proyectos, así que dicen poco de lo que contiene cada bundle.

Construimos un índice raíz con 17 de los bundles y dejamos 4 fuera. En la versión en bloque, 12 de las 17 líneas llevaban la frase de plantilla. Otro redactor, que no vio ninguno de los dos índices, leyó dos documentos de cada bundle reescrito y escribió una pregunta por documento, como un problema que alguien podría plantear: 32 preguntas. Las preguntas de los 4 bundles que quedaron fuera no tenían respuesta correcta en el índice. Un lector LLM recibía un índice y las preguntas, y nombraba un bundle por pregunta o decía que no había ninguno. Cada versión se ejecutó tres veces.

| Línea de índice | Bundle correcto (72 respuestas) | Otro bundle | Dijo «ninguno» cuando el bundle había quedado fuera (24 respuestas) |
|---|---|---|---|
| Título y descripción escrita después de leer | 64 (89 %) | 8 (11 %) | 7 |
| Título y descripción rellenada en bloque | 51 (71 %) | 17 (24 %) | 2 |
| Solo el título | 47 (65 %) | 25 (35 %) | 0 |

Las descripciones escritas después de leer llevaron al bundle correcto más a menudo que la plantilla (p = 0,01, prueba exacta de Fisher). Pregunta por pregunta, salieron mejor en 7 preguntas y peor en ninguna. La plantilla no lo hizo mejor que no tener ninguna descripción. El lector envió la mayoría de sus fallos a los pocos bundles cuyas líneas sí decían algo concreto. La diferencia en las respuestas que señalaban otro bundle apunta en la misma dirección, pero con este tamaño podría deberse al azar (p = 0,08).

El mismo traslado en bloque generó también los títulos. Cada título era el principio del texto del requisito, cortado a una longitud fija. Unos 200 terminaban a mitad de frase con «…», y en 5 el corte cayó dentro de un enlace de Markdown. Nuestra herramienta reutiliza el título como texto del enlace en el índice y en las secciones generadas de otros documentos, así que esos enlaces quedaron anidados y se rompieron. Cinco líneas del índice de requisitos quedaron en una forma que no se lee como un enlace a la página, y el checker informó de 8 enlaces rotos en las secciones generadas. No comprueba las líneas de índice, así que de esas líneas no informó. Cuando hicimos el recuento, seguían sin corregir.

Hubo un motivo para hacer ese traslado en bloque: los documentos tenían que salir de otro repositorio el mismo día. Su script comprobó que cada línea de las tablas de origen acabara exactamente en un documento, y copió byte a byte los demás documentos, unos 200. No se perdió nada del cuerpo, hasta donde llega esa comprobación. Lo que salió mal fue lo que creó el traslado, no lo que copió: las descripciones, los títulos y unos 840 enlaces relativos que se rompieron al cambiar las rutas. Los enlaces se repararon cinco días después, en un solo commit sobre unos 500 documentos.

Una descripción también puede quedar desactualizada en la dirección contraria. Cuando retiramos una wiki que contenía copias de algunas páginas, una edición en bloque reescribió las descripciones de esas páginas para decir que la wiki estaba desactivada y que el bundle era la única copia. El cuerpo de una página seguía indicando al lector que subiera un diagrama nuevo a la wiki, con el comando para hacerlo. La descripción y el cuerpo dicen ahora cosas opuestas. Véase [Los commits que solo cambian el frontmatter ocultan las páginas desactualizadas](frontmatter-only-commits-hide-stale-pages.md).

## Qué cuesta y cuándo no conviene hacerlo

Es más lento. Hay que abrir y entender cada página antes de incorporarla al bundle, y una migración grande dura lo que se tarda en leer todas las páginas. No lo cronometramos.

No hemos tenido este caso, pero el mismo razonamiento permite relajar la regla cuando la fuente ya contiene un resumen que alguien escribió y revisó, por ejemplo un esquema cuyas columnas llevan comentarios cuidados. Copiar ese texto es leer en el sentido que importa aquí: una persona respaldaba cada frase. La regla excluye las frases que nadie comprobó.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en la forma descrita arriba. Fijamos la regla antes de migrar, a partir del uso que la especificación da a `description` (OKF v0.3 §4.1, §8, §8.1). Su afirmación central la medimos después, con el índice raíz de los bundles de proyecto.

Estas partes las medimos después. A partir del historial del paso a OKF, contamos las descripciones que escribimos y las comparamos con la primera frase de prosa de cada página tal como estaba antes del paso, en unas 360 páginas, con dos conversores: uno que toma la primera frase tal cual y otro que se salta la sección de estado. Además comparamos cinco registros a mano. La prueba de búsqueda se ejecutó 18 veces: tres versiones del índice, dos disposiciones, tres ejecuciones de cada una y 15 preguntas en cada ejecución. Otro conjunto de páginas, otros títulos o un lector humano podrían cambiar todas estas cifras.

La afirmación central, que las descripciones que nadie leyó impiden a los lectores llegar a la página correcta, la probamos donde los títulos son débiles: el índice raíz de 17 bundles de proyecto, antes y después de reescribir las frases de plantilla. Antes de las ejecuciones dejamos escrito qué resultado contaría en contra de la afirmación: una mejora de menos de 10 puntos porcentuales, o una p de 0,05 o más. La mejora fue de 18 puntos, con p = 0,01. El lector fue un solo modelo LLM, con 32 preguntas y tres ejecuciones por versión del índice. Las preguntas las escribió un redactor que no había visto ninguno de los dos índices, y comprobamos con un script que no contuvieran nombres de proyecto. Todas las respuestas se puntuaron por coincidencia exacta. La versión en bloque es el caso extremo, una sola frase repetida, y un lector humano u otro modelo podrían comportarse de otra manera.

Con nuestros títulos en el índice, las descripciones del conversor no engañaron al lector en la primera prueba. Así que la regla importa sobre todo donde los títulos no dicen qué contiene una página. No tenemos un recuento de lectores reales enviados a la página equivocada. Si se prueba esto con las propias páginas, conviene juzgar por la frecuencia con que el índice lleva al lector a la página equivocada, no por lo fluidas que parezcan las frases.

En los bundles de proyecto contamos en un momento dado: las descripciones de los índices raíz de los 21 bundles, comparadas como texto; las descripciones de un bundle que siguen el patrón de frase del traslado; los títulos que terminan en «…»; y los enlaces rotos que encontró el checker. Con un analizador de CommonMark confirmamos que una de las 5 líneas de índice no funciona como enlace; las otras cuatro tienen la misma forma y no se analizaron. No contamos lectores engañados por nada de esto.
