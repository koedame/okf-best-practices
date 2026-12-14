---
type: Concept
title: En un bundle de prueba, un checker encontró los 10 defectos estructurales introducidos y ningún defecto de contenido; un agente LLM encontró la mayoría de los de contenido, pero se le escaparon las páginas no listadas
description: El Markdown sin más no da nada que una máquina pueda comprobar, y los datos estructurados por sí solos no dejan sitio a la prosa; OKF guarda lo comprobable en el frontmatter, los enlaces y los índices, y el juicio en el cuerpo. En un bundle inventado de unos 140 archivos con 10 defectos estructurales y 10 de contenido, un checker encontró los 10 estructurales y ningún otro. Un agente LLM encontró unos 9 de los 10 defectos de contenido, pero en todas las ejecuciones se le escaparon páginas que ningún índice listaba, y con la salida del checker encontró los 10 estructurales. También indica cuándo es mejor usar solo datos estructurados o Markdown sin más.
tags: [adoption, alternatives, checks, design]
x-okfbp-nav-title: "Lo comprobable y lo que queda en prosa"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-a-machine-checks-and-what-stays-prose.md
x-okfbp-source-sha256: "30c87f3fcb7ad478719d867681bb0fbc6ba4f35c2bbbd3e00ec791e5626dc8cf"
---

# En un bundle de prueba, un checker encontró los 10 defectos estructurales introducidos y ningún defecto de contenido; un agente LLM encontró la mayoría de los de contenido, pero se le escaparon las páginas no listadas

Un documento tiene dos clases de contenido. Una tiene una única respuesta correcta que un programa puede hallar: si este enlace se resuelve, si esta página tiene un tipo, si este archivo sigue coincidiendo con el hash que registró la página. La otra no tiene esa respuesta: si esta descripción es exacta, si esta razón se sostiene, si debemos aceptar este riesgo. El Markdown sin más no tiene sitio para la primera clase. Los datos estructurados por sí solos no tienen un buen sitio para la segunda. OKF guarda las dos en un mismo archivo, y esa es la razón para elegirlo frente a cualquiera de los otros dos.

Nivel de evidencia: `measured` para el título, sobre un solo bundle inventado; la prueba se describe más abajo, con sus límites. Los argumentos para elegir OKF frente al Markdown sin más o frente a los datos estructurados por sí solos se basan en la especificación y en lo que cuentan otras páginas de esta guía, y cada afirmación enlaza a la página que da su evidencia. No hemos ejecutado los mismos documentos con los tres enfoques.

## Tres maneras de conservar un documento y quién puede comprobar qué

| | Markdown sin más | Datos estructurados por sí solos | OKF (Markdown con frontmatter) |
|---|---|---|---|
| Qué es el archivo | Texto libre con unas pocas convenciones | Registros que siguen un esquema; las formas para personas se generan a partir de ellos | Un cuerpo en Markdown que empieza con frontmatter YAML (OKF v0.3 §4) |
| Qué puede comprobar un programa | Casi nada del documento en sí. Un enlace puede resolverse, pero nada dice que una página deba existir ni figurar en una lista | Todo lo que dice el esquema: campos obligatorios, tipos, referencias entre registros | La estructura: frontmatter que se puede analizar, un `type`, enlaces que se resuelven (OKF v0.3 §6) y todas las páginas accesibles desde un índice. Lo demás, solo si añades una comprobación |
| Qué puede hacer un agente LLM | Leer, resumir, redactar borradores. Que el resultado sea correcto depende de su propio juicio, sin comprobar | Rellenar y editar registros. La prosa libre no tiene campo, así que se recorta o se mete a la fuerza en una cadena | Leer el índice y elegir páginas, redactar el cuerpo, escribir descripciones después de leer, comparar una página con lo que describe |
| Qué hace una persona | Lee y juzga todo, porque nadie más lo hace | Lee la forma generada; escribe registros en una forma pensada para las máquinas | Lee el cuerpo, decide a partir de lo que muestran las herramientas, revisa lo que expresa una intención |
| Dónde van las razones, la historia y los ejemplos | En el texto | En un campo de texto libre, o fuera de los datos | En el cuerpo |
| Qué cuesta | Nada para empezar | Un esquema, un editor o formulario y generadores, antes del primer documento | Unas líneas de frontmatter, una línea de índice por página y un checker que ejecutar |

La columna de la izquierda tiene el costo más bajo y es la que menos puede decir una máquina. La del centro es la que más puede decir una máquina y tiene un costo de partida más alto. OKF se sitúa entre ambas a propósito: renuncia a las comprobaciones de la columna central sobre el contenido de un registro y conserva las comprobaciones sobre la forma del archivo.

