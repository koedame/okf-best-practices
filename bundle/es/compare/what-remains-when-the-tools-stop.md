---
type: Comparison
title: "Si se quita el renderizador: en una prueba, un agente LLM respondió 60 de 60 preguntas a partir de registros YAML en bruto y 60 de 60 a partir de un bundle de OKF"
description: "En una prueba con una especificación inventada de 360 requisitos, un agente LLM sin renderizador respondió 60 de 60 preguntas a partir de registros YAML en bruto, igual que a partir de un bundle de OKF, con unas 1,3 veces las llamadas a herramientas. Si se quitan el checker, el generador, el visor y git, un bundle sigue siendo Markdown legible; que una persona necesite el renderizador se argumenta, no se cuenta. Sin las herramientas, las comprobaciones se detienen y las páginas se desactualizan sin que nadie lo note."
tags: [tooling, durability, structured-data, wiki, comparison]
x-okfbp-nav-title: "Cuando las herramientas se detienen"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/what-remains-when-the-tools-stop.md
x-okfbp-source-sha256: "e7af9d601a168f7d9616a899703feb7efe6132f3b2596bc98071033e5bd780ba"
---

# Si se quita el renderizador: en una prueba, un agente LLM respondió 60 de 60 preguntas a partir de registros YAML en bruto y 60 de 60 a partir de un bundle de OKF

Todo método de documentación depende de herramientas: un checker, un generador, un visor, un lugar donde alojar los archivos. Las herramientas se abandonan, dejan de funcionar tras una actualización o se quedan sin quien las mantenga. Para unas notas que duran un año, esto apenas importa. Para las pruebas que respaldan un artículo, o para la especificación de un sistema que funcionará diez años, es un motivo para elegir.

Esta página quita las herramientas de una en una y se pregunta qué queda de tres maneras de conservar documentos: un bundle de OKF, los datos estructurados por sí solos y una wiki. También dice qué desaparece junto con las herramientas, porque esas mismas herramientas son las que mantienen la coherencia de un bundle.

El título es la parte que contamos. Un agente LLM leyó una especificación de 360 requisitos como registros YAML en bruto, sin renderizador, y como un bundle de OKF. Respondió correctamente a todas las preguntas con las dos formas, y con el YAML necesitó unas 1,3 veces las llamadas a herramientas. El resto de esta página, lo que una persona aún puede hacer a medida que desaparece cada herramienta, es un argumento a partir de lo que define la [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) y de cómo están construidos nuestros propios bundles. No hemos mantenido documentos solo como datos estructurados ni hemos exportado una wiki de cada producto.

## Las tres maneras, tal como usamos las palabras

- **Un bundle de OKF.** Un árbol de directorios de archivos Markdown, cada uno con unas líneas de frontmatter, un `index.md` en cada directorio y enlaces corrientes entre páginas (OKF v0.3 §3, §8). Git es la forma recomendada de distribuirlo, y también sirven un archivo comprimido o un subdirectorio.
- **Datos estructurados por sí solos.** El documento se guarda como datos: registros en YAML, JSON o una base de datos, con campos y referencias entre ellos. Las formas legibles (una especificación, una tabla, una página) las produce un renderizador a partir de los datos, una para cada finalidad. Los datos son la única fuente.
- **Una wiki.** Las páginas viven en un producto de wiki que las almacena, las edita, las busca y las muestra.

## Qué queda a medida que se quitan las herramientas

Cada fila quita una capa más. Las celdas dicen qué puede seguir haciendo una persona que tiene un editor de texto y ningún otro software.

