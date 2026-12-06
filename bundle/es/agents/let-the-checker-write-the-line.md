---
type: Practice
title: "Que el checker imprima la línea exacta que hay que añadir"
description: "Los agentes que escribían páginas OKF olvidaban líneas del índice, usaban nombres de tipo fuera de nuestro vocabulario y escribían rutas relativas desde la base equivocada. Nuestro checker imprime él mismo la línea que falta, de modo que la corrección es una copia y no un juicio."
tags: [agents, checks, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-the-checker-write-the-line.md
x-okfbp-source-sha256: "98bf522170edc9b56c7b0555080314d8f5ddd86eb261d8ae9081bd225e6d9404"
---

# Que el checker imprima la línea exacta que hay que añadir

Cuando un agente se equivoca en la forma de una página OKF, la corrección más fiable es un checker que imprima la línea corregida. Una regla escrita no siempre se lee en el momento en que importa; la salida del checker, en cambio, está delante del agente justo cuando se equivoca.

## Qué ocurrió

Los agentes escriben muchas de nuestras páginas. Los errores que cometieron con la forma OKF fueron pequeños y repetidos:

- **Una línea de índice ausente.** La página estaba escrita, pero ningún `index.md` la incluía, así que no había forma de llegar a ella.
- **Un nombre de tipo fuera de nuestro vocabulario.** La especificación acepta cualquier valor de `type` (OKF v0.3 §4.1). Nosotros mantenemos una lista corta y fija, y los agentes escribían valores que no estaban en ella.
- **Una ruta relativa desde la base equivocada.** Un campo de ruta escrito desde la raíz del bundle en lugar de desde el directorio de la propia página.

En el tercero es fácil equivocarse. Una ruta que no empieza por `/` se resuelve desde el directorio del archivo que la contiene, y una ruta que empieza por `/` se resuelve desde la raíz del bundle (OKF v0.3 §6). En la v0.2, una ruta sin `/` inicial en un campo de ruta se leía desde la raíz del bundle, así que los ejemplos antiguos enseñan el hábito equivocado (OKF v0.3 §13.1).

Las reglas escritas por sí solas no evitaron estos errores: un agente no lee todas las reglas en todas las situaciones.

## Qué hicimos

Hicimos que cada comprobación imprima qué hay que escribir, no solo qué está mal.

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

La breve página de referencia que explica a quien escribe cómo superar estas comprobaciones es una tabla con el mismo contenido que los mensajes del checker, para que la página y el checker no puedan enseñar cosas distintas.

## Qué costó y cuándo no ayuda

El checker tiene que saber lo suficiente para escribir la línea. Imprimir una línea de índice exige `title` y `description` en cada página, y esto funciona solo porque exigimos ambos (véase [Exigir tres claves](../frontmatter/require-three-keys.md)).

Ayuda solo donde la corrección es mecánica. Un checker puede imprimir la línea de índice, pero no puede escribir una buena `description`; para eso hace falta que alguien lea la página (véase [Escribir las descripciones después de leer](../frontmatter/write-descriptions-by-reading.md)). No conviene dejar que una corrección impresa ocupe el lugar de una decisión. Si la respuesta correcta depende de lo que significa la página, el checker debe decir qué está mal y detenerse ahí.

La misma idea se aplica a la comprobación del índice en su conjunto; véase [Todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Los errores ocurrieron mientras los agentes escribían páginas, y construimos las correcciones impresas como respuesta. No contamos los errores antes y después, así que no podemos decir cuánto los redujeron las líneas impresas.