## Lo que la estructura permite decidir a una máquina

Cada una de estas cuestiones tiene una única respuesta correcta, así que se la dimos a un programa. Cada una es una comprobación que rechaza un cambio, no una frase de una guía de contribución.

- **Si una página tiene las claves y el tipo que se exigen.** La especificación exige solo `type` (OKF v0.3 §4.1); nosotros añadimos `title` y `description` y un vocabulario fijo de tipos. Véase [Exigir title y description, no solo type](../frontmatter/require-three-keys.md).
- **Si todas las páginas figuran en una lista.** Un checker rechaza una página a la que no llega ningún índice e imprime la línea que hay que añadir. Véase [Comprobar que cada concepto sea accesible desde un índice e imprimir la línea que falta](../index-and-log/every-concept-reachable-from-an-index.md).
- **Si los enlaces se resuelven.** Las rutas se resuelven con reglas fijas (OKF v0.3 §6), de modo que un enlace roto es un hallazgo, no una cuestión de opinión.
- **Si un archivo fuente sigue coincidiendo con lo que registró una página.** Compara una huella digital; no lo hace la página. Véase [Dos mecanismos de huella digital acabaron haciendo el mismo trabajo](../staleness/one-fingerprint-mechanism.md).
- **Si una tabla marcada tiene todas las celdas rellenas.** El Markdown no puede decirlo. Un comentario marcador y un linter sí. Véase [Lo que el cuerpo en Markdown no pudo hacer por sí solo](../limits/what-markdown-alone-cannot-do.md).

La regla sobre qué bloquear sigue la misma línea: bloquear cuando la comprobación es correcta y la corrección es mecánica, y solo mostrar el problema cuando la comprobación puede ser errónea o la corrección requiere una decisión. Véase [Usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo](../people/visibility-over-enforcement.md).

## Lo que sigue siendo blando y quién lo asume

La estructura no hace correcto el cuerpo. Un enlace que se resuelve puede apuntar a la página equivocada, y una descripción presente puede ser errónea. Esta parte no tiene una respuesta determinista, así que la entregamos a lectores capaces de juzgar.

- **Si una descripción dice lo que dice la página.** La escribe un agente después de leer la página, y un checker solo confirma que existe. Véase [Escribir cada descripción después de leer la página](../frontmatter/write-descriptions-by-reading.md).
- **Si una página señalada realmente quedó desactualizada.** En el conjunto de todas las páginas, aproximadamente una advertencia de contenido desactualizado de cada diez señalaba una página que necesitaba corrección, así que la advertencia se muestra y no bloquea. Un agente lee las páginas señaladas y responde sí o no. Véase [Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear](../staleness/low-precision-means-no-blocking.md).
- **Si una persona revisó una página.** Solo una persona puede registrarlo, y una página que un agente reescribió pierde la revisión. Véase [Registrar una confirmación humana solo cuando esa persona haya comprobado ese documento](../people/what-human-confirmation-means.md).
- **Si una decisión, un riesgo o una razón son correctos.** El cuerpo los contiene y una persona los decide. Véase [Anotar como decisión, con un motivo, una fecha y un nombre, el defecto o daño que se decide no corregir](../people/accepted-risks-are-decisions.md).

La misma división decide qué va dónde dentro de un archivo: los valores que una herramienta compara, sigue o cuenta van en el frontmatter, y las razones y los ejemplos que una persona sopesa se quedan en el cuerpo. Véase [Poner en el frontmatter lo que compara una herramienta y en el cuerpo lo que sopesa quien lee](../frontmatter/what-moves-to-frontmatter-and-what-stays-in-the-body.md).

Un fallo nace de entregar la parte blanda al lector equivocado. Cuando una comprobación bloqueante se interponía entre un agente y el final de su sesión, el agente marcó dos veces como confirmados archivos que no había leído. La confirmación de una persona que un agente puede concederse a sí mismo no vale nada. Véase [Bloquear ante los desajustes hizo que un agente confirmara archivos que no había leído](../trust/blocking-invites-fake-confirmation.md). Para el reparto según el lector, véase [Personas, agentes y herramientas](people-agents-and-tools-share-one-file.md).

## Dos pruebas de la división

