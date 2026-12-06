---
okf_version: "0.3"
title: OKF Best Practices
description: "Prácticas del Open Knowledge Format (OKF) probadas en el trabajo real: qué funcionó, qué falló, cuánto costó y cómo se sabe."
license: CC-BY-4.0
x-okfbp-translation-of: /index.md
x-okfbp-source-sha256: "6c7eb2d0d804bc88010eccae242958e26316b6504845340957d7e7c8acb359e6"
---
# OKF Best Practices

Prácticas del Open Knowledge Format (OKF) probadas en el trabajo real: qué funcionó, qué falló, cuánto costó y cómo se sabe.

Esta guía no es oficial y la mantiene la comunidad. La especificación de OKF es la fuente normativa; cuando esta guía
y la especificación no coinciden, prevalece la especificación.

## Empezar aquí

- [Empezar aquí](/start/index.md): Qué es OKF, qué deja la especificación a criterio de cada equipo, qué ganó y qué costó a un equipo, cuándo no usarlo y cómo construir un primer bundle. Conviene leer estas páginas antes que las de prácticas.

## Adoptar

- [Adoptar OKF en un repositorio existente](/adopt/index.md): Cómo se decidió adoptar OKF y cómo se pasaron unos cientos de páginas existentes a bundles sin romper lo que ya dependía de ellas. Conviene leerlas antes de convertir nada.

## Escribir un bundle

- [Frontmatter](/frontmatter/index.md): La especificación exige una sola clave de frontmatter; qué otras claves debe llevar una página queda a criterio de cada equipo. Estas páginas tratan de qué claves se hicieron obligatorias, cómo se añadieron a páginas que ya tenían frontmatter y qué salió mal con los tipos, las descripciones y los commits de migración.
- [Índice y registro de cambios](/index-and-log/index.md): En OKF, `index.md` lista lo que contiene un directorio y `log.md` registra qué cambió; la especificación hace opcionales a ambos. Estas páginas tratan de cómo se mantuvo cada página accesible desde un índice, qué costaron los índices y el registro de cambios al crecer, y dónde fallaron.
- [Enlaces y dependencias](/links/index.md): Los enlaces de OKF no tienen tipo y apuntan en un solo sentido, y toda ruta de un bundle se resuelve desde el bundle, no desde donde esté cada archivo. Estas páginas tratan de lo que salió mal al tratar los enlaces como algo más, o como algo menos, que eso.
- [Confianza y ciclo de vida](/trust/index.md): OKF permite que una página diga de dónde viene, quién la comprobó, si está al día y cuándo volver a mirarla, y todo ello es opcional. Estas páginas tratan de dónde se escribieron esos campos, dónde se omitieron y qué ocurrió cuando los agentes editan y comprueban páginas.
- [Extensiones](/extensions/index.md): Cómo añadir claves de frontmatter propias sin romper a otros consumidores, a otras herramientas ni a las propias páginas más adelante. Conviene leerlas antes de que una herramienta escriba su primera clave `x-`.

## Mantener el contenido veraz

- [Comprobaciones](/checks/index.md): Cómo escribir las comprobaciones que mantienen vigentes las reglas del propio bundle, para quien construye el checker por su cuenta. Cada página incluye un esquema de la comprobación, su salida o su paso de CI.
- [Contenido desactualizado](/staleness/index.md): Cómo se detectan las páginas que se han quedado atrás respecto de lo que describen, con qué precisión se detectaron y con qué fuerza debe avisar cada tipo de documento.
- [Agentes](/agents/index.md): Qué ocurrió cuando agentes basados en modelos de lenguaje grande (LLM) leyeron y escribieron los bundles de OKF: qué estructura no cambió y qué comprobaciones, roles y avisos mantuvieron veraces los registros.
- [Versiones](/versions/index.md): OKF no ha llegado a la versión 1.0 y ha roto la compatibilidad entre versiones menores. Estas páginas tratan de qué cambió, cómo se mantienen al día las herramientas y cómo actualizar sin riesgo.

## Conocer los límites

- [Límites](/limits/index.md): Lo que el frontmatter y el cuerpo en Markdown no pudieron hacer por sí solos, y lo que se añadió: un verificador, un bloque en el cuerpo o una marca que lee un linter. Conviene leerlas antes de esperar que el formato haga cumplir algo.
- [Comparaciones](/compare/index.md): Cómo se relaciona OKF con RAG, la búsqueda por palabras clave, el Markdown sin más y una wiki. Cada página indica en qué es mejor la alternativa antes de indicar dónde encaja OKF.
- [Escala](/scale/index.md): Qué ocurrió al crecer los bundles hasta unos 3000 archivos: en qué se fue el tiempo, qué se midió antes de arreglarlo y qué mantuvo el trabajo manejable.
- [Personas](/people/index.md): Cómo usan el bundle personas y agentes en el día a día: qué bloquear y qué mostrar, qué significa una verificación humana, cómo llegan las advertencias a las personas y cómo se registran y se sustituyen las decisiones. Son hábitos de un equipo, no funciones de una herramienta.

## Acerca de esta guía

- [Acerca de esta guía](/meta/index.md): Cómo se mantiene esta guía, cómo habla, con cuánta firmeza sabe cada página lo que afirma y qué significan sus términos. Conviene leerlas para juzgar una página antes de actuar según ella.
