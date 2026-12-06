---
type: Comparison
title: "OKF frente a una wiki: revisión y archivos planos a cambio de edición fácil"
description: Una wiki es más fácil de editar y de buscar para quien no usa git. Un bundle de OKF da diffs, revisión antes de que un cambio entre, comprobaciones en CI y páginas que un agente lee sin una API de wiki. Al enviar páginas del bundle a una wiki, hay que quitar el frontmatter y reescribir los enlaces que solo funcionan dentro de otro sistema.
tags: [wiki, review, agents, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-a-wiki.md
x-okfbp-source-sha256: "5bdf9255bc68b41be06d0cc1629e6c105259f5ca99696901240cbda2f89fc9e5"
---

# OKF frente a una wiki: revisión y archivos planos a cambio de edición fácil

Una wiki pone el conocimiento detrás de un editor en el navegador. Un bundle de OKF lo pone en archivos, normalmente en un repositorio git. La wiki es más fácil de modificar para la mayoría de las personas. El bundle es más fácil de revisar, de comprobar con una máquina y de leer para un agente. Mantenemos algunas páginas en ambos sitios, y el paso de uno a otro falló de dos maneras.

## En qué es mejor una wiki

- **Cualquiera puede editar.** Una wiki necesita un navegador y una cuenta, no git, un editor de texto y una pull request. Para un equipo en el que la mayoría de quienes escriben no son ingenieros, esa diferencia decide la cuestión.
- **La búsqueda, los permisos y las notificaciones vienen incluidos.** No hace falta ejecutar un checker ni un generador de sitios para tenerlos.
- **Los comentarios están junto a la página.** La discusión ocurre donde está el texto.
- **Historial por página.** La mayoría de las wikis conservan cada revisión y permiten restaurar una.

Si el conocimiento lo escriben muchas personas que nunca abrirán un repositorio, una wiki es el mejor lugar, y OKF añadiría un paso que se saltarían.

## Qué da un bundle a cambio

- **Diffs y revisión antes de que un cambio entre.** Un bundle es un árbol de directorios, y un repositorio git es la manera recomendada de distribuirlo (OKF v0.3 §3). Un cambio en una página es un diff que alguien aprueba, junto con el cambio de código que lo provocó.
- **Comprobaciones en CI.** Como las páginas son archivos con una forma conocida, una prueba puede fallar cuando una página no tiene tipo, falta en todos los índices o no enlaza con nada. Véase [OKF sobre Markdown sin más](okf-and-plain-markdown.md).
- **Los agentes leen archivos, no una API.** Un agente que puede leer un repositorio puede leer el bundle con las mismas herramientas que usa para el código. No necesita credenciales de la wiki ni un cliente para la API de una wiki, y puede empezar por el `index.md` de la raíz y seguir los enlaces (OKF v0.3 §8).
- **El bundle viaja.** Un repositorio git, un archivo comprimido o un subdirectorio de un repositorio mayor son maneras válidas de distribuir un bundle (OKF v0.3 §3).

## Qué se rompió al enviar páginas del bundle a una wiki

Mantenemos un conjunto de páginas de referencia en un bundle y además las publicamos en una wiki: el archivo de cada página se envía como texto de la wiki. Después de añadir el frontmatter de OKF, fallaron dos cosas.

### El frontmatter apareció en la página de la wiki

La wiki mostraba el `---` inicial como una línea horizontal y las líneas YAML como texto ordinario al principio de cada página. Un paso que volvía a leer la página para confirmar el envío comparaba la copia de la wiki con el texto que habíamos enviado, frontmatter incluido. Por otro lado, una comprobación de tamaño que limitaba una página de entrada a un número de líneas empezó a fallar, porque contaba las líneas del frontmatter.

Lo que hicimos: quitar el frontmatter antes del envío, en la propia herramienta de envío y no a mano.

```text
send(page):
  text = read(page)
  if text starts with "---\n":
      text = everything after the second line that is exactly "---"
  wiki.put(title(page), text)
```

La comprobación de tamaño ahora ignora el frontmatter. Véase [el frontmatter rompe las exportaciones](../adopt/frontmatter-breaks-exports.md).

### Un enlace que solo funcionaba dentro de otro sistema

Una página llevaba un enlace copiado de nuestro gestor de incidencias, `[#42](/issues/42)`. Dentro del gestor, `/issues/42` abre la incidencia. En un bundle, una ruta que empieza por `/` se resuelve desde la raíz del bundle (OKF v0.3 §6), de modo que el enlace apuntaba a un archivo `issues/42` que no existe. El validador de referencia de la especificación lo señaló como un enlace cuyo destino no está en el bundle.

Lo que hicimos: escribir la referencia como texto simple (`#42`) o como URL completa si los lectores ajenos al sistema necesitan abrirla. Los consumidores deben aceptar los enlaces rotos (OKF v0.3 §6.1), así que la lectura no falla, pero el enlace es incorrecto para todo lector ajeno al sistema. Véase [enlaces que solo funcionan en otro sitio](../links/links-that-only-work-elsewhere.md).

## Usar ambos

Si hace falta una wiki para los lectores y un bundle para la revisión y los agentes, conviene elegir uno como fuente y generar el otro. Mantuvimos el bundle como fuente y enviamos las páginas a la wiki sin frontmatter. Una copia que además se edita a mano se convierte en una segunda fuente, y las dos acaban divergiendo.

## Cuándo elegir cada uno

- **Elegir una wiki** cuando la mayoría de quienes escriben no van a usar git, cuando los comentarios y las notificaciones importan más que la revisión o cuando ninguna herramienta ni agente necesita leer las páginas.
- **Elegir un bundle** cuando las páginas cambian junto con el código, cuando se quiere que un revisor vea el cambio antes de que entre o cuando se espera que los agentes lean el conocimiento.
- **Elegir ambos** solo con una única fuente y una sincronización en un solo sentido.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Los dos fallos nos ocurrieron después de añadir frontmatter a páginas que también se enviaban a una wiki. Encontramos el enlace roto al ejecutar el validador de referencia de la especificación sobre nuestros bundles; fue la única advertencia de ese tipo. No medimos la velocidad de edición ni el número de colaboradores con ninguno de los dos sistemas.
