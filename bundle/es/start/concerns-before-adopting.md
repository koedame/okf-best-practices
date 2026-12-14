---
type: Concept
title: "Los cambios importantes de OKF antes de la 1.0 no afectaron a ninguna de unas 740 páginas de tres claves, los bundles mixtos se validaron y un abandono simulado mantuvo el 99,8 % de los enlaces"
description: "Las dudas que plantean los equipos antes de adoptar OKF, respondidas con recuentos. Los cambios importantes enumerados no afectaron a ninguna de unas 740 páginas que solo llevaban type, title y description, los bundles con cualquier proporción de páginas convertidas se validaron, y quitar OKF de unas 5000 páginas mantuvo funcionando el 99,8 % de los enlaces. No hemos abandonado OKF de verdad."
tags: [adoption, costs, versions, evidence]
x-okfbp-nav-title: "Dudas antes de adoptar OKF"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/concerns-before-adopting.md
x-okfbp-source-sha256: "9d32700a39fc1d50da779c51637b1b157093b609eb02a69f3dd2ecb5d2b03454"
---

# Los cambios importantes de OKF antes de la 1.0 no afectaron a ninguna de unas 740 páginas de tres claves, los bundles mixtos se validaron y un abandono simulado mantuvo el 99,8 % de los enlaces

Antes de adoptar OKF, los equipos suelen hacerse las mismas cinco preguntas. Esta página responde a cada una con lo que ya hemos contado, para que cada equipo dedique su tiempo a lo que nosotros no pudimos comprobar por él.

Nivel de evidencia: `measured` para el título: cada una de sus tres partes es un recuento, hecho una vez, sobre nuestros propios bundles. Si eso hace que una especificación 0.3 esté lista para el caso de cada lector es una valoración, y la respuesta sobre quedar atado a una herramienta es en parte argumentación. No hemos abandonado OKF; simulamos el abandono con una pasada de solo lectura sobre unas 5000 de nuestras páginas.

| Duda | Respuesta breve | Para saber más |
|---|---|---|
| La versión 0.3 no es la 1.0 | Tenemos unos 3000 archivos en ella. Las actualizaciones sí rompieron cosas; ninguno de los cambios importantes llegó a una página con solo tres claves | [Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](../versions/four-breaking-changes-in-two-upgrades.md) |
| ¿Se puede empezar con poco? | Sí. Un directorio, con la proporción de páginas convertidas que sea, y sigue siendo conforme | [Los bundles mixtos son válidos](../adopt/mixed-bundles-are-valid.md) |
| ¿Y si lo dejamos? | Los archivos siguen siendo Markdown. OKF añadió de 3 a 5 líneas por página, y una función corta las quita. En un abandono simulado, el 99,8 % de los enlaces siguió funcionando | [El frontmatter rompe las exportaciones](../adopt/frontmatter-breaks-exports.md) |
| ¿Hace falta un producto? | No. La especificación es un texto público con licencia Apache-2.0, y las comprobaciones las escribe cada equipo. Las claves de extensión propias sí pueden atar a la herramienta propia | [Hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md) |
| ¿Cuánto cuesta y qué se obtiene? | Días de migración y un checker. A cambio, una forma uniforme y un índice legible, no mejor detección de contenido desactualizado ni mejores respuestas | [Beneficios y costos](benefits-and-costs.md) |

## ¿Está lista para usarse una especificación en la versión 0.3?

Para nosotros lo ha estado. Nuestros bundles contienen unos 3000 archivos Markdown, nuestro checker cubre 11 de ellos con unos 1700 conceptos, y unos 20 bundles de proyecto, el mayor de unos 1400 documentos, usan nuestra herramienta de trazabilidad. El validador oficial informó de 0 errores en todos los bundles en que lo ejecutamos. Eso sí, nuestra experiencia es corta: la documentación principal se migró en los seis días siguientes a la decisión, y la mayoría de los bundles de proyecto tenían entre una y dos semanas cuando los contamos.

La [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) pide dos cosas para la conformidad: que el frontmatter de cada archivo `.md` se analice como un mapa YAML y que `index.md` y `log.md` sigan sus secciones (OKF v0.3 §11). Todo lo demás lo elige cada productor, así que un cambio de versión solo puede afectar a lo que se haya decidido usar ([Qué deja abierto la especificación](what-the-spec-leaves-to-you.md)).

