---
type: Pitfall
title: "Dos bundles para un proyecto: cuando sus nombres no decían cuál era el actual, un agente LLM dio solo el valor actual en 8 de 80 respuestas, y en 80 de 80 después de que una frase lo dijera"
description: En bundles inventados cuyos nombres no distinguían el antiguo del actual, un agente LLM que leía los dos dio solo el valor actual en 8 de 80 respuestas, y en 80 de 80 con una frase en cada index.md raíz que nombraba la fuente de verdad. Cuando leía solo el más antiguo, marcó 0 de 40 respuestas como posiblemente desactualizadas, y 40 de 40 con la frase. En un proyecto real, 6 de 7 reglas posteriores nunca llegaron al segundo bundle.
tags: [adoption, scope, identifiers]
x-okfbp-nav-title: "Dos bundles para un proyecto"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/two-bundles-for-one-project.md
x-okfbp-source-sha256: "4a00bf0388d27361337386a0564945da7d9318920883c5d0a0dc9e1a5163c443"
---

# Dos bundles para un proyecto: cuando sus nombres no decían cuál era el actual, un agente LLM dio solo el valor actual en 8 de 80 respuestas, y en 80 de 80 después de que una frase lo dijera

Algunos proyectos acaban con dos bundles: uno con el contenido propio del proyecto y otro, añadido más tarde, para seguir su desarrollo. Si nadie decide cómo se relacionan, no se enlazan entre sí, quien encuentra uno no tiene ninguna señal de que exista el otro y los ID de uno se toman por ID del otro. Al añadir el segundo conviene decidir tres cosas: qué contiene cada uno, si se apuntan el uno al otro y cómo, y en qué se diferencian sus ID.

Nivel de evidencia: `measured` para el título, con bundles inventados y un agente LLM como lector. La comprobación de filtraciones de abajo se midió sobre copias. Que dos bundles se distancian con el tiempo es nuestra experiencia en un proyecto: no lo comparamos con un par cuya relación sí se decidiera.

## Qué ocurrió

De los unos 20 bundles de proyecto que usan una misma herramienta de trazabilidad, cinco proyectos tenían un segundo conjunto de documentos junto a su bundle de desarrollo. Tres lo tenían en alguna de las formas que se describen a continuación; los otros dos se tratan al final de esta sección.

**El producto es en sí un bundle de OKF.** El repositorio público de un proyecto es un bundle: 75 archivos con un registro de cambios y algunos documentos que llevan `verified`. Cuando pasó a OKF v0.3, el registro de cambios anotó qué cambios importantes le afectaban y qué informó el validador. El bundle privado de desarrollo del proyecto, creado más tarde en una tanda, tiene 4 documentos, ningún registro de cambios y ningún `verified`, y su único cambio hecho por una persona fue una línea de una nota legal. Hay 0 enlaces entre los dos, y ninguno menciona al otro. La configuración del bundle de desarrollo dice que no se coloca nada en el repositorio, lo cual es cierto para los documentos de la herramienta pero no dice nada del bundle que es el propio repositorio.

**El repositorio es en sí un conjunto de reglas.** El repositorio de otro proyecto es un conjunto de reglas de desarrollo en prosa. Su bundle de desarrollo contiene notas extraídas de incidencias sobre cómo se aplican esas reglas. Desde que se creó el bundle, las reglas recibieron siete añadidos. El bundle recogió uno de ellos, cuando alguien trabajó en los hooks y escribió esa regla como requisito; los otros seis no aparecen en ninguna parte del bundle. Los 16 documentos del bundle no tienen ningún enlace a los archivos de reglas, y solo dos nombran de pasada un archivo de reglas, así que ninguna comprobación advirtió qué lado es más reciente.

**Artículos públicos y un bundle privado de desarrollo.** Un tercer proyecto publica una guía como bundle en un repositorio público y guarda sus requisitos, decisiones y diseños de pruebas en un bundle privado. Decidió desde el principio que el bundle público contiene solo artículos y no debe apuntar al privado. Eso tuvo dos consecuencias:

