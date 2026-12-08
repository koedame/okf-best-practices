---
type: Comparison
title: "Una wiki es más fácil de editar; un bundle de OKF, más fácil de revisar y comprobar"
description: Una wiki es más fácil de editar y de buscar para quien no usa git. Un bundle de OKF da diffs, revisión antes de que un cambio entre, comprobaciones en CI y páginas que un agente lee sin una API de wiki. Al enviar páginas del bundle a una wiki, hay que quitar el frontmatter y reescribir los enlaces que solo funcionan dentro de otro sistema.
tags: [wiki, review, agents, comparison]
x-okfbp-nav-title: "OKF y una wiki"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-a-wiki.md
x-okfbp-source-sha256: "589cb2130e28899e4bea213924ab6d2cadbf942b9268f82bdcc96f44c5dcf6bc"
---

# Una wiki es más fácil de editar; un bundle de OKF, más fácil de revisar y comprobar

Una wiki guarda el conocimiento detrás de un editor en el navegador; un bundle de OKF lo guarda en archivos, normalmente dentro de un repositorio git. Para la mayoría de las personas, la wiki es más fácil de modificar, y el bundle, más fácil de revisar, de comprobar con una máquina y de leer para un agente. Mantenemos algunas páginas en ambos sitios, y pasar páginas de un sistema al otro exigió dos arreglos y sacó a la luz un error en un enlace.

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

## Qué ocurrió en el paso de uno a otro

Mantenemos unas 35 páginas de referencia en un bundle y además las publicamos en una wiki: el archivo de cada página se envía como texto de la wiki. Añadir el frontmatter de OKF a esas páginas obligó a cambiar la forma de enviarlas, y una comprobación falló.

### El frontmatter habría aparecido en la página de la wiki

Si se envía tal cual, una página con frontmatter se ve en la mayoría de las wikis con el `---` inicial como una línea horizontal y las líneas YAML como texto ordinario al principio. Nuestro paso de envío también vuelve a leer la página para confirmar el envío, y habría comparado la copia de la wiki con el texto enviado, frontmatter incluido. Cambiamos las herramientas de envío antes de que las páginas recibieran su frontmatter, así que esto no llegó a la wiki. En unas 1300 revisiones de las 36 páginas de la wiki que pudimos leer, tres de ellas páginas que enviamos, ninguna empezaba con frontmatter. Lo que sí falló fue una comprobación de tamaño que limitaba una página de entrada a un número de líneas, porque contaba las líneas del frontmatter.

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

Este no lo causó la wiki, pero es el mismo tipo de paso entre sistemas. Una página del bundle llevaba un enlace copiado de nuestro gestor de incidencias, `[#42](/issues/42)`. Dentro del gestor, `/issues/42` abre la incidencia. En un bundle, una ruta que empieza por `/` se resuelve desde la raíz del bundle (OKF v0.3 §6), de modo que el enlace apuntaba a un archivo `issues/42` que no existe. El validador oficial de la especificación lo señaló como un enlace cuyo destino no está en el bundle.

Lo que hicimos: escribir la referencia como texto simple (`#42`) o como URL completa si los lectores ajenos al sistema necesitan abrirla. Los consumidores deben aceptar los enlaces rotos (OKF v0.3 §6.1), así que la lectura no falla, pero el enlace es incorrecto para todo lector ajeno al sistema. Véase [enlaces que solo funcionan en otro sitio](../links/links-that-only-work-elsewhere.md).

## Usar ambos

Si hace falta una wiki para los lectores y un bundle para la revisión y los agentes, conviene elegir uno como fuente y generar el otro. Mantuvimos el bundle como fuente y enviamos las páginas a la wiki sin frontmatter. Una copia que además se edita a mano se convierte en una segunda fuente, y las dos acaban divergiendo.

## Cuándo elegir cada uno

- **Elegir una wiki** cuando la mayoría de quienes escriben no van a usar git, cuando los comentarios y las notificaciones importan más que la revisión o cuando ninguna herramienta ni agente necesita leer las páginas.
- **Elegir un bundle** cuando las páginas cambian junto con el código, cuando se quiere que un revisor vea el cambio antes de que entre o cuando se espera que los agentes lean el conocimiento.
- **Elegir ambos** solo con una única fuente y una sincronización en un solo sentido.

Esta página compara OKF con una wiki que editan personas. Para una wiki que escribe y mantiene un LLM, véase [Una LLM Wiki arranca con un solo prompt, y OKF fija su forma para que otras herramientas puedan contar con ella](okf-and-the-llm-wiki-pattern.md).

## Cómo lo sabemos

Nivel de evidencia: `experienced`, y en parte `anticipated`. La comprobación de tamaño que falló y el enlace roto nos ocurrieron; encontramos el enlace al ejecutar el validador oficial de la especificación sobre nuestros bundles, y fue la única advertencia de ese tipo. Lo del frontmatter visible en la wiki no ocurrió: nuestro historial muestra que las dos herramientas de envío se cambiaron antes de que las páginas que envían recibieran frontmatter, y no encontramos frontmatter en unas 1300 revisiones de 36 páginas de wiki editadas en esas mismas semanas. Esas 36 son las páginas editadas recientemente en las wikis que pudimos leer, no las 35 páginas que enviamos: la mayoría de las páginas que enviamos están en una wiki que nuestro acceso no permitía leer, así que para esas tenemos el orden de los cambios y no el historial de la propia wiki. No medimos la velocidad de edición ni el número de colaboradores con ninguno de los dos sistemas.
