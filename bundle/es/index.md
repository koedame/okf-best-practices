---
okf_version: "0.3"
title: OKF Best Practices
description: "Prácticas del Open Knowledge Format (OKF) probadas en el trabajo real: qué funcionó, qué falló, cuánto costó y cómo se sabe."
license: CC-BY-4.0
x-okfbp-translation-of: /index.md
x-okfbp-source-sha256: "30abb28ecb5c8ffac3c63f13426ad65ac59eb3e2b1ab4b54299ffad21db6414f"
---
# OKF Best Practices

Prácticas del Open Knowledge Format (OKF) probadas en el trabajo real: qué funcionó, qué falló, cuánto costó y cómo se sabe.

Esta guía no es oficial: la mantiene la comunidad. La fuente normativa es la especificación de OKF, y si esta guía
la contradice en algo, vale lo que dice la especificación.

La publica Koedame, una comunidad de desarrolladores. Adoptamos OKF para que las herramientas pudieran rastrear nuestros documentos y buscar en ellos, y publicamos lo aprendido con la esperanza de que lo que otros equipos aprendan usando OKF nos llegue también a nosotros.

Con estas prácticas, las herramientas se encargan de las comprobaciones que tienen una sola respuesta correcta, los agentes LLM leen y redactan borradores, y las personas deciden y revisan, todos sobre los mismos archivos. Véase [En un bundle de prueba, un checker y un agente LLM juntos encontraron unos 19 de 20 defectos introducidos; el checker por sí solo, 10, y el agente por sí solo, unos 18](/start/people-agents-and-tools-share-one-file.md).

## Lista de comprobación

- [Lista de comprobación de mejores prácticas de OKF: 16 prácticas a partir de las mediciones de un equipo](okf-best-practices-checklist.md): Una lista de comprobación de 16 mejores prácticas de OKF, desde adoptar Open Knowledge Format hasta mantener un bundle fiel a la realidad, cada una con la cifra que medimos y un enlace a su página.

## Empezar aquí

- [Empezar aquí](/start/index.md): Qué es OKF, qué deja abierto la especificación, qué puede construir una herramienta sobre él, qué ganó un equipo con él y cuánto le costó, qué responder a las dudas previas a la adopción, cuándo prescindir de él y cómo construir un primer bundle. Conviene leer estas páginas antes que las de prácticas.

## Adoptar

- [Adoptar OKF en un repositorio existente](/adopt/index.md): Cómo decidimos adoptar OKF y pasamos unos cientos de páginas existentes a bundles sin romper lo que ya dependía de ellas. Conviene leer estas páginas antes de convertir nada.

## Escribir un bundle

- [Frontmatter](/frontmatter/index.md): La especificación exige una clave de frontmatter; qué otras claves debe llevar una página queda a criterio de cada equipo. Estas páginas tratan de qué claves hicimos obligatorias, cómo las añadimos a páginas que ya tenían frontmatter y qué salió mal con los tipos, las descripciones y los commits de migración.
- [Índice y registro de cambios](/index-and-log/index.md): En OKF, `index.md` lista lo que contiene un directorio y `log.md` registra qué cambió; la especificación deja ambos como opcionales. Estas páginas tratan de cómo se mantuvo cada página accesible desde un índice, qué costaron los índices y el registro de cambios al crecer, y dónde fallaron.
- [Enlaces y dependencias](/links/index.md): Los enlaces de OKF no tienen tipo y apuntan en un solo sentido, y toda ruta se resuelve dentro del bundle: desde el directorio de la propia página, o desde la raíz del bundle cuando empieza por una barra, nunca desde la raíz del repositorio ni desde la aplicación que muestra la página. Estas páginas recogen lo que salió mal cuando tratamos los enlaces como algo más, o algo menos, que eso.
- [Confianza y ciclo de vida](/trust/index.md): OKF permite que una página diga de dónde viene, quién la comprobó, si está al día y cuándo hay que revisarla de nuevo, y todo ello es opcional. Estas páginas cuentan dónde escribimos esos campos, dónde los dejamos fuera y qué ocurre cuando los agentes editan y comprueban páginas.
- [Extensiones](/extensions/index.md): Cómo añadir claves de frontmatter propias sin causar problemas a otros consumidores, a otras herramientas ni, más adelante, a las propias páginas. Conviene leer estas páginas antes de que una herramienta escriba su primera clave `x-`.

## Que el contenido siga siendo cierto

- [Comprobaciones](/checks/index.md): Cómo escribir las comprobaciones que hacen cumplir las reglas propias de un bundle, para quienes construyen su propio checker. Cada página incluye un esbozo de la comprobación, su salida o su paso de CI.
- [Contenido desactualizado](/staleness/index.md): Cómo detectamos las páginas que se han quedado atrás respecto a lo que describen, qué precisión tuvo esa detección y con qué insistencia conviene avisar según el tipo de documento.
- [Agentes](/agents/index.md): Qué ocurrió cuando agentes LLM leyeron y escribieron nuestros bundles de OKF: lo que la estructura no cambió y las comprobaciones, los roles y los avisos que hicieron que los registros dijeran la verdad.
- [Versiones](/versions/index.md): OKF no ha llegado a la 1.0 y ha roto la compatibilidad entre versiones menores. Estas páginas tratan de qué cambió, cómo se mantienen al día las herramientas y cómo actualizar con seguridad.

## Conocer los límites

- [Límites](/limits/index.md): Lo que el frontmatter y el cuerpo en Markdown no consiguieron por sí solos y lo que tuvimos que añadir: un checker, un bloque en el cuerpo o una marca que lee un linter. Conviene leer estas páginas antes de esperar que el formato haga cumplir algo.
- [Comparaciones](/compare/index.md): Cómo se relaciona OKF con RAG, la búsqueda por palabras clave, el Markdown sin más, una wiki y el patrón LLM Wiki. Cada página indica en qué es mejor la alternativa antes de indicar dónde encaja OKF.
- [Escala](/scale/index.md): Qué ocurrió al crecer los bundles hasta unos 3000 archivos: en qué se fue el tiempo, qué se midió antes de arreglarlo y qué mantuvo el trabajo manejable.
- [Personas](/people/index.md): Cómo usan el bundle personas y agentes en el día a día: qué bloquear y qué mostrar, qué significa una confirmación humana, cómo llegan las advertencias a las personas y cómo se registran y se sustituyen las decisiones. Son hábitos de un equipo, no funciones de una herramienta.

## Acerca de esta guía

- [Acerca de esta guía](/meta/index.md): Cómo se mantiene esta guía, cómo habla, qué respaldo tiene lo que afirma cada página y qué significan sus términos. Conviene leer estas páginas para valorar una página antes de seguirla.