- **Ejemplos que parecen ID reales.** La herramienta tiene una comprobación que informa de los archivos públicos que nombran ID del bundle privado. Solo informa de los ID exactos que existen en el bundle, no de cualquier cadena con la misma forma. Los ejemplos de la guía usaban ID con la misma forma que los del bundle privado, un prefijo de tipo y cuatro dígitos, y muchos de esos números existen en el bundle. Sin una lista de permitidos, informó de 50 archivos públicos en cinco idiomas, y hasta donde comprobamos todos eran falsos positivos. Una lista de permitidos con cuatro ID de ejemplo lo deja en 10; los ejemplos siguen añadiendo números nuevos.
- **Pruebas que no se pueden ligar.** La herramienta no liga entre repositorios, así que los 10 archivos de pruebas del repositorio público, unas 230 pruebas, no están ligados a ningún diseño de pruebas del bundle privado.

**ID que el código ya usaba.** Otros dos proyectos mantienen su código público y su bundle privado. En uno, el repositorio ya numeraba sus propios registros de decisión con el mismo prefijo que la herramienta usa para las decisiones, y la aplicación numeraba sus preguntas con la misma forma que las preguntas abiertas de la herramienta. El bundle adoptó otro prefijo para las decisiones, y la comprobación de filtraciones se desactivó para ese bundle, con el motivo escrito como comentario en su configuración. El mismo repositorio guarda además unas 430 entradas de conocimiento del dominio en su propio formato de datos, fuera del bundle. En el otro proyecto se cambió el prefijo de las decisiones de la misma manera, los documentos dirigidos a los usuarios se quedaron en el repositorio público y la comprobación de filtraciones sigue activada.

## Qué cuesta y cómo evitarlo

- **Dos lugares que parecen completos cada uno.** Quien encuentra un bundle no tiene ninguna señal de que exista el otro. Cuando dimos a un agente LLM solo el bundle más antiguo, marcó 0 de 40 respuestas como posiblemente desactualizadas. Con una frase en el `index.md` raíz de ese bundle que nombraba el otro como fuente de verdad, las marcó las 40.
- **Dos bundles que no se pueden distinguir.** Cuando los nombres de los dos bundles parecían actuales, un agente que leía los dos dio los dos valores, o adivinó uno, en cada dato en que discrepaban. Bastó una frase en cada `index.md` raíz que dijera cuál es la fuente de verdad para que diera el valor actual todas las veces.
- **Una comprobación en la que se deja de confiar.** Si una comprobación salta 50 veces por culpa de unos ejemplos, la gente aprende a ignorarla, y una comprobación desactivada no detecta nada.
- **Una cobertura que se detiene en el límite del repositorio.** Las pruebas de un lado no se pueden ligar a los diseños del otro.

Para evitarlo:

- **Escribir qué contiene cada bundle**, en el `index.md` raíz de los dos, con una frase cada uno, y nombrar ahí el otro bundle si los dos son privados. Si uno es público y no debe nombrar el privado, la relación se escribe solo en el lado privado.
- **Hacer que los ID de ejemplo no puedan confundirse con los reales.** En el texto público, usar un prefijo que los bundles nunca vayan a usar, o una forma de número que no usen, para que la comprobación de filtraciones pueda seguir activada. En una copia, sustituir los unos 80 ID de ejemplo por un prefijo que el bundle no usa bajó la comprobación de 50 archivos a 1, y ese era un ID que se nos escapó al sustituir.
- **Elegir los prefijos del bundle después de listar los números que ya usa el código.** Antes de configurar la herramienta, buscar en el código cada forma `PREFIX-número`. Cambiar un prefijo más tarde reescribe todos los ID del bundle. Véase [Mientras los originales sigan en su sitio, apuntar a los registros citados por número en lugar de copiarlos](dont-copy-what-is-already-cited.md).
- **Si el producto es un bundle, preguntarse si hace falta el segundo.** En un proyecto cuyo repositorio ya guarda su conocimiento como bundle, un bundle de desarrollo hecho de notas aporta poco. Si se mantienen los dos, conviene enlazar las notas con los archivos de los que tratan.

