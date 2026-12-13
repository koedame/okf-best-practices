---
type: Comparison
title: "Si se quitan las herramientas, un bundle de OKF sigue leyéndose; los datos estructurados necesitan su renderizador para las personas, no para los agentes"
description: "Si se quitan uno tras otro el checker, el generador, el visor y git, un bundle de OKF sigue siendo una carpeta de Markdown legible, mientras que, para una persona, una wiki y una fuente de datos estructurados pierden más en cada paso. En una prueba pequeña, un agente LLM leyó registros YAML en bruto tan bien como el bundle. Esas mismas herramientas mantienen la coherencia del bundle, así que, sin ellas, sus comprobaciones se detienen y sus páginas se desactualizan sin que nadie lo note."
tags: [tooling, durability, structured-data, wiki, comparison]
x-okfbp-nav-title: "Cuando las herramientas se detienen"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/what-remains-when-the-tools-stop.md
x-okfbp-source-sha256: "2c396c92514a8d4ca1e451cef930ae70fa53874b942e3268e8a213fea2020a3f"
---

# Si se quitan las herramientas, un bundle de OKF sigue leyéndose; los datos estructurados necesitan su renderizador para las personas, no para los agentes

Todo método de documentación depende de herramientas: un checker, un generador, un visor, un lugar donde alojar los archivos. Las herramientas se abandonan, dejan de funcionar tras una actualización o se quedan sin quien las mantenga. Para unas notas que duran un año, esto apenas importa. Para las pruebas que respaldan un artículo, o para la especificación de un sistema que funcionará diez años, es un motivo para elegir.

Esta página quita las herramientas de una en una y se pregunta qué queda de tres maneras de conservar documentos: un bundle de OKF, los datos estructurados por sí solos y una wiki. También dice qué desaparece junto con las herramientas, porque esas mismas herramientas son las que mantienen la coherencia de un bundle.

**Esta página es `reasoned`.** No hemos mantenido documentos solo como datos estructurados ni hemos exportado una wiki de cada producto. El argumento se apoya en lo que define la [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) y en cómo están construidos nuestros propios bundles. Hacia el final hay una pequeña prueba con un agente como lector y una comprobación sobre los archivos de esta misma guía. La prueba cambió el título: sin renderizador, a un agente no le costó más leer los datos estructurados.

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

Es una ventaja real, y un bundle de OKF renuncia a una parte de ella. Una comprobación sobre datos estructurados puede decir que todo requisito tiene al menos una prueba, que un campo contiene uno de cuatro valores permitidos o que una referencia apunta a un registro que existe. En prosa, un checker solo puede ver el frontmatter, los enlaces y el índice. No puede ver qué afirma un párrafo. Véase [Lo que el cuerpo en Markdown no pudo hacer por sí solo](../limits/what-markdown-alone-cannot-do.md). Una segunda ventaja es que una sola fuente puede producir muchas vistas, como un resumen para directivos y una tabla para quienes hacen las pruebas.

La respuesta habitual al problema de la durabilidad es guardar junto a los datos el resultado renderizado, un PDF o una página HTML. Ayuda, y tiene límites:

- **Ahorra la lectura.** Quien abra la carpeta dentro de diez años leerá el PDF, no los datos.
- **Es una instantánea.** Editar significa cambiar los datos y ejecutar el renderizador, y el renderizador es la herramienta que puede haber desaparecido. Editar el PDF a mano lo desconecta de su fuente.
- **Puede desfasarse.** Nada une un resultado guardado con la versión de los datos de la que salió, salvo que una herramienta los compare, así que la comprobación vuelve a necesitar una herramienta.
- **Es una peor entrada para el siguiente lector.** Un agente o un script que lee un PDF obtiene el texto sin las referencias entre registros, que es para lo que servía la estructura.

Un bundle de OKF toma el orden contrario. La forma legible es el propio archivo, y las partes estructuradas, como las relaciones con tipo y los hashes, son claves de extensión o bloques generados. En nuestros bundles, la herramienta escribe las relaciones en el cuerpo como enlaces corrientes entre dos marcadores, de modo que un lector sin herramientas también las ve. Así la lectura no depende de las herramientas, a costa de renunciar a las comprobaciones deterministas del contenido que permite guardar primero los datos.

Ambas opciones no son excluyentes. Un bundle puede convivir con un almacén de datos, y un almacén de datos puede renderizarse en un bundle. Si se conservan los dos, hay que decidir cuál es la fuente y generar el otro, como en el caso de [una wiki](okf-and-a-wiki.md).

