---
type: Practice
title: "Convertir una frase repetida en clave cuando una comprobación vaya a leerla, y contar clases de claves, no una proporción"
description: "Escribir un hecho primero en el cuerpo y darle una clave de frontmatter solo cuando la misma frase se repite y una comprobación va a leerla. En tres bundles con unas dos semanas de historial, la proporción de elementos que lee una comprobación se mantuvo estable o bajó, mientras que las clases de claves que lee aumentaron entre 3 y 10. Contar las clases, dejar el motivo en el cuerpo y contar con un salto en bloque si se añade estructura a páginas que ya existen."
tags: [frontmatter, checks, history, migration]
x-okfbp-nav-title: "Convertir en clave más adelante"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/promote-a-repeated-phrase-to-a-key-later.md
x-okfbp-source-sha256: "d41bac321aac0df10fd752f8115572bcdf7cebe6c96a3057c2eb5dddcdd6f7de"
---

# Convertir una frase repetida en clave cuando una comprobación vaya a leerla, y contar clases de claves, no una proporción

No hace falta decidir todas las claves el primer día. Un hecho se escribe primero en el cuerpo. Cuando la misma frase se repite en varias páginas y una comprobación podría leerla, se le da una clave de frontmatter y se hace que la comprobación la lea. El rango de lo que decide un programa crece así una clave cada vez. Medimos hasta dónde creció en nuestro propio historial: la proporción de elementos que lee una comprobación no subió, y las clases de claves que lee sí.

## Qué medimos

Reproducimos el historial de git de tres bundles construidos como OKF desde el principio, de nuestro árbol de documentación completo y del código de nuestra herramienta de comprobación. Para cada día, o cada mes en el caso del árbol grande, leímos el bundle tal como estaba en el último commit de ese periodo y dividimos los elementos de cada documento en tres grupos.

- **Leídos por una comprobación (S):** las claves de frontmatter que empiezan por el prefijo de la herramienta o que define la especificación (`type`, `title`, `description`, `status`, `generated`, `verified`, `sources`, `superseded_by`), más el número de enlaces.
- **Estructura que ninguna comprobación lee (F):** cualquier otra clave de frontmatter, como unas `tags` libres.
- **Líneas de cuerpo repetidas (B):** líneas de la forma `Label: value` cuya etiqueta aparece en 3 o más documentos. Son las candidatas a convertirse en clave.

La proporción es D = S ÷ (S + F + B). También contamos las clases de claves que lee una comprobación, es decir, nombres de clave distintos.

| Bundle | Documentos | Proporción D | Clases de claves que lee una comprobación |
|---|---|---|---|
| Documentos de diseño de bibliotecas | 90 → 225 | 1,000 → 0,968 | 14 → 24 |
| Documentos de diseño de aplicaciones | 39 → 213 | 0,991 → 0,896 | 12 → 15 |
| Nuestros registros de diseño | 247 → 375 | 0,918 → 0,919 | 15 → 24 |

La proporción no subió. En los dos primeros bundles bajó, porque el número de documentos se multiplicó por entre 2,5 y 5,5 y las líneas de cuerpo repetidas crecieron más rápido que las claves (0 → 97 y 3 → 295 líneas). Además queda atascada cerca de 1 desde el principio: cada documento lleva un ID, una huella digital y enlaces, y eso domina el recuento. Una proporción no puede mostrar que un límite se mueva.

Las clases de claves sí se movieron. El código de la herramienta nombraba 8 claves al principio y 44 unas dos semanas y media después, y su tabla de clases de hallazgos pasó de 43 a 113 en unos 11 días. En un bundle, 8 clases de claves nuevas aparecieron por primera vez a lo largo de 5 días, y en otro, 10 a lo largo de 4 días. Ningún día de estos tres bundles reescribió todos los documentos: una clave aparece en los documentos que la necesitan.

## Qué hicimos

1. **Escribir los primeros casos en el cuerpo, como una línea con etiqueta.** `Priority: must` se puede contar. Un párrafo con el mismo contenido, no.
2. **Contar las etiquetas que se repiten.** Una etiqueta que aparece en 3 o más documentos es una candidata. Se omiten los bloques de código y las secciones que escribe una herramienta.
3. **Convertir en clave solo cuando una comprobación vaya a leerla.** Preguntarse qué hará un programa con la clave: compararla, seguirla o contarla. Si la respuesta es nada, su sitio es el cuerpo. Véase [qué pasa al frontmatter y qué se queda en el cuerpo](what-moves-to-frontmatter-and-what-stays-in-the-body.md).
4. **Convertir el hecho en clave y conservar el motivo.** El único caso que pudimos confirmar en el historial es una clave que marca un diseño como poco detallado a propósito. La sección del cuerpo «por qué este diseño es poco detallado» aparece en los mismos 25 documentos, una a una, y ambas aparecieron por primera vez el mismo día. El motivo se queda en el cuerpo. La comprobación lee solo que el diseño es poco detallado.
5. **Enseñársela a la comprobación en el mismo cambio.** Una clave que ninguna comprobación lee es un adorno. Añadir juntas la clave, la comprobación y la regla para las páginas antiguas, como en [Añadir las claves de OKF sobre el frontmatter que ya existe](add-keys-without-breaking-existing-ones.md).
6. **Dejar que el historial feche la conversión.** El primer commit que contiene un nombre de clave es el momento en que se convirtió. Este comando lo encuentra:

