---
type: Pitfall
title: Un segundo bundle para el mismo proyecto se distancia del primero si no se decide cómo se relacionan
description: Cuando un proyecto ya tiene un bundle, o un texto que funciona como tal, un segundo bundle añadido a su lado acaba sin enlaces al primero y con ID que chocan con los suyos. Quien encuentra solo uno no recibe ninguna pista del otro. En un proyecto, una comprobación de ID privados filtrados saltó en 50 archivos públicos porque los ejemplos usaban los mismos ID que el bundle privado.
tags: [adoption, scope, identifiers]
x-okfbp-nav-title: "Dos bundles para un proyecto"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/two-bundles-for-one-project.md
x-okfbp-source-sha256: "562a96e52c5522874962ffe80abcd31651465e3710381400799ec0ef065f9df2"
---

# Un segundo bundle para el mismo proyecto se distancia del primero si no se decide cómo se relacionan

Algunos proyectos acaban con dos bundles: uno con el contenido propio del proyecto y otro, añadido más tarde, para seguir su desarrollo. Si nadie decide cómo se relacionan, no se enlazan entre sí, quien encuentra uno no tiene ninguna señal de que exista el otro y los ID de uno se toman por ID del otro. Al añadir el segundo conviene decidir tres cosas: qué contiene cada uno, si se apuntan el uno al otro y cómo, y en qué se diferencian sus ID.

## Qué ocurrió

De los unos 20 bundles de proyecto que usan una misma herramienta de trazabilidad, cinco proyectos tenían un segundo conjunto de documentos junto a su bundle de desarrollo. Tres lo tenían en alguna de las formas que se describen a continuación; los otros dos se tratan al final de esta sección.

**El producto es en sí un bundle de OKF.** El repositorio público de un proyecto es un bundle: 75 archivos con un registro de cambios y algunos documentos que llevan `verified`. Cuando pasó a OKF v0.3, el registro de cambios anotó qué cambios importantes le afectaban y qué informó el validador. El bundle privado de desarrollo del proyecto, creado más tarde en una tanda, tiene 4 documentos, ningún registro de cambios y ningún `verified`, y su único cambio hecho por una persona fue una línea de una nota legal. Hay 0 enlaces entre los dos, y ninguno menciona al otro. La configuración del bundle de desarrollo dice que no se coloca nada en el repositorio, lo cual es cierto para los documentos de la herramienta pero no dice nada del bundle que es el propio repositorio.

**El repositorio es en sí un conjunto de reglas.** El repositorio de otro proyecto es un conjunto de reglas de desarrollo en prosa. Su bundle de desarrollo contiene notas extraídas de incidencias sobre cómo se aplican esas reglas. Desde que se creó el bundle, las reglas recibieron siete añadidos. El bundle recogió uno de ellos, cuando alguien trabajó en los hooks y escribió esa regla como requisito; los otros seis no aparecen en ninguna parte del bundle. Los 16 documentos del bundle no tienen ningún enlace a los archivos de reglas, y solo dos nombran de pasada un archivo de reglas, así que ninguna comprobación advirtió qué lado es más reciente.

**Artículos públicos y un bundle privado de desarrollo.** Un tercer proyecto publica una guía como bundle en un repositorio público y guarda sus requisitos, decisiones y diseños de pruebas en un bundle privado. Decidió desde el principio que el bundle público contiene solo artículos y no debe apuntar al privado. Eso tuvo dos consecuencias:

- **Ejemplos que parecen ID reales.** La herramienta tiene una comprobación que informa de los archivos públicos que nombran ID del bundle privado. Solo informa de los ID exactos que existen en el bundle, no de cualquier cadena con la misma forma. Los ejemplos de la guía usaban ID con la misma forma que los del bundle privado, un prefijo de tipo y cuatro dígitos, y muchos de esos números existen en el bundle. Sin una lista de permitidos, informó de 50 archivos públicos en cinco idiomas, y hasta donde comprobamos todos eran falsos positivos. Una lista de permitidos con cuatro ID de ejemplo lo deja en 10; los ejemplos siguen añadiendo números nuevos.
- **Pruebas que no se pueden ligar.** La herramienta no liga entre repositorios, así que los 10 archivos de pruebas del repositorio público, unas 230 pruebas, no están ligados a ningún diseño de pruebas del bundle privado.

**ID que el código ya usaba.** Otros dos proyectos mantienen su código público y su bundle privado. En uno, el repositorio ya numeraba sus propios registros de decisión con el mismo prefijo que la herramienta usa para las decisiones, y la aplicación numeraba sus preguntas con la misma forma que las preguntas abiertas de la herramienta. El bundle adoptó otro prefijo para las decisiones, y la comprobación de filtraciones se desactivó para ese bundle, con el motivo escrito como comentario en su configuración. El mismo repositorio guarda además unas 430 entradas de conocimiento del dominio en su propio formato de datos, fuera del bundle. En el otro proyecto se cambió el prefijo de las decisiones de la misma manera, los documentos dirigidos a los usuarios se quedaron en el repositorio público y la comprobación de filtraciones sigue activada.

## Qué cuesta y cómo evitarlo

