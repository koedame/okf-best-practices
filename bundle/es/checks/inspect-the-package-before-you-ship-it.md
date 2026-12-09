---
type: Pitfall
title: "Mirar dentro del artefacto antes de publicarlo, o saldrá un archivo de entrada vacío"
description: "Una edición que abrió un archivo para escribir antes de leerlo vació los dos archivos de instrucciones principales de una agent skill. Todas las pruebas pasaron y salieron dos versiones con archivos vacíos. Conviene comprobar qué contiene el artefacto justo antes de construirlo."
tags: [checks, packaging, skills]
x-okfbp-nav-title: "Mirar dentro del artefacto primero"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/inspect-the-package-before-you-ship-it.md
x-okfbp-source-sha256: "693b7251f6893e9aa4ca1a6f67317b13d192271c4907489549c6d7c45d02f65e"
---

# Mirar dentro del artefacto antes de publicarlo, o saldrá un archivo de entrada vacío

Que las pruebas pasen indica que el código funciona. No indica que lo que se entrega a otras personas tenga algo dentro. Si se publica un conjunto de archivos empaquetado, conviene añadir una comprobación que abra el contenido del artefacto justo antes de construirlo.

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

- **Comprueba que los archivos existen y no están vacíos. No comprueba que sean correctos.** Un archivo lleno de texto equivocado pasa.
- **El tamaño mínimo es una estimación.** Los 2000 bytes se ajustaban a nuestras páginas de referencia. Conviene elegir el mínimo a partir de la página real más pequeña propia, y prever que habrá que ajustarlo.
- **Si no se publica nada, no hace falta.** Un bundle que se lee en el sitio, sin paso de empaquetado, no tiene un momento de «antes de publicar». Ahí basta con comprobar que cada página se analiza sin errores.
- **Conviene ejecutarla en el paso de empaquetado, no solo en la ejecución normal de pruebas.** Una prueba que se ejecuta en otro lugar puede omitirse cuando alguien construye el artefacto a mano.

No encontramos ninguna otra versión con el mismo problema.

## Cómo lo sabemos

Nos ocurrió una vez. No medimos con qué frecuencia sale un artefacto vacío, así que no podemos decir que sea habitual. Las fechas y los tamaños proceden del historial de versiones de la skill y de su registro de cambios. La afirmación de que el artefacto se publicó se apoya en ese registro de cambios, no en registros de descargas.