| Herramientas que se quitan | Bundle de OKF | Datos estructurados por sí solos | Wiki |
|---|---|---|---|
| No se quita nada | Las páginas se leen como archivos o a través de un sitio. Las comprobaciones se ejecutan en CI. | Se renderizan vistas para cada lector. Las comprobaciones se ejecutan sobre los datos. | Las páginas se leen y se editan en el navegador. |
| El checker y los generadores (una herramienta de trazabilidad, un escritor de bloques de enlaces) | Todas las páginas se siguen leyendo. Los bloques generados se quedan como se escribieron por última vez y dejan de actualizarse. Ninguna comprobación avisa de que falta un tipo o de que una página es inaccesible. | Los datos se siguen leyendo, como datos. Las vistas producidas antes siguen ahí, pero nada produce otras nuevas, así que envejecen. | Pocas wikis comprueban la estructura de las páginas, así que cambia poco. La búsqueda, los permisos y las notificaciones pertenecen al software. |
| El visor o el generador de sitios | Nada cambia para un lector: una página es un archivo Markdown y los archivos `index.md` son el índice de contenidos. | Un ingeniero puede leer los registros. Quien lee documentos lee filas de campos, y una referencia como un ID hay que buscarla a mano. | La wiki es el visor, así que esta fila y la siguiente son el mismo suceso. |
| Git y el servicio de alojamiento, o el software de la wiki y su servidor | Los archivos siguen ahí, igual que los enlaces y los archivos `index.md`. La revisión, el historial y el control de acceso desaparecen, salvo que se haya guardado una copia del historial. | Los archivos siguen ahí. La revisión, el historial y el control de acceso desaparecen del mismo modo. | La lectura, la edición y el historial desaparecen con el software. Queda lo que se exportó. Que los enlaces, los adjuntos, el historial y la estructura de las páginas salieran en la exportación depende del producto y de que alguien la hiciera. No hemos probado la exportación de todos los productos. |
| Todo salvo los archivos | Una carpeta de Markdown que se abre en cualquier editor. El frontmatter son unas pocas líneas al principio. Los enlaces son rutas relativas. | Archivos de datos que un ingeniero puede leer y un script puede analizar. La forma que leería una persona la producía una herramienta que ya no existe. | Una exportación, si la hay. |

El patrón es que un bundle de OKF conserva la forma legible por personas en el propio archivo. Las herramientas añaden comprobaciones y vistas por encima. En los datos estructurados por sí solos, la forma legible la produce una herramienta a partir de la fuente, de modo que la herramienta forma parte de la lectura del documento. En una wiki, el software forma parte del almacenamiento.

## Qué desaparece con las herramientas

La lectura sobrevive. Mantener la coherencia de los archivos, no. Sin el checker, vuelve esto:

- **La estructura se desvía.** Una página nueva sin `type`, una página que ningún índice enumera y un enlace a un archivo que no existe pasan sin avisar. Los consumidores deben aceptar enlaces rotos (OKF v0.3 §6.1), de modo que nada falla cuando un lector abre una página así. Véase [OKF sobre Markdown sin más aporta tipos, índices y comprobaciones](okf-and-plain-markdown.md).
- **Lo desactualizado pasa inadvertido.** Las huellas digitales y las fechas de revisión solo significan algo mientras una herramienta las compara. Cuando la herramienta se detiene, una página verificada el año pasado parece igual que una verificada ayer. Véanse las páginas sobre [contenido desactualizado](../staleness/index.md).
- **Las copias generadas envejecen.** Un bloque que una herramienta escribe entre dos marcadores es correcto el día en que se escribió. Nadie lo actualiza después, y nada indica que esté anticuado.
- **Las claves de extensión pierden a sus lectores.** Una clave como un hash `x-` es solo texto a menos que una herramienta la lea. Véase [Las herramientas genéricas ignoran las claves de extensión](../limits/generic-tools-ignore-your-extensions.md).

Las herramientas hacen que un formato duradero conserve su forma. No hacen duradera esa forma. Son dos propiedades distintas, y un bundle que ha perdido sus herramientas tiene la segunda sin la primera.

## Los datos estructurados por sí solos, expuestos con justicia

