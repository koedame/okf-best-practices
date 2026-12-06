---
type: Overview
title: ¿Qué es OKF?
description: Una introducción breve al Open Knowledge Format y a lo que cubre esta guía.
tags: [okf, introduction]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "a8fd8bf6af834483610e21be557752974e51e3095c503b18fb887133b6d72afe"
---
# ¿Qué es OKF?

El Open Knowledge Format (OKF) es un formato abierto para distribuir conocimiento como un directorio de archivos Markdown. Cada archivo empieza con un bloque de frontmatter en YAML que describe la página, seguido de texto Markdown corriente.

Un conjunto de estos archivos se llama bundle. Un bundle tiene un `index.md` en su raíz que presenta toda la colección y enlaza a las páginas que contiene. Como un bundle son solo archivos de texto, las personas pueden leerlo en cualquier editor, los equipos pueden guardarlo en control de versiones, y las herramientas y los agentes de IA pueden cargarlo sin software especial.

Esta guía reúne prácticas para escribir y mantener bundles de OKF, basadas en lo que se ha probado en el uso real. Ella misma es un bundle de OKF, así que sigue las prácticas que describe.

La especificación se mantiene en el repositorio [open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format). Esta guía no es oficial y no está afiliada a los responsables de la especificación. Cuando ambas no coinciden, prevalece la especificación.