La especificación sí rompió la compatibilidad entre versiones menores. De la v0.1 a la v0.3 enumera cuatro cambios importantes, dos en cada actualización, algo que se permite antes de la 1.0 (OKF v0.3 §12). Encontramos uno más que no figura en su lista. Los enumerados afectaron a `generated`, a `sources`, a los campos de ruta y a los niveles de confianza. Contamos a cuáles de nuestras páginas puede llegar alguno de los cinco cambios, en 37 bundles y unas 4400 páginas. Unas 740 páginas solo llevan `type`, `title` y `description`, como mucho con `tags` o claves `x-`, y no llega a ninguna. Eso incluye los dos cambios que no dependen de las claves: ninguna tiene un encabezado `# Citations` en el cuerpo, y ninguna está bajo un directorio cuyo nombre empiece por `.`. La mayoría de las páginas afectadas llevan `sources`, y casi todas están en dos bundles que escribe nuestra herramienta de trazabilidad. En un recuento anterior, unas 830 de unas 4200 páginas (el 20 %) usaban algo a lo que podían llegar los cambios de la v0.2 a la v0.3. Una página mencionaba «v0.2» en el texto y hubo que editarla a mano ([Los números de versión en el texto](../versions/version-mentions-in-prose.md)).

Cuando un cambio de versión sí afecta a las páginas, la migración consiste en editar archivos de texto. Tres de los cuatro cambios son reescrituras que puede hacer un script: renombrar una clave, pasar una lista del cuerpo al frontmatter y añadir una `/` inicial a una ruta o reescribirla como relativa a su archivo. El cuarto cambia cómo lee `verified` un consumidor y no exige ninguna edición.

Nuestra única actualización real era demasiado pequeña para comprobarlo. Un bundle de unas 75 páginas pasó de la v0.2 a la v0.3 en un único cambio de 5 archivos, y ninguno de los cuatro cambios tocó los datos de sus páginas. Por eso reconstruimos la actualización como prueba. Copiamos tres bundles escritos para la v0.3, unos 2200 documentos, reescribimos las copias al estilo de la v0.2 con un script y las volvimos a actualizar con un segundo script de unas 170 líneas. Todos los documentos quedaron idénticos al original, byte a byte, y el script no marcó ninguno para que lo revisara una persona.

Dos cosas no se recuperaron con el script. Cuando partimos del estilo de la v0.1, unos 2000 documentos volvieron con un valor provisional para el autor en `generated`, porque el estilo de la v0.1 no tiene dónde anotar al autor. Ese valor lo tiene que dar una persona. Y el cambio en el nivel de confianza no exige ninguna edición, pero se nota: en un bundle, 21 de los 36 documentos con alguna revisión bajaron de human-reviewed a unverified, y solo una nueva revisión los devuelve a su nivel.

Hay que leer la prueba con sus límites. Las copias al estilo antiguo las generó nuestro propio script, así que están más ordenadas que unos archivos escritos a mano durante meses. Los dos scripts los escribió el mismo autor. La especificación no describe el formato de citas de la v0.1, así que elegimos uno. Dos de los tres bundles los escribe una sola herramienta, y solo 4 de sus campos de ruta apuntan dentro del bundle, de modo que el cambio de rutas apenas quedó probado.

Conviene prepararse para dos cosas. Fijar `okf_version` en el índice de la raíz del bundle y hacer fallar una comprobación cuando no coincida. Y contar con que otras herramientas se queden atrás: unos diez días después de que la v0.3 dejara de ser borrador, 21 de las 25 herramientas de nuestro análisis que indicaban una versión seguían diciendo v0.2 ([La mayoría de las herramientas de OKF van por detrás](../versions/tools-lag-the-spec.md)).

## ¿Se puede empezar con un solo directorio?

Sí. Un archivo `.md` sin `type` no es un concepto, y los consumidores lo omiten (OKF v0.3 §3.2). Convertimos directorios en bundles cuando unas 360 de sus páginas aún no tenían frontmatter. Sobre una copia de 11 bundles quitamos el frontmatter de entre el 0 % y el 100 % de los conceptos, y el validador oficial informó de 0 errores en todos los casos ([Los bundles mixtos son válidos](../adopt/mixed-bundles-are-valid.md)).

