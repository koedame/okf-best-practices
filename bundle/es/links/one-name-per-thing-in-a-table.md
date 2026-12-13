---
type: Practice
title: "Fijar las palabras en una tabla y hacer que una prueba lea la columna «no usar»"
description: "El manual de nuestra herramienta mantiene una tabla de 77 términos, 42 de ellos con palabras que no deben usarse, y una prueba lee esa columna. En una prueba, cada una de 5 palabras añadidas a la columna se detectó en la salida de la herramienta sin cambiar la prueba; escritas solo en la guía de estilo, no se detectó ninguna. Cuando una palabra significa dos cosas, cada significado tiene su propia entrada."
tags: [links, terminology, glossary, checks]
x-okfbp-nav-title: "Un nombre por cosa, en una tabla"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/one-name-per-thing-in-a-table.md
x-okfbp-source-sha256: "08f1c077c30a8d5d8f236b12bf15b949c327827735526395714495cc3c746502"
---

# Fijar las palabras en una tabla y hacer que una prueba lea la columna «no usar»

Conviene dar una sola palabra a cada cosa que se nombra y anotar la elección en una tabla que recoja la palabra que se usa y las palabras que no. Después, una prueba lee la segunda columna. Una regla que vive solo en una guía de estilo depende de que cada redactor la recuerde. Una regla que lee una prueba se hace cumplir en cada página y en cada mensaje desde el momento en que se añade.

Esta página es `measured`. En una copia de la herramienta añadimos palabras a la columna y a la guía de estilo, después pusimos cada palabra en un mensaje y contamos lo que detectó la prueba. Las cifras están en «Cómo lo sabemos».

## Qué ocurrió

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

Nivel de evidencia: `measured` para la afirmación del título: una palabra añadida a la columna se detecta sin tocar la prueba, y una palabra escrita solo en prosa no. Antes de medir, anotamos qué contaría en contra: que alguna de las palabras no se detectara, que una palabra se marcara antes de usarse o que hiciera falta cambiar la prueba.

Hicimos una copia del repositorio de la herramienta y elegimos cinco palabras inventadas que no aparecían en ningún lugar de él. Para cada palabra, partiendo de una copia limpia, la añadimos a la columna «no usar» de la tabla y ejecutamos la comprobación que ejecuta la prueba. Después pusimos la palabra en un mensaje que imprime la herramienta y volvimos a ejecutar la comprobación. Repetimos lo mismo con la palabra escrita solo como una frase en la guía de estilo, y no en la tabla.

| Dónde se escribió la palabra | Marcada antes de que el mensaje la usara | Marcada después |
|---|---|---|
| La columna «no usar» de la tabla | 0 de 5 | 5 de 5 |
| Una frase de la guía de estilo | 0 de 5 | 0 de 5 |

Los archivos de la prueba no se cambiaron en ninguna ejecución. También añadimos a la columna tres palabras corrientes que la herramienta ya usa, para ver hasta dónde llega una sola palabra añadida. Se marcaron de 71 a 192 veces cada una, en 23 a 51 archivos. Cada ejecución se hizo una vez; la comprobación lee archivos y da el mismo resultado cada vez.

El resto es `experienced`. La tabla, los cambios de nombre y los recuentos de archivos son reales, y contamos las filas de la tabla y los archivos que tocó cada cambio. La tabla ha crecido desde entonces: ahora tiene 77 filas, 42 de ellas con palabras que no deben usarse. No medimos si las palabras coherentes confundían menos a los lectores. No tenemos un recuento de cuántas palabras incorrectas ha detectado la prueba con el tiempo, porque la herramienta no guarda ese recuento. No contamos con qué frecuencia un nombre inglés dividido nos llevó a separar dos conceptos, y no probamos la comprobación de los nombres en el código.

Para otras formas de mantener un dato en un solo lugar, véase [Escribir un valor contado una vez y apuntar a la página que lo posee](write-a-value-once-and-point-to-it.md).