El usuario nuits_jp sostuvo el 9 de diciembre de 2026, en [una publicación](https://x.com/nuits_jp/status/2130393630112448764), que quienes escriben especificaciones de sistemas empresariales deberían dejar de escribirlas en Markdown. Tal como lo leemos, el argumento es que una especificación en Markdown solo puede verificarla un modelo que la lea, y eso no es determinista. El remedio es guardar el documento como datos estructurados, para que una parte mayor de la comprobación pueda hacerse con procesamiento determinista, y renderizar los datos para cada uso.

Es una ventaja real, y un bundle de OKF renuncia a una parte de ella. Una comprobación sobre datos estructurados puede decir que todo requisito tiene al menos una prueba, que un campo contiene uno de cuatro valores permitidos o que una referencia apunta a un registro que existe. En prosa, un checker solo puede ver el frontmatter, los enlaces y el índice. No puede ver qué afirma un párrafo. Véase [Límites del cuerpo en Markdown](../limits/what-markdown-alone-cannot-do.md). Una segunda ventaja es que una sola fuente puede producir muchas vistas, como un resumen para directivos y una tabla para quienes hacen las pruebas.

La respuesta habitual al problema de la durabilidad es guardar junto a los datos el resultado renderizado, un PDF o una página HTML. Ayuda, y tiene límites:

- **Ahorra la lectura.** Quien abra la carpeta dentro de diez años leerá el PDF, no los datos.
- **Es una instantánea.** Editar significa cambiar los datos y ejecutar el renderizador, y el renderizador es la herramienta que puede haber desaparecido. Editar el PDF a mano lo desconecta de su fuente.
- **Puede desfasarse.** Nada une un resultado guardado con la versión de los datos de la que salió, salvo que una herramienta los compare, así que la comprobación vuelve a necesitar una herramienta.
- **Es una peor entrada para el siguiente lector.** Un agente o un script que lee un PDF obtiene el texto sin las referencias entre registros, que es para lo que servía la estructura.

Un bundle de OKF toma el orden contrario. La forma legible es el propio archivo, y las partes estructuradas, como las relaciones con tipo y los hashes, son claves de extensión o bloques generados. En nuestros bundles, la herramienta escribe las relaciones en el cuerpo como enlaces corrientes entre dos marcadores, de modo que un lector sin herramientas también las ve. Así la lectura no depende de las herramientas, a costa de renunciar a las comprobaciones deterministas del contenido que permite guardar primero los datos.

Ambas opciones no son excluyentes. Un bundle puede convivir con un almacén de datos, y un almacén de datos puede renderizarse en un bundle. Si se conservan los dos, hay que decidir cuál es la fuente y generar el otro, como en el caso de [una wiki](okf-and-a-wiki.md).

## Qué medimos: un agente que lee sin renderizador

Escribimos una especificación para un sistema ficticio de préstamos de una biblioteca: requisitos, pruebas y decisiones, con referencias entre ellos, decisiones que sustituyen a otras anteriores y resultados de pruebas que fallan. Un script la escribió en tres formas a partir del mismo contenido. Una era un bundle de OKF con una página por elemento, un `index.md` en cada directorio y enlaces entre páginas. Otra eran tres archivos YAML de registros con referencias por ID, sin renderizador y sin ningún resultado renderizado. La tercera, una wiki detrás de una API, se describe en [OKF y una wiki](okf-and-a-wiki.md).

La primera versión, con 40 requisitos, era demasiado fácil: en las ejecuciones de ensayo, el agente leyó todo el YAML de una vez y respondió a todo. Así que añadimos ocho áreas sin relación que ninguna pregunta toca, hasta 360 requisitos, unas 470 pruebas y unas 80 decisiones. En YAML son unas 22 000 palabras, demasiado para mostrarlas en una sola lectura.

Un agente LLM respondió a 12 preguntas, con cinco ejecuciones en cada forma. Entre las preguntas había una consulta directa, las pruebas de un requisito, los requisitos vigentes sin prueba, las pruebas que fallan vinculadas a decisiones aún vigentes, las pruebas que todavía verifican un requisito retirado y un tema que la especificación no trata. La mayoría de las respuestas eran conjuntos de 8 a 34 ID. Un script puntuó cada respuesta como un conjunto exacto.

| Forma | Respuestas correctas | Llamadas a herramientas por ejecución | Tokens por ejecución |
|---|---|---|---|
| Bundle de OKF | 60 de 60 | 6,4 | unos 80 000 |
| Registros YAML, sin renderizador | 60 de 60 | 8,2 | unos 73 000 |

Antes de las ejecuciones dejamos escrito que la afirmación «no para los agentes» fracasaría si el YAML obtenía 6 o más respuestas correctas menos que el bundle, o si necesitaba 1,5 veces las llamadas a herramientas. No ocurrió ninguna de las dos cosas: las puntuaciones fueron iguales y la proporción fue de 1,3 aproximadamente. Antes, con 8 requisitos y 9 preguntas, las dos formas también habían obtenido 36 de 36.

Importa cómo leyó el agente. Le pedimos que solo listara, leyera y buscara archivos. En 14 de 15 ejecuciones, contando las tres formas, escribió un script corto que cargaba los archivos y calculaba la respuesta. La única ejecución sobre el YAML que no lo hizo también obtuvo 12 de 12. Así que «un agente lee registros en bruto» significa aquí un agente capaz de analizarlos, no uno que los lee línea a línea.

No hicimos pruebas con lectores humanos. La especificación era inventada, y respondió un solo modelo. Para los cuerpos largos en Markdown guardados como un solo campo de JSON o YAML, véase [En una cadena JSON, el cuerpo en Markdown es una sola línea para grep y diff; un escalar de bloque de YAML conserva sus líneas](markdown-body-in-json-or-yaml.md).
Las dos formas obtuvieron la misma puntuación, con el mismo costo. Para un agente, el renderizador no hizo falta para leer los registros, seguir sus referencias ni encontrar lo que faltaba. Antes de las ejecuciones dejamos escrito que una puntuación igual significaría que la afirmación no se sostiene para los agentes, así que esta página limita ahora esa mitad del título a las personas. No hicimos pruebas con lectores humanos, y la especificación era pequeña, unas 550 palabras en YAML. Con miles de registros o cadenas de referencias más largas, el resultado puede ser distinto. Para los cuerpos largos en Markdown guardados como un solo campo de JSON o YAML, véase [En una cadena JSON, el cuerpo en Markdown es una sola línea para grep y diff; un escalar de bloque de YAML conserva sus líneas](markdown-body-in-json-or-yaml.md).

## Cuándo elegir cada una

- **Elegir un bundle** cuando los documentos deben seguir siendo legibles durante años sin que nadie mantenga una cadena de herramientas, cuando las pruebas que respaldan un artículo deben seguir abiertas para un lector que solo tiene los archivos, o cuando el contenido es sobre todo prosa y decisiones. Véase [Un bundle para un artículo o un estudio vincula una medición a cada afirmación e indica qué refutaría cada una](../start/use-okf-for-a-paper-or-a-survey.md).
- **Elegir datos estructurados** cuando el riesgo principal es un contenido erróneo de maneras que solo una comprobación determinista puede hallar, como un requisito sin prueba, y un equipo mantiene en funcionamiento el renderizador. Conviene guardar con ellos el resultado renderizado e indicar de qué versión de los datos salió cada resultado.
- **Elegir una wiki** cuando la mayoría de quienes escriben no usarán git y se espera que el contenido dure más o menos lo que dure la wiki. Conviene hacer una exportación periódica.
- **Conservar las herramientas en cualquier caso.** Incluso un bundle debería guardar en el repositorio su checker y una copia de las reglas del checker, para poder reconstruirlo.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Una especificación inventada de 360 requisitos, un solo modelo como lector, cinco ejecuciones en cada forma y 12 preguntas puntuadas por script, con la línea de fracaso escrita antes de las ejecuciones. La tabla de lo que queda para una persona, lo que desaparece con las herramientas y los consejos sobre cuándo elegir cada una se basan en un razonamiento. Se deducen de lo que define la especificación (un bundle es un directorio de Markdown; los consumidores deben aceptar enlaces rotos) y de cómo están construidos nuestros propios bundles. No hemos guardado documentos solo como datos estructurados, así que lo que decimos sobre ellos para las personas es un argumento, y lo mismo vale para lo que decimos sobre la respuesta del resultado renderizado. La publicación se cita como una postura, resumida con nuestras palabras.

Una pequeña comprobación respalda la primera fila. En el propio bundle en inglés de esta guía, con solo `grep` y un paginador, no hace falta ninguna herramienta nuestra para enumerar las páginas de comparación:

```sh
grep -l '^type: Comparison' compare/*.md
```

Cada página figura además en el `index.md` de su directorio. Eso dice que los archivos se leen sin nuestras herramientas. No dice nada sobre cuánto tiempo sobrevive un bundle sin atender, que no hemos medido.