- **Dos lugares que parecen completos cada uno.** Quien encuentra un bundle no tiene ninguna señal de que exista el otro. Cuando dimos a un agente LLM solo las notas antiguas, no marcó ninguna de sus 12 respuestas como posiblemente desactualizada. Con una frase en el `index.md` raíz de las notas que nombraba el otro bundle como fuente de verdad, las marcó las 12.
- **Una comprobación en la que se deja de confiar.** Si una comprobación salta 50 veces por culpa de unos ejemplos, la gente aprende a ignorarla, y una comprobación desactivada no detecta nada.
- **Una cobertura que se detiene en el límite del repositorio.** Las pruebas de un lado no se pueden ligar a los diseños del otro.

Para evitarlo:

- **Escribir qué contiene cada bundle**, en el `index.md` raíz de los dos, con una frase cada uno, y nombrar ahí el otro bundle si los dos son privados. Si uno es público y no debe nombrar el privado, la relación se escribe solo en el lado privado.
- **Hacer que los ID de ejemplo no puedan confundirse con los reales.** En el texto público, usar un prefijo que los bundles nunca vayan a usar, o una forma de número que no usen, para que la comprobación de filtraciones pueda seguir activada. En una copia, sustituir los unos 80 ID de ejemplo por un prefijo que el bundle no usa bajó la comprobación de 50 archivos a 1, y ese era un ID que se nos escapó al sustituir.
- **Elegir los prefijos del bundle después de listar los números que ya usa el código.** Antes de configurar la herramienta, buscar en el código cada forma `PREFIX-número`. Cambiar un prefijo más tarde reescribe todos los ID del bundle. Véase [Mientras los originales sigan en su sitio, apuntar a los registros citados por número en lugar de copiarlos](dont-copy-what-is-already-cited.md).
- **Si el producto es un bundle, preguntarse si hace falta el segundo.** En un proyecto cuyo repositorio ya guarda su conocimiento como bundle, un bundle de desarrollo hecho de notas aporta poco. Si se mantienen los dos, conviene enlazar las notas con los archivos de los que tratan.

En los dos primeros proyectos todavía no está resuelto: los dos bundles siguen sin enlaces entre sí, y las notas siguen junto a unas reglas que ya avanzaron.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Contamos archivos, enlaces, ID y commits en los bundles y repositorios de los cinco proyectos, y ejecutamos el validador oficial y el checker de la herramienta de trazabilidad sobre copias, aproximadamente una semana después de crearse la mayoría de los bundles de desarrollo. En ese momento, la comprobación de filtraciones informó de 35 archivos; comprobamos que los ID de los que informó eran ejemplos de la guía, y no buscamos por otros medios una filtración real entre ellos. La cifra de unas 430 entradas del dominio es un recuento de las líneas de ID de esos archivos de datos; no comparamos su contenido con el bundle.

Unas dos semanas después volvimos a medir tres partes. La afirmación del título, que dos bundles se distancian si nadie decide cómo se relacionan, sigue apoyándose en el historial de un solo proyecto: no la comparamos con un par cuya relación sí se decidiera, así que el nivel sigue siendo `experienced`.

- **El desfase, recontado.** En el proyecto cuyo repositorio es un conjunto de reglas, contamos los commits de los dos lados desde que se creó el bundle: siete añadidos a las reglas, de los que el bundle refleja uno, y 0 enlaces del bundle a los archivos de reglas. El primer recuento (cuatro añadidos, 0 cambios en el bundle) estaba desactualizado; desde entonces el bundle había recibido requisitos de hooks y resultados de pruebas.
- **Lectores, con un agente LLM como lector.** Escribimos dos pequeños bundles inventados para una herramienta, documentación actual y notas de desarrollo más antiguas, que discrepan en cuatro datos. Pedimos a un agente LLM que respondiera preguntas a partir de ellos, con y sin una frase en cada `index.md` raíz que dijera cuál es la fuente de verdad. Con los dos bundles delante, el agente dio el valor actual en 24 de 24 respuestas en las dos condiciones (6 ejecuciones cada una) y señaló la discrepancia todas las veces; bastaron los títulos. Así que lo que decíamos antes, que los lectores no saben cuál está al día, no se cumplió cuando los dos estaban a la vista. Con solo las notas delante (3 ejecuciones por condición, 4 respuestas cada una), el agente marcó como posiblemente desactualizadas 0 de 12 respuestas sin la frase, y 12 de 12 con ella.
- **La comprobación de filtraciones.** Ejecutamos el checker de la herramienta sobre copias de la guía pública y del bundle privado de tres maneras. Tal como estaba configurado, informó de 10 archivos; sin la lista de permitidos de ID de ejemplo, de 50. Sin la lista de permitidos, y después de sustituir por otro prefijo cada ID de ejemplo que también existe en el bundle, informó de 1, un ID que se nos había escapado al sustituir. El checker solo informa de los ID que existen en el bundle, así que un ejemplo con la misma forma aparece en el informe en cuanto el bundle llega a ese número.

No medimos si alguna persona, en lugar de un agente, buscó en el bundle equivocado.
