---
type: Pitfall
title: "Mirar dentro del artefacto antes de publicarlo, o saldrá un archivo de entrada vacío"
description: "Una edición vació los dos archivos de instrucciones principales de una agent skill, todas las pruebas pasaron y 2 de unas 350 versiones salieron vacías. Al reproducir esa versión e introducir otros 7 defectos, una comprobación del contenido del artefacto detectó 8 de 8; las demás pruebas detectaron 1."
tags: [checks, packaging, skills]
x-okfbp-nav-title: "Mirar dentro del artefacto primero"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/inspect-the-package-before-you-ship-it.md
x-okfbp-source-sha256: "80015e30c48b97ab291a10bcacfb3898204ce308fd94dd250cc13364b3a49782"
---

# Mirar dentro del artefacto antes de publicarlo, o saldrá un archivo de entrada vacío

Que las pruebas pasen indica que el código funciona. No indica que lo que se entrega a otras personas tenga algo dentro. Si se publica un conjunto de archivos empaquetado, conviene añadir una comprobación que abra el contenido del artefacto justo antes de construirlo.

Esta página es `measured`. Reprodujimos la versión que salió vacía e introdujimos otros defectos en una versión posterior. La comprobación de abajo detectó todos los archivos que faltaban, estaban vacíos o estaban recortados. El resto del conjunto de pruebas no detectó casi ninguno.

## Qué ocurrió

Publicamos una skill para agentes: un archivo de entrada y las páginas de referencia a las que enlaza. Un agente estaba actualizando la skill y usó una línea que abría un archivo para escribir antes de leerlo. Abrir un archivo para escribir lo vacía. Esa línea vació el archivo de entrada (unas 240 líneas) y una de las páginas de referencia (unas 250 líneas).

Todas las pruebas pasaron, porque ninguna miraba qué había en los archivos. Las dos versiones siguientes se construyeron y se publicaron con esos archivos vacíos. Restauramos los archivos desde el historial de versiones en una tercera versión, unos 20 minutos después de la primera errónea. Nuestro registro de cambios anota que las dos versiones salieron vacías. No hemos mirado los registros de descargas, así que no sabemos si alguien las recibió.

## Qué hicimos

Añadimos una prueba que inspecciona lo que publica la skill e hicimos que el paso de empaquetado la ejecute antes de crear el archivo comprimido.

```python
def test_everything_the_skill_ships_is_there_and_not_empty():
    entry = read("skill/ENTRY.md")
    assert entry.has_frontmatter() and entry.description
    for link in entry.links_into("references/"):
        ref = path(link)
        assert ref.exists()
        assert ref.size > 2000          # a real page, not a stub or an empty file
    for f in shipped_files(suffixes=[".md", ".py", ".yaml", ".css", ".html"]):
        assert f.size > 0
```

```make
package:
	pytest -k ships          # before the archive, not after
	zip -r skill.zip skill/
```

Qué mira la comprobación:

- El archivo de entrada tiene frontmatter y una descripción.
- Cada página de referencia a la que enlaza el archivo de entrada existe y pesa más de 2000 bytes.
- Ningún archivo publicado de Markdown, script, configuración, estilos o HTML está vacío.

También escribimos una regla en las instrucciones del agente que actualiza la skill: leer un archivo antes de escribirlo.

## Qué cuesta y cuándo no conviene hacerlo

- **Comprueba que los archivos existen y no están vacíos. No comprueba que sean correctos.** Un archivo lleno de texto equivocado pasa, salvo que sea más corto que el mínimo.
- **El tamaño mínimo es una estimación.** Los 2000 bytes se ajustaban a nuestras páginas de referencia. Conviene elegir el mínimo a partir de la página real más pequeña propia, y prever que habrá que ajustarlo.
- **Si no se publica nada, no hace falta.** Un bundle que se lee en el sitio, sin paso de empaquetado, no tiene un momento de «antes de publicar». Ahí basta con comprobar que cada página se analiza sin errores.
- **Conviene ejecutarla en el paso de empaquetado, no solo en la ejecución normal de pruebas.** Una prueba que se ejecuta en otro lugar puede omitirse cuando alguien construye el artefacto a mano.

## Qué medimos

Leímos en el historial de versiones cada versión de la skill, unas 350, y listamos los archivos que empaquetaría cada una. Dos versiones salieron con archivos vacíos: las dos descritas arriba. Las dos fueron anteriores a la comprobación. Ninguna de las versiones posteriores tenía un archivo vacío, una página de referencia que faltara o un archivo provisional sin contenido. Eso no demuestra que la comprobación evitara nada, porque no podemos saber si el mismo error volvió a ocurrir y se detuvo.

Después ejecutamos las pruebas sobre árboles antiguos. La versión que salió vacía seguía pasando sus propias pruebas: 132 superadas, 5 omitidas, 0 fallidas. Añadimos la comprobación del artefacto a ese árbol, y falló.

Por último, tomamos la primera versión que tenía la comprobación e introdujimos siete defectos, uno a uno. Ejecutamos por separado la comprobación del artefacto y el resto del conjunto de pruebas.

| Defecto | Resto del conjunto | Comprobación del artefacto |
|---|---|---|
| ninguno (control) | pasó | pasó |
| archivo de entrada vaciado | pasó | falló |
| una página de referencia enlazada vaciada | pasó | falló |
| una página de referencia enlazada borrada | pasó | falló |
| una página de referencia enlazada recortada a 500 bytes | pasó | falló |
| una plantilla incluida en el artefacto vaciada | falló | falló |
| texto de entrada sustituido por un texto sin relación, con el frontmatter intacto | pasó | falló |
| los dos archivos vaciados, como en la versión real | pasó | falló |

Con la versión real, son 8 defectos. La comprobación del artefacto detectó 8 de 8 y el resto del conjunto detectó 1, porque otra prueba resultaba leer esa plantilla. El texto sin relación se detectó solo por el tamaño. La comprobación real también exige que el archivo de entrada tenga más de 15 000 caracteres, y el texto sustituto tenía unos 3100. Un texto equivocado por encima de ese mínimo pasaría.

## Cómo lo sabemos

Esto es `measured` para un proyecto: la reproducción y los defectos introducidos de arriba, sobre el historial y las pruebas de la propia skill. El incidente en sí ocurrió una vez. Las fechas y los tamaños proceden del historial de versiones y del registro de cambios. La afirmación de que el artefacto se publicó se apoya en ese registro de cambios, no en registros de descargas. No medimos otros proyectos, ni artefactos construidos a mano, ni cuántos errores ha detenido la comprobación desde que se añadió.