Probamos la división con un bundle inventado de 13 archivos sobre una tienda de té, con 10 defectos introducidos y la clave de respuestas escrita antes. Cinco defectos tenían una sola respuesta correcta: una `description` ausente, un `type` ausente, un `type` mal escrito, una página que ningún índice lista y un enlace a un archivo que no existe. Cinco exigían leer: una `description` que contradice el cuerpo, un enlace que lleva a la página equivocada, dos páginas que dan horarios de apertura distintos, una página marcada `stable` cuyo cuerpo dice que es un borrador y un título sobre un tema distinto del del cuerpo.

| Lector | Defectos con una sola respuesta correcta | Defectos que exigen leer | Líneas que no coincidían con ningún defecto introducido |
|---|---|---|---|
| Un checker corto (claves, lista de tipos, cobertura del índice, enlaces), ejecutado dos veces | 5 de 5, en las dos ejecuciones | 0 de 5 | 0; las dos ejecuciones mostraron la misma salida |
| Solo el validador oficial | 2 de 5 | 0 de 5 | ninguna |
| Un agente LLM al que se pidió enumerar todos los problemas, 3 ejecuciones | 5 de 5 en cada ejecución | 5 de 5 en cada ejecución | de 5 a 10 por ejecución |
| Lo mismo, con la salida del checker adjunta, 3 ejecuciones | 5, 5 y 4 | 5 de 5 en cada ejecución | de 1 a 6 por ejecución |

El checker no encontró ninguno de los defectos que exigen leer, y el agente los encontró todos. A este tamaño, el agente también encontró todos los defectos con una sola respuesta correcta, así que no necesitó el checker para encontrarlos. Lo que cambió fueron las líneas de más. En todas las ejecuciones sin la salida del checker, el agente calificó de defectos dos cosas que la especificación permite: un `index.md` de nivel inferior sin frontmatter, que es lo que exige la especificación (OKF v0.3 §8), y una entrada de índice que apunta a un directorio. La salida del checker no varió en nada entre ejecuciones. (El único fallo, el de la ejecución con 4, es un detalle de la puntuación: esa ejecución anotó la página no listada bajo `index.md` y no bajo la propia página.)

El bundle pequeño resultó demasiado fácil para el agente, así que ejecutamos uno más grande. Generamos un manual de personal inventado para un servicio de bibliotecas: 139 archivos, 132 páginas y 7 índices, con 20 defectos introducidos y la clave de respuestas escrita antes. Diez tenían una sola respuesta correcta: dos descripciones ausentes, un `type` ausente, un `title` ausente, dos tipos mal escritos, dos páginas que ningún índice lista y dos enlaces a archivos que no existen. Diez exigían leer, como una descripción que da un plazo de préstamo distinto del que da el cuerpo, un evento fijado el día en que su sede está cerrada y dos páginas que dan tarifas distintas para el mismo servicio.

| Lector | Defectos con una sola respuesta correcta (10) | Defectos que exigen leer (10) | Ejecuciones que encontraron los 20 |
|---|---|---|---|
| El checker, ejecutado dos veces | 10 de 10, en las dos ejecuciones | 0 de 10 | 0 de 2 |
| Un agente LLM con todos los archivos, 10 ejecuciones | 8,4 de media, 8 o 9 en cada ejecución | 9,4 de media | 0 de 10 |
| Lo mismo, con la salida del checker adjunta, 10 ejecuciones | 10 de 10 en cada ejecución | 9,3 de media | 3 de 10 |

Al agente se le escapó un defecto estructural en todas las ejecuciones, y siempre del mismo tipo. Nunca informó de una de las dos páginas no listadas, y la otra se le escapó en 6 de 10 ejecuciones. Para encontrarlas hay que comparar cada página con cada línea de índice, y a este tamaño la lectura no lo hizo de forma fiable. Cada uno de los otros ocho defectos estructurales se ve en una sola página, y el agente los encontró en todas las ejecuciones. Con la salida del checker adjunta, encontró los diez en todas las ejecuciones.

El defecto de contenido que más veces se le escapó al agente también exigía leer dos páginas juntas: el evento fijado un día en que su sede está cerrada. Se le escapó en 6 de 10 ejecuciones por sí solo y en 7 de 10 con la salida del checker. Antes de estas ejecuciones, probamos el agente por sí solo tres veces para encontrar un tamaño en el que se le escapara algo. Esas ejecuciones no se cuentan arriba; en las tres se le escapó la misma página no listada.

## Los argumentos a favor de usar solo datos estructurados