Los bundles pequeños también son conformes. Doce bundles de proyecto con 4 a 11 documentos cada uno eran todos conformes. Sus costos fijos no bajaron con el tamaño: en seis de ellos, el archivo de configuración de la herramienta tenía por sí solo unas 86 líneas, y en los doce, entre el 89 % y el 96 % de los commits eran actualizaciones automáticas de la herramienta ([Cuándo no usar OKF](when-not-to-use-okf.md)). Los pasos para un directorio están en [Un primer bundle](your-first-bundle.md).

## ¿Qué pasa si lo dejamos?

Los archivos siguen siendo Markdown con un bloque YAML al principio. En nuestra migración, OKF añadió 3 líneas a cada página que ya tenía frontmatter y normalmente 5 a cada página que no lo tenía, más una línea de índice; no se borró ninguna línea del cuerpo ni se renombró ningún archivo ([Beneficios y costos](benefits-and-costs.md)).

Dejarlo supone retirar las comprobaciones que hacen cumplir las reglas propias. El frontmatter puede quedarse o quitarse: la especificación fija exactamente dónde empieza y dónde acaba (OKF v0.3 §4), así que quitarlo es una función corta. Después de quitarlo, había desaparecido de todas nuestras unas 1700 páginas salvo una que cita un ejemplo. Dejarlo tiene un costo: tres bibliotecas de Markdown de uso general lo mostraban como texto visible en todas las páginas, y como encabezado en un 40 % de ellas ([El frontmatter rompe las exportaciones](../adopt/frontmatter-breaks-exports.md)).

No hemos abandonado OKF, así que lo simulamos con una pasada de solo lectura sobre nuestros archivos: 37 bundles, unas 5000 páginas y unos 10 000 enlaces entre páginas. Quitamos el frontmatter en memoria y resolvimos cada enlace como lo hace un visor de Markdown genérico. Con esa regla, una ruta que empieza por `/` se resuelve desde la raíz del repositorio, no desde la raíz del bundle como en OKF (OKF v0.3 §6).

- Ninguna página conservó un bloque de frontmatter después de pasar la función corta.
- De unos 10 000 enlaces que se resolvían con las reglas de OKF, todos menos 17 se resolvieron al mismo archivo con la regla genérica (99,8 %). Los 17 eran los enlaces que empiezan por `/` del índice raíz de esta misma guía. Quien escriba enlaces así debe contar con reescribirlos al abandonar OKF.
- Unas 1700 páginas, todas escritas por nuestra herramienta de trazabilidad, llevan una sección que la herramienta genera entre dos líneas de comentario. Se sigue leyendo como una lista de enlaces, pero sin la herramienta nada la actualiza.

Es una simulación, no un abandono: no trasladamos los archivos a otro sistema ni los mantuvimos sin nuestras herramientas. El caso más cercano que tenemos: doce bundles pequeños dejaron de crecer el primer día. Siguieron siendo conformes y legibles, pero nada los marcaba como desactualizados, de modo que un bundle detenido parece vigente ([Los bundles que se congelaron el primer día](../adopt/bundles-that-froze-on-day-one.md)).

## ¿Hace falta un producto, y se puede quedar atado a él?

La especificación es un texto público con licencia Apache-2.0, y los archivos son Markdown y YAML ([Qué es OKF](what-is-okf.md)). La conformidad se define solo sobre los archivos (OKF v0.3 §11), así que no se necesita ningún servicio ni ninguna herramienta en concreto. Las tareas que puede asumir una herramienta están en [qué hace con OKF una herramienta de trazabilidad](what-tools-can-do-with-okf.md).

Las comprobaciones de las reglas propias las escribe cada equipo, porque la especificación no las hace cumplir ([Hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md)). El validador oficial depende de un analizador de YAML y de nada más; leímos todo su código fuente ([La mayoría de las herramientas de OKF van por detrás](../versions/tools-lag-the-spec.md)). El checker del propio bundle de esta guía, con las comprobaciones de traducción incluidas, tiene unas 720 líneas y una sola dependencia, un analizador de YAML; no registramos cuánto tardamos en escribirlo. Un checker necesita mantenimiento: con tres rondas de trabajo, uno de los nuestros pasó de tardar entre 4,0 y 4,9 segundos por ejecución a 0,11 segundos ([Acelerar el checker](../checks/make-the-checker-fast.md)).

