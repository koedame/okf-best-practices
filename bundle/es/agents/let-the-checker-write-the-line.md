---
type: Practice
title: "Un agente LLM corrigió 60 problemas informados solo a partir de sus nombres en 8 de 8 ejecuciones, así que imprimir la línea exacta no aportó nada en esta configuración"
description: "Durante una migración, los agentes escribieron desde la base equivocada 10 de 11 rutas de superseded_by, y ninguna de 16 después de que nuestro checker imprimiera la línea que había que escribir. En una prueba en la que un agente corregía 60 problemas informados en una sola pasada, los nombres solos no dejaron ninguno sin corregir en 8 de 8 ejecuciones, igual que las líneas impresas. Seguimos imprimiendo la línea, por experiencia."
tags: [agents, checks, index]
x-okfbp-nav-title: "El checker imprime la línea a añadir"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-the-checker-write-the-line.md
x-okfbp-source-sha256: "934b87234c5106de35af23f158105d46796c27b0fa375d8e619e98dd6bbcf140"
---

# Un agente LLM corrigió 60 problemas informados solo a partir de sus nombres en 8 de 8 ejecuciones, así que imprimir la línea exacta no aportó nada en esta configuración

Cuando un agente se equivoca en la forma de una página OKF, hacemos que el checker imprima la línea ya corregida. Una regla escrita no siempre se lee en el momento en que hace falta; la salida del checker, en cambio, la tiene el agente delante justo cuando se equivoca.

**Lo que medimos es acotado, y no mostró la ventaja:** un solo modelo de agente que corregía problemas que había informado un checker, en bundles sintéticos, con 8 ejecuciones por configuración. Con solo los nombres de los problemas, los corrigió todos, así que a la línea impresa no le quedaba nada que mejorar. La razón para imprimir la línea se apoya en lo que ocurrió durante nuestra migración, descrito más abajo, y en un razonamiento.

## Qué ocurrió

Muchas de nuestras páginas las escriben agentes, y los errores que cometían con la forma OKF eran pequeños y se repetían:

- **Faltaba la línea en el índice.** La página estaba escrita, pero ningún `index.md` la incluía, así que no había forma de llegar a ella.
- **El nombre de tipo no estaba en nuestro vocabulario.** La especificación acepta cualquier valor de `type` (OKF v0.3 §4.1). Nosotros mantenemos una lista corta y fija, y los agentes escribían valores que no estaban en ella.
- **La ruta relativa partía de la base equivocada.** El campo de ruta se escribía desde la raíz del bundle y no desde el directorio de la propia página.

En el tercero es fácil equivocarse. Una ruta que no empieza por `/` se resuelve desde el directorio del archivo que la contiene, y una ruta que empieza por `/` se resuelve desde la raíz del bundle (OKF v0.3 §6). En la v0.2, una ruta sin `/` inicial en un campo de ruta se leía desde la raíz del bundle, así que los ejemplos antiguos enseñan el hábito equivocado (OKF v0.3 §13.1). Antes de que nuestro checker imprimiera la ruta corregida, 10 de los 11 valores de `superseded_by` de nuestros registros de decisión estaban escritos desde la base equivocada, en cuatro trabajos distintos. Después, ninguno de los 16 valores lo estaba.

Con reglas escritas no bastó para evitar estos errores, porque un agente no lee todas las reglas en todas las situaciones.

## Qué hicimos

Hicimos que cada comprobación imprimiera qué hay que escribir, y no solo qué está mal.

Para una página que no aparece en ningún índice, el checker sube desde la página hacia la raíz del bundle, toma el primer `index.md` que encuentra e imprime la línea que hay que añadir en el formato del índice (OKF v0.3 §8), construida con el `title` y la `description` de la página:

```text
unreachable: guides/rotate-keys.md is not listed in any index.
  add this line to guides/index.md:
  * [Rotate signing keys](rotate-keys.md) - Replace the signing key and revoke the old one without downtime.
```

Para un `superseded_by` escrito desde la base equivocada, imprime la ruta tal como debería escribirse desde el directorio de la página (`superseded_by` es un campo de ruta, OKF v0.3 §6.2):

```text
superseded_by: decisions/0042-queue.md points to "decisions/0057-queue.md",
  which resolves to decisions/decisions/0057-queue.md (not found).
  write: superseded_by: 0057-queue.md
```

Ante un tipo fuera del vocabulario, falla, enumera los valores permitidos e indica dónde añadir uno nuevo si el tipo nuevo es intencionado.