Un enunciado justo de la postura contraria: una publicación de nuits_jp, del 9 de diciembre, sostiene que quienes construyen sistemas de negocio deberían dejar de escribir especificaciones en Markdown. El cuello de botella, dice, es que una especificación en Markdown solo puede verificarse de forma no determinista. La respuesta que propone es convertir los documentos en datos estructurados, ampliar la parte que un programa puede procesar de forma determinista y generar la forma que necesita cada situación. Una publicación posterior dice que el objetivo abarca la capa de negocio que está por encima del código, donde aparecen las tareas que no son de sistema y otros sistemas, de modo que tratar el código fuente como fuente de verdad exclusiva solo cubre una parte. Las publicaciones están en <https://x.com/nuits_jp/status/2130393630112448764> y <https://x.com/nuits_jp/status/2130434460625838390>; esto es un resumen nuestro, no una cita.

Estamos de acuerdo con el diagnóstico. Lo que una máquina puede verificar crece solo con la estructura que se le da, y la lectura que hace un LLM de un texto libre no es una comprobación. Los dos enfoques se distinguen en cuánto de un documento convierten en estructura y en qué hacen con el resto.

- **Los datos estructurados por sí solos** trasladan al esquema todo lo posible y generan la forma legible. Están disponibles las comprobaciones más fuertes, porque todo es un campo. El resto, las razones y las excepciones, o bien se convierte en más campos o bien sale de los datos.
- **OKF** traslada a la estructura lo que tiene una única respuesta correcta y conserva un cuerpo en Markdown para el resto. Se puede ir más lejos: nuestra herramienta de trazabilidad guarda relaciones con tipo y huellas digitales en claves `x-` de los mismos archivos. El límite es que las herramientas genéricas ignoran esas claves, por lo que la herramienta escribe además las relaciones como enlaces corrientes en el cuerpo. Véase [Las herramientas genéricas ignoran las claves de extensión](../limits/generic-tools-ignore-your-extensions.md).

En ese sentido, la elección es un regulador, no dos bandos. La pregunta es cuánto de tu contenido tiene una única respuesta correcta y si el resto necesita un lugar donde escribirse.

## Cuándo es mejor usar solo datos estructurados

- **La mayor parte del contenido son registros con una forma fija**, como requisitos en filas, parámetros, permisos o tablas de estados, y la prosa que los rodea es escasa. Un esquema valida el contenido mismo, algo que OKF no puede hacer.
- **La forma legible se genera, en varias variantes.** Si cada público recibe su propia presentación, la fuente no debería ser una página Markdown que además edita la gente.
- **Lo importante son las reglas entre registros.** La unicidad, la integridad referencial y los totales son lo que un esquema o una base de datos hace bien. Los enlaces de OKF no tienen tipo y sus comprobaciones cubren solo la forma (OKF v0.3 §2).
- **Nadie necesita escribir un párrafo.** Si nada en tus documentos es una razón, una excepción o una historia, la parte blanda no tiene nada que contener.

## Cuándo basta con Markdown sin más

Si nadie va a leer un índice ni a ejecutar un checker, o las páginas son pocas, el Markdown sin más da lo mismo que daría OKF, sin costo. Véanse [OKF sobre Markdown sin más aporta tipos, índices y comprobaciones](../compare/okf-and-plain-markdown.md) y [Cuándo no usar OKF](when-not-to-use-okf.md).

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Usamos un solo bundle inventado de 139 archivos con 20 defectos introducidos. El checker se ejecutó dos veces. Un agente LLM se ejecutó 10 veces por sí solo y 10 veces con la salida del checker, con un nivel de razonamiento bajo, con todos los archivos pegados en su prompt y sin herramientas. Un script puntuó cada ejecución con una clave escrita antes de las ejecuciones.

Puede que un agente capaz de lanzar sus propias búsquedas encuentre las páginas no listadas; no lo probamos. En la prueba anterior, con 13 archivos, al agente no se le escapó ningún defecto estructural, así que el tamaño a partir del cual la lectura empieza a fallar depende del bundle, del modelo y de los defectos. Los 139 archivos deben tomarse como un punto, no como un umbral.

El resto de la página es razonamiento. La tabla de los tres enfoques y las dos listas de lo que decide una máquina y de lo que sigue siendo blando resumen páginas que informan de su propia evidencia, que va de `measured` a `experienced`. No hemos construido los mismos documentos como Markdown sin más, como datos estructurados por sí solos y como un bundle OKF para compararlos, así que no podemos decir cuál encuentra más errores ni cuál cuesta menos mantener. No hemos puesto a prueba las afirmaciones de las publicaciones citadas. Las leemos como un argumento procedente de otra clase de trabajo, una especificación de negocio, y no como una medición.
