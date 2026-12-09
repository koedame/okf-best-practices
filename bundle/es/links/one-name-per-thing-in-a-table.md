---
type: Practice
title: "Fijar las palabras en una tabla y hacer que una prueba lea la columna «no usar»"
description: "El manual de nuestra herramienta mantiene una tabla de 70 términos, 39 de ellos con palabras que no deben usarse, y una prueba lee esa columna. Una palabra añadida a la columna se hace cumplir en todo lo que imprime la herramienta, sin tocar la prueba. Cuando una palabra significa dos cosas, cada significado tiene su propia entrada."
tags: [links, terminology, glossary, checks]
x-okfbp-nav-title: "Un nombre por cosa, en una tabla"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/one-name-per-thing-in-a-table.md
x-okfbp-source-sha256: "30bef5fcdf35ef574e5f3e696db51a7933965fa5fa8f05bca50ba23df9808963"
---

# Fijar las palabras en una tabla y hacer que una prueba lea la columna «no usar»

Conviene dar una sola palabra a cada cosa que se nombra y anotar la elección en una tabla que recoja la palabra que se usa y las palabras que no. Después, una prueba lee la segunda columna. Una regla que vive solo en una guía de estilo depende de que cada redactor la recuerde. Una regla que lee una prueba se hace cumplir en cada página y en cada mensaje desde el momento en que se añade.

## Qué pasó

El manual de una herramienta de trazabilidad que escribimos tiene una tabla de términos. Tiene 70 filas, y 39 de ellas nombran palabras que no deben usarse. Contamos las filas al escribir esta página. Cada fila contiene cinco datos: qué nombra el término, la palabra que se usa, su nombre en inglés, las palabras que no se usan y el identificador que no debe cambiar.

Una prueba lee la columna de las palabras que no se usan. Con ella comprueba cada frase que imprime la herramienta. Cuando añadimos una palabra a la columna, no editamos la prueba, y la palabra se hace cumplir desde ese momento. Un caso exige cuidado: un nombre correcto puede contener una palabra descartada como parte de sí mismo. Esos nombres van en una tabla de excepciones bajo el glosario, y la prueba los omite.

Hemos cambiado palabras de este modo varias veces. Una vez sustituimos un término en unos 240 archivos, y un cambio posterior corrigió unos 20 más. En una semana, tres cambios pequeños eliminaron palabras que la tabla había descartado. En otro bundle, ocho palabras corrientes como sesión, enlace y canal se usaban cada una en varios sentidos. Dimos a cada sentido su propia entrada de glosario en un solo cambio, 22 entradas en total. En nuestro propio bundle, dos palabras de nuestro vocabulario se usaban en dos sentidos sin nada que las distinguiera. Un cambio añadió una etiqueta de contexto o una frase aclaratoria en unos 190 archivos.

## Qué hicimos

Primero va la tabla, y la regla es que un nombre cambia en la tabla antes que en cualquier otro sitio.

```markdown
| What it names | Use | English | Do not use | Identifier that stays |
|---|---|---|---|---|
| A person reads the content and records it | **review** (reviewed, not reviewed) | Review | check, approval | `verify`, `human-reviewed` |
| One hand-off from design to implementation | **release** | Release | drop, push | `release_id` |
```

La prueba es breve.

```text
avoid = read_column("Do not use", glossary_table)
exceptions = read_table(exceptions_table)
for each sentence the tool can print, and each page in the bundle:
    for each word in avoid:
        if word in sentence and sentence not in exceptions:
            fail(sentence, word)
```

Tres hábitos más hacen que la tabla funcione.

- **Una entrada por significado.** Cuando la misma palabra significa dos cosas, se escribe una página de glosario para cada significado y se etiqueta con su contexto. Una página que usa la palabra sin decir en qué sentido queda marcada como ambigua.
- **Tomar como señal un nombre inglés dividido.** Si un término recibe una y otra vez dos nombres ingleses distintos, contiene dos conceptos. El ejemplo del propio manual es una palabra que se divide en «decision», «notification» y «effective change».
- **Comprobar también el código.** La prueba compara además los nombres que declara el código (clases, tipos, funciones, métodos) con la columna «name in code» de la tabla.

Una sustitución que sigue la tabla y conserva el significado cuenta como edición trivial. No devuelve la página al estado sin revisar. Si la sustitución cambia el significado, aunque sea poco, es una edición normal, y la página vuelve a revisión.

## Qué cuesta y cuándo no conviene hacerlo

- **La tabla necesita un responsable.** Alguien debe mantener veraz la columna «no usar» y aceptar que un cambio de nombre empieza con una edición de la tabla.
- **Los cambios de nombre tocan muchos archivos.** Cambiar un término en 240 archivos produce un diff grande. Las ediciones son mecánicas, pero quien revisa tiene que verlas.
- **Las coincidencias parciales necesitan excepciones.** Cabe esperar algunos nombres correctos que contengan una palabra descartada.
- **Omitirlo en un bundle pequeño y de vida corta.** Si cinco personas lo leen entero en una tarde, basta una nota de estilo.

## Cómo lo sabemos

Esto es `experienced`. La tabla, la prueba y los cambios de nombre existen, y contamos las filas de la tabla y los archivos que tocó cada cambio. No medimos si las palabras coherentes confundían menos a los lectores. No tenemos un recuento de cuántas palabras incorrectas detectó la prueba, porque la herramienta no guarda ese recuento. No contamos con qué frecuencia un nombre inglés dividido nos llevó a separar dos conceptos.

Para otras formas de mantener un dato en un solo lugar, véase [Escribir un valor contado una vez y apuntar a la página que lo posee](write-a-value-once-and-point-to-it.md).