La página de referencia que explica a quien escribe cómo pasar estas comprobaciones es breve: una tabla con el mismo contenido que los mensajes del checker. Mantenemos las dos cosas al día a mano: una nota junto a la lista de tipos pide cambiar la tabla en el mismo commit. Nada comprueba que coincidan, así que pueden desfasarse.

## Qué costó y cuándo no ayuda

El checker tiene que saber lo suficiente para escribir la línea. Imprimir una línea de índice exige `title` y `description` en cada página, y esto funciona solo porque exigimos ambos (véase [Exigir tres claves](../frontmatter/require-three-keys.md)).

Ayuda solo donde la corrección es mecánica. Un checker puede imprimir la línea de índice, pero no puede escribir una buena `description`; para eso hace falta que alguien lea la página (véase [Escribir las descripciones después de leer](../frontmatter/write-descriptions-by-reading.md)). No conviene dejar que una corrección impresa ocupe el lugar de una decisión. Si la respuesta correcta depende de lo que significa la página, el checker debe decir qué está mal y detenerse ahí.

La misma idea se aplica a la comprobación del índice en su conjunto; véase [Todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md).

## Qué mostró una prueba

Primero intentamos que los agentes cometieran los errores. Un agente añadía a un bundle pequeño, que contenía un ejemplo antiguo escrito desde la base equivocada, una decisión que sustituye a otra anterior y una guía práctica. Se ejecutaron seis configuraciones, cinco veces cada una: con el archivo de reglas citado en la tarea o sin él, y sin checker, con un checker que nombra el problema o con uno que imprime la línea. En las 30 ejecuciones no faltó ninguna línea de índice, ningún tipo quedó fuera del vocabulario y ninguna ruta se escribió desde la base equivocada. Los agentes copiaron la forma de las páginas vecinas.

Así que probamos el paso posterior al error. Un agente recibía un bundle migrado y el informe del checker, y tenía que corregirlo todo en una sola pasada, sin volver a ejecutar el checker. Hicimos la tarea más difícil tres veces mientras el informe solo daba nombres, con tres ejecuciones en cada paso, hasta que tuvo unas 100 páginas en carpetas de cuatro niveles de profundidad. Tenía 60 problemas: 20 páginas que faltaban en un índice, 20 tipos fuera del vocabulario y 20 rutas de `superseded_by` rotas de cuatro maneras distintas. Aun así, los nombres solos no dejaron ningún problema sin corregir. Después, la prueba principal se ejecutó ocho veces por informe:

| Informe del checker | Problemas restantes (de 480) | Ejecuciones con alguno restante | Llamadas a herramientas por ejecución, media |
|---|---|---|---|
| Nombra el problema | 0 | 0 de 8 | 3,6 |
| Imprime la línea o el valor que hay que escribir | 0 | 0 de 8 | 3,0 |

En la mayoría de las ejecuciones, el agente dedujo la regla que había detrás de cada clase de problema y escribió un script breve que los corrigió todos, en unos 20 segundos. En esta configuración bastó con nombrar el problema. Nuestros propios errores ocurrieron en otro lugar: mientras los agentes pasaban registros antiguos a la forma nueva, con ejemplos antiguos cerca y sin ejecutar el checker entre medias.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título: 16 ejecuciones, ocho por informe, puntuadas por un script frente a una clave escrita antes de las ejecuciones, después de nueve ejecuciones para ajustar la dificultad que no contamos. El consejo de imprimir la línea sigue siendo experiencia. Los errores aparecieron mientras los agentes escribían páginas, y las correcciones impresas las construimos para responder a ellos. Un error se pudo contar antes y después: los `superseded_by` escritos desde la base equivocada pasaron de 10 de 11 valores a ninguno de 16. Los 10 salieron de cuatro trabajos durante una misma migración, y después solo se escribió a mano un valor, así que esto muestra que el error dejó de producirse, no cuánto lo redujo la línea impresa. La comprobación del índice imprimió su línea desde el primer día, así que no hay un periodo anterior con el que comparar. Desde entonces, 4 páginas han llegado a la rama principal sin línea de índice en un bundle que tenía índice, y 3 de ellas se corrigieron en menos de un minuto. Los nombres de tipo fuera del vocabulario nunca llegaron a la rama principal, así que no podemos contarlos. En los dos días de registros de pruebas que conservamos, 29 de los 30 fallos que informó el checker fueron desfases de huella digital, y cada mensaje incluía el comando que había que ejecutar. Las pruebas usaron un solo modelo de agente con un nivel de razonamiento bajo, y un agente más fuerte o más débil puede comportarse de otra manera. En otros casos las cifras pueden ser distintas.