La dependencia puede venir de las extensiones propias. Las demás herramientas de OKF deben conservar las claves `x-` ajenas, pero no las interpretan: cinco herramientas que construyen enlaces encontraron 0 de 3 relaciones guardadas solo en una clave de extensión ([Las herramientas genéricas ignoran las extensiones](../limits/generic-tools-ignore-your-extensions.md)). El significado que se pone en las claves `x-` vive en la herramienta propia, así que conviene escribir también las relaciones en el cuerpo como enlaces corrientes.

## ¿Qué hace falta y qué se obtiene?

Unas 360 páginas llevaron seis días desde la decisión, porque cada `description` se escribió después de leer la página; los lotes en sí entraron en unas 2 horas y 20 minutos. Unas 1000 fichas de referencia entraron en ocho lotes de unas 125. Una sola pasada con un script es más rápida, pero en un traslado de unos 1000 documentos dejó unas 640 descripciones de plantilla y unos 840 enlaces rotos ([Migrar un directorio cada vez](../adopt/migrate-one-directory-at-a-time.md)).

Lo que obtuvimos fue una misma forma para todas las páginas y un índice en el que se pueden consultar cosas. Lo que no: la detección de páginas desactualizadas no fue mejor que la que ya nos daba el historial de git, y un agente LLM acertó 23 de 24 con la forma de OKF y sin ella ([Beneficios y costos](benefits-and-costs.md)). Si la búsqueda ya encuentra lo que necesitan los lectores, conviene leer primero [Cuándo no usar OKF](when-not-to-use-okf.md).

## Cómo usar esta guía

Cada práctica y cada trampa indica un [nivel de evidencia](../meta/evidence-levels.md). Una página `measured` dice qué se contó y con qué tamaño, así que quizá no haga falta volver a medirlo, aunque las cifras de cada equipo serán distintas. Una página `reasoned` argumenta a partir de la especificación o de principios generales; conviene comprobarla en el entorno propio antes de fiarse de ella.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título. Cada parte es un recuento sobre nuestros propios bundles. Los cambios importantes: en 37 bundles y unas 4400 páginas, 0 de unas 740 páginas con solo las tres claves llevan algo sobre lo que actúen los cinco cambios. Para cuatro de los cinco cambios eso se deduce de las claves, así que el recuento solo añade que ninguna de esas páginas usa un encabezado antiguo en el cuerpo ni un directorio oculto. Los bundles mixtos: sobre una copia de 11 bundles, el validador oficial informó de 0 errores con cualquier proporción de páginas convertidas, del 0 % al 100 %. El abandono: en unas 5000 páginas de 37 bundles, no quedó frontmatter después de quitarlo, y el 99,8 % de unos 10 000 enlaces se resolvió al mismo archivo con las reglas de Markdown genéricas.

Qué más se midió: las líneas que añadió OKF y el efecto de quitarlas; el análisis de herramientas; las 0 de 3 relaciones; los tiempos de migración; las 23 de 24 respuestas; y las líneas y las dependencias del checker de esta guía. También se midió el recorrido de ida y vuelta desde las copias al estilo antiguo hasta la v0.3, sobre copias que hicimos nosotros. Cada uno es el recuento de un equipo, hecho una vez.

Lo vivido (`experienced`), sin contar: que el formato aguantó a nuestra escala durante unas pocas semanas de uso, y nuestra única actualización real, un bundle de unas 75 páginas que se pasó de versión en un solo cambio de 5 archivos. Que un cambio no llegue a una página no equivale a leer cada página después de una actualización, y eso solo lo hicimos una vez.

Lo razonado (`reasoned`): que una especificación 0.3 está lista para el caso de cada lector; que un script migra archivos escritos a mano para una versión anterior con la misma limpieza con que migró nuestras copias; que dejar OKF supone retirar las comprobaciones propias, y que nada fuera de las extensiones propias ata a una herramienta. Otras herramientas han leído nuestros archivos (dos validadores, ocho herramientas en la prueba de extensiones), pero no hemos abandonado OKF ni hemos mantenido un bundle con otra herramienta.
