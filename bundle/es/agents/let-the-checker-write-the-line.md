---
type: Practice
title: "Que el checker imprima la línea exacta que hay que añadir"
description: "Los agentes que escribían páginas OKF olvidaban líneas del índice, usaban nombres de tipo fuera de nuestro vocabulario y escribían rutas relativas desde la base equivocada. Nuestro checker imprime él mismo la línea que falta, de modo que la corrección es una copia y no un juicio."
tags: [agents, checks, index]
x-okfbp-nav-title: "El checker imprime la línea a añadir"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-the-checker-write-the-line.md
x-okfbp-source-sha256: "377e939b364319dec577c21d718204a507457cc4e52c96b8aae9a085f6ce41fe"
---

# Que el checker imprima la línea exacta que hay que añadir

Cuando un agente se equivoca en la forma de una página OKF, lo más fiable para corregirlo es un checker que imprima la línea ya corregida. Una regla escrita no siempre se lee en el momento en que hace falta; la salida del checker, en cambio, la tiene el agente delante justo cuando se equivoca.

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

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Los errores aparecieron mientras los agentes escribían páginas, y las correcciones impresas las construimos para responder a ellos. Un error se pudo contar antes y después: los `superseded_by` escritos desde la base equivocada pasaron de 10 de 11 valores a ninguno de 16. Los 10 salieron de cuatro trabajos durante una misma migración, y después solo se escribió a mano un valor, así que esto muestra que el error dejó de producirse, no cuánto lo redujo la línea impresa. La comprobación del índice imprimió su línea desde el primer día, así que no hay un periodo anterior con el que comparar. Desde entonces, 4 páginas han llegado a la rama principal sin línea de índice en un bundle que tenía índice, y 3 de ellas se corrigieron en menos de un minuto. Los nombres de tipo fuera del vocabulario nunca llegaron a la rama principal, así que no podemos contarlos. En los dos días de registros de pruebas que conservamos, 29 de los 30 fallos que informó el checker fueron desfases de huella digital, y cada mensaje incluía el comando que había que ejecutar.

También intentamos reproducir los errores en una prueba pequeña, y no lo conseguimos. Un agente añadía a un bundle pequeño una decisión que sustituye a otra anterior y una guía práctica. El bundle contenía un ejemplo antiguo escrito desde la base equivocada. Se ejecutaron seis configuraciones, cinco veces cada una: con el archivo de reglas citado en la tarea o sin él, y sin checker, con un checker que nombra el problema o con un checker que imprime la línea. En las 30 ejecuciones no faltó ninguna línea de índice, ningún tipo quedó fuera del vocabulario y ninguna ruta se escribió desde la base equivocada. Los agentes copiaron la forma de las páginas vecinas. Así que la prueba no pudo comparar una línea impresa con un problema nombrado. Nuestros errores ocurrieron al pasar registros antiguos a la forma nueva, cuando los ejemplos cercanos eran los antiguos. En otros casos las cifras pueden ser distintas.