```sh
git log -S'x-acme-coarse' --format=%ad --date=short -- bundle | tail -1
```

## Dónde detenerse

**No apuntar a una proporción más alta.** Convertirlo todo en claves sube la proporción y le quita al cuerpo su flexibilidad. Medir adónde se movió el límite, no a qué distancia está de 1.

Conviene detenerse cuando una clave presenta cualquiera de estas señales.

- Ninguna comprobación la lee.
- Solo unas pocas páginas la rellenan. En nuestros registros de diseño, 9 de unos 670 requisitos llevan un escenario de calidad, aunque la clave existe para todos.
- Sirve de sustituto de un motivo o de una excepción. Esos se quedan en prosa.
- Sus valores cambian de una página a otra, así que un programa no puede compararlos.

## Cómo medir el movimiento en el propio historial

1. Elegir un intervalo: un día para un bundle con unas pocas semanas de historial, un mes para uno con años.
2. Para cada intervalo, leer el bundle tal como estaba en el último commit del intervalo. `git rev-list -1 --before=<date> <branch>` lo da.
3. Por documento, contar los tres grupos de arriba. Contar las clases de claves que lee una comprobación.
4. Representar en una gráfica las clases de claves y la primera fecha de cada clave junto a la proporción. Una proporción plana mientras las clases crecen es un límite que se movió.
5. Buscar saltos. Un día en que el número de documentos con frontmatter sube de golpe en varios cientos es una conversión en bloque, no una conversión gradual.

## En qué se diferencia de las demás páginas

La página sobre [qué pasa al frontmatter y qué se queda en el cuerpo](what-moves-to-frontmatter-and-what-stays-in-the-body.md) describe un reparto en un momento dado: qué valores compara una herramienta y cuáles sopesa quien lee. Esta página trata de mover ese reparto más adelante y de ver cómo se mueve en el historial.

Con datos estructurados a secas, el esquema se fija antes del primer documento, así que comprueba más desde el principio y cuesta primero un esquema. [Lo que comprueba una máquina y lo que queda en prosa](../start/what-a-machine-checks-and-what-stays-prose.md) expone los argumentos a su favor. Empezar desde la prosa no necesita esquema, y una clave se puede añadir cuando una comprobación la necesita. El precio es que las páginas antiguas deben migrarse. No construimos los mismos documentos de la otra manera, así que no podemos decir cuál cuesta menos en conjunto.

## Qué cuesta y cuándo no conviene hacerlo

- **Los documentos ya escritos deben migrarse.** En nuestro árbol de documentación completo, el frontmatter pasó de ningún archivo a unos 850 en 10 días, y dos días se llevaron 241 y 353 archivos. Empezar desde la prosa no significa que el salto desaparezca. Solo faltó en los bundles que empezaron siendo OKF.
- **Una conversión necesita una comprobación.** Sin ella solo añade líneas. Un cambio que solo toca el frontmatter además oculta páginas desactualizadas a un detector que fecha una página por su último commit ([Los commits que solo cambian el frontmatter ocultan las páginas desactualizadas](frontmatter-only-commits-hide-stale-pages.md)).
- **Una línea repetida es una pista, no una prueba.** Emparejar claves con frases también produjo pares que solo coincidían por aparecer juntos, así que una persona debe leer cada uno.
- **Un bundle pequeño puede no necesitarlo.** Si hay un puñado de páginas y una persona las lee todas, no hace falta que un programa compruebe nada.

## Cómo lo sabemos

Nivel de evidencia: `measured`, por un solo equipo, sobre cuatro conjuntos de documentos y una base de código; cada recuento se hizo una vez. No debe leerse como una ley, y en otros casos las cifras pueden ser distintas. Estos son nuestros límites.

- El historial es corto. Cada bundle tiene unas dos semanas, contadas desde que entró en el repositorio que reproducimos, y solo el árbol completo tiene puntos mensuales (10).
- «Una comprobación lee esta clave» se basa en los nombres que usa el código actual de nuestra herramienta. No comprobamos qué leía la herramienta en su momento.
- Las líneas de cuerpo repetidas solo cuentan la forma `Label: value`, así que B es una cota inferior. Una frase dentro de una oración no se cuenta.
- Solo una conversión, la de la clave que marca un diseño como poco detallado de arriba, está confirmada en el historial, con la clave y la frase presentes a la vez. Las demás claves que podríamos enumerar, como el día de cierre de una pregunta abierta, se conocen por las notas de cambios de la herramienta. No comprobamos si antes el mismo contenido estaba en el cuerpo.
- No medimos si añadir las claves hizo que fuera más fácil mantener los documentos correctos.