En los dos primeros proyectos todavía no está resuelto: los dos bundles siguen sin enlaces entre sí, y las notas siguen junto a unas reglas que ya avanzaron.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Escribimos dos pequeños bundles inventados para un servicio de facturación, `docs/` y `handbook/`, con nombres que no decían cuál era más antiguo. Discrepaban en ocho datos, y cada uno tenía un dato que al otro le faltaba. Un agente LLM sin herramientas respondió diez preguntas a partir del texto, y un script puntuó las respuestas con una clave escrita de antemano. Antes de las ejecuciones principales probamos tres veces la versión sin frase de relación y no obtuvimos ninguna respuesta que diera solo el valor actual, así que la tarea era lo bastante difícil para mostrar una diferencia.

| Qué leyó el agente | Ejecuciones | Respuestas que dieron solo el valor actual | Respuestas marcadas con «no se puede saber cuál es el actual» |
|---|---|---|---|
| Los dos bundles, sin frase | 10 | 8 de 80 | 80 de 80 |
| Los dos bundles, con una frase en cada `index.md` raíz | 10 | 80 de 80 | 0 de 80 |

Las 8 salieron de una sola ejecución, que eligió un valor y aun así marcó todas las respuestas como inseguras. En las dos condiciones se respondieron bien los datos que solo estaban en un bundle, 20 de 20. Con solo `handbook/` delante, el agente marcó como posiblemente desactualizadas 0 de 40 respuestas sin la frase y 40 de 40 con ella (5 ejecuciones cada una). Es un agente, con material inventado y 30 ejecuciones; una persona, o unos bundles cuyos nombres dicen cuál es cuál, pueden hacerlo mejor.

El resto de la página es experiencia vivida, con algunos recuentos. Contamos archivos, enlaces, ID y commits en los bundles y repositorios de los cinco proyectos, y ejecutamos el validador oficial y el checker de la herramienta de trazabilidad sobre copias, aproximadamente una semana después de crearse la mayoría de los bundles de desarrollo. En ese momento, la comprobación de filtraciones informó de 35 archivos; comprobamos que los ID de los que informó eran ejemplos de la guía, y no buscamos por otros medios una filtración real entre ellos. La cifra de unas 430 entradas del dominio es un recuento de las líneas de ID de esos archivos de datos; no comparamos su contenido con el bundle.

Unas dos semanas después volvimos a medir tres partes. La afirmación de que dos bundles se distancian si nadie decide cómo se relacionan sigue apoyándose en el historial de un solo proyecto. No la comparamos con un par cuya relación sí se decidiera, así que sigue siendo experiencia.

- **El desfase, recontado.** En el proyecto cuyo repositorio es un conjunto de reglas, contamos los commits de los dos lados desde que se creó el bundle: siete añadidos a las reglas, de los que el bundle refleja uno, y 0 enlaces del bundle a los archivos de reglas. El primer recuento (cuatro añadidos, 0 cambios en el bundle) estaba desactualizado; desde entonces el bundle había recibido requisitos de hooks y resultados de pruebas.
- **Lectores, cuando los nombres dicen cuál es cuál.** En una prueba anterior, los dos bundles inventados se llamaban documentación y notas de desarrollo, y discrepaban en cuatro datos. Con los dos delante, el agente dio el valor actual en 24 de 24 respuestas con la frase y sin ella (6 ejecuciones cada una); bastaron los títulos. Con solo las notas (3 ejecuciones por condición), marcó como posiblemente desactualizadas 0 de 12 respuestas sin la frase, y 12 de 12 con ella. La prueba de la tabla de arriba quitó la pista de los nombres.
- **La comprobación de filtraciones.** Ejecutamos el checker de la herramienta sobre copias de la guía pública y del bundle privado de tres maneras. Tal como estaba configurado, informó de 10 archivos; sin la lista de permitidos de ID de ejemplo, de 50. Sin la lista de permitidos, y después de sustituir por otro prefijo cada ID de ejemplo que también existe en el bundle, informó de 1, un ID que se nos había escapado al sustituir. El checker solo informa de los ID que existen en el bundle, así que un ejemplo con la misma forma aparece en el informe en cuanto el bundle llega a ese número.

No medimos si alguna persona, en lugar de un agente, buscó en el bundle equivocado.