## Qué medimos: un agente que lee sin renderizador

Escribimos una especificación pequeña, para un sistema ficticio de reservas de préstamo de herramientas: 8 requisitos, 10 pruebas y 4 decisiones, con referencias entre ellos. Un script la escribió en dos formas a partir del mismo contenido. Una era un bundle de OKF con una página por elemento y enlaces entre páginas. La otra eran tres archivos YAML de registros con referencias por ID, sin renderizador y sin ningún resultado renderizado.

Un agente LLM respondió a 9 preguntas sobre ella, con cuatro ejecuciones en cada forma, usando solo un lector de archivos y `grep`. Entre las preguntas había una consulta directa, las pruebas de un requisito, los requisitos sin prueba, qué decisión sustituyó a otra, las pruebas que fallan, una pregunta de dos pasos (las pruebas que fallan de los requisitos a los que afecta una decisión) y un tema que la especificación no trata. Un script puntuó cada respuesta como un conjunto exacto de ID.

| Forma | Respuestas correctas | Llamadas a herramientas por ejecución |
|---|---|---|
| Bundle de OKF | 36 de 36 | 4,0 |
| Registros YAML | 36 de 36 | 4,0 |

Las dos formas obtuvieron la misma puntuación, con el mismo costo. Para un agente, el renderizador no hizo falta para leer los registros, seguir sus referencias ni encontrar lo que faltaba. Antes de las ejecuciones dejamos escrito que una puntuación igual significaría que la afirmación no se sostiene para los agentes, así que esta página limita ahora esa mitad del título a las personas. No hicimos pruebas con lectores humanos, y la especificación era pequeña, unas 550 palabras en YAML. Con miles de registros o cadenas de referencias más largas, el resultado puede ser distinto. Para los cuerpos largos en Markdown guardados como un solo campo de JSON o YAML, véase [En una cadena JSON, el cuerpo en Markdown es una sola línea para grep y diff; un escalar de bloque de YAML conserva sus líneas](markdown-body-in-json-or-yaml.md).

## Cuándo elegir cada una

- **Elegir un bundle** cuando los documentos deben seguir siendo legibles durante años sin que nadie mantenga una cadena de herramientas, cuando las pruebas que respaldan un artículo deben seguir abiertas para un lector que solo tiene los archivos, o cuando el contenido es sobre todo prosa y decisiones. Véase [Un bundle para un artículo o un estudio vincula una medición a cada afirmación e indica qué refutaría cada una](../start/use-okf-for-a-paper-or-a-survey.md).
- **Elegir datos estructurados** cuando el riesgo principal es un contenido erróneo de maneras que solo una comprobación determinista puede hallar, como un requisito sin prueba, y un equipo mantiene en funcionamiento el renderizador. Conviene guardar con ellos el resultado renderizado e indicar de qué versión de los datos salió cada resultado.
- **Elegir una wiki** cuando la mayoría de quienes escriben no usarán git y se espera que el contenido dure más o menos lo que dure la wiki. Conviene hacer una exportación periódica.
- **Conservar las herramientas en cualquier caso.** Incluso un bundle debería guardar en el repositorio su checker y una copia de las reglas del checker, para poder reconstruirlo.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. La comparación se deduce de lo que define la especificación (un bundle es un directorio de Markdown; los consumidores deben aceptar enlaces rotos) y de cómo están construidos nuestros propios bundles. No hemos guardado documentos solo como datos estructurados, así que lo que decimos sobre ellos para las personas es un argumento, y lo mismo vale para lo que decimos sobre la respuesta del resultado renderizado. Para los agentes hicimos una prueba, descrita más arriba: una especificación pequeña escrita por nosotros, un solo modelo, cuatro ejecuciones por forma y una puntuación por script. No mostró ninguna diferencia, y por eso el título ya no dice que los datos estructurados necesiten su renderizador para cualquier lector. La publicación se cita como una postura, resumida con nuestras palabras.

Una pequeña comprobación respalda la primera fila. En el propio bundle en inglés de esta guía, con solo `grep` y un paginador, no hace falta ninguna herramienta nuestra para enumerar las páginas de comparación:

```sh
grep -l '^type: Comparison' compare/*.md
```

Cada página figura además en el `index.md` de su directorio. Eso dice que los archivos se leen sin nuestras herramientas. No dice nada sobre cuánto tiempo sobrevive un bundle sin atender, que no hemos medido.
