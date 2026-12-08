---
type: Practice
title: Conservar cada byte que no se tocó, y demostrarlo con bundles reales
description: Una herramienta que reescribe frontmatter debería cambiar solo las líneas que pretende cambiar y conservar el resto byte a byte. Una prueba de ida y vuelta con todas las claves de cuatro bundles reales, unos 450 documentos, encontró tres defectos que nuestros fixtures de prueba no habían detectado.
tags: [extensions, frontmatter, tools, testing]
x-okfbp-nav-title: "Conservar lo que no se tocó"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/preserve-what-you-did-not-touch.md
x-okfbp-source-sha256: "d9c197b4e976f43dbdde339b556e3a32ec42449fd54bd7ae2258288e4467eaca"
---

# Conservar cada byte que no se tocó, y demostrarlo con bundles reales

Cuando una herramienta escribe en una página, toda línea que no pretendía cambiar debe salir idéntica byte a byte: las demás claves, su orden, sus comillas, los comentarios, los finales de línea y el cuerpo. Conviene probarlo con bundles reales escritos por personas, no solo con fixtures propios. La nuestra superó sus fixtures y aun así tenía tres defectos.

## Por qué importa

La especificación lo pide. Un productor que modifica un archivo existente NO DEBERÍA reformatear los valores que no cambió, y DEBE conservar las claves que no conoce ([OKF v0.3 §4, §4.1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Un productor que regenera un `index.md` DEBE conservar su frontmatter (§8.1).

Importa también para la revisión. Si una herramienta que registra un hash reordena además veinte claves, el diff oculta el único cambio que importaba, y los revisores se acostumbran a no leer los diffs de las herramientas.

## Qué hicimos

Nuestra herramienta de trazabilidad edita el frontmatter línea por línea, en lugar de cargar el YAML y volver a volcarlo. Al volcar un mapeo ya analizado se pierden los comentarios, el estilo de comillas, el orden de las claves y las listas en estilo de flujo, así que se reescribirían líneas que nadie tocó.

Para probarlo, tomamos cuatro bundles reales: la documentación de la propia herramienta y la de otros tres proyectos, unos 450 documentos en total. Para cada clave de cada documento, la prueba escribe un valor nuevo y luego compara el resultado con el original:

```text
for each document D in the bundle:
    original = read_bytes(D)
    for each key K in frontmatter(D):
        written = tool.set(D, K, new_value_for(K))
        assert parse(written)[K] == new_value_for(K)
        assert lines_outside(K, written) == lines_outside(K, original)
        assert body(written) == body(original)
    repeat the whole loop on a copy of D with CRLF line endings
```

Las copias con CRLF tenían que producir los mismos hallazgos y el mismo resultado escrito.

## Qué encontró la prueba

La prueba de ida y vuelta encontró tres defectos, y los tres habían superado nuestros propios fixtures.

1. **Las listas y los mapeos anidados salían como texto.** Un valor anidado se escribía como una cadena en la notación propia del lenguaje de programación, no como YAML.
2. **Los rangos de las claves se adivinaban por el aspecto de las líneas.** La herramienta decidía dónde terminaba el valor de una clave por la sangría y la forma de las líneas. Cuatro formas escritas a mano rompían el frontmatter: un comentario en la columna 0 en medio de una lista, una clave entre comillas, una lista en estilo de flujo que se cerraba en la columna 0 y una cadena entre comillas que continuaba en la columna 0. La corrección fue tomar el rango de cada clave de las posiciones que da el analizador de YAML, no del texto.
3. **Los archivos CRLF pasaban a LF.** Cada escritura convertía todo el archivo a finales de línea LF, de modo que un cambio de una clave aparecía como un cambio en todas las líneas.

Tras las correcciones, el validador oficial notificó 0 errores en los cuatro bundles.

```text
round-trip: 4 bundles, every document, every key written once
  lines outside the written key changed:   0
  body bytes changed:                      0
  CRLF copies, same findings and output:   yes
```

## Qué cuesta y cuándo no conviene hacerlo

Editar línea a línea exige más código que cargar y volcar. Hace falta la información de posición del analizador, y hay que manejar cada forma de YAML que la gente escribe de verdad. La prueba de ida y vuelta necesita bundles reales contra los que ejecutarse, y esos bundles tienen que copiarse a la configuración de pruebas y mantenerse al día.

Se puede prescindir de la edición línea a línea si ninguna persona edita nunca el frontmatter que escribe la herramienta y nadie revisa sus diffs: un bundle generado que se reconstruye desde cero en cada ejecución puede volcarse libremente. No se puede prescindir de ella en las páginas que las personas escriben a mano. De ahí vienen las formas extrañas.

Que la batería de fixtures pase no es motivo para fiarse. Nuestros fixtures los escribieron las mismas personas que escribieron el analizador, así que contenían las formas que el analizador esperaba. Las cuatro formas que lo rompían vinieron de manos ajenas.

## Cómo lo sabemos

Lo medimos una vez, en cuatro bundles reales de unos 450 documentos, escribiendo cada clave de cada documento, con y sin finales de línea CRLF. Las cifras anteriores salen de esa ejecución. Los bundles de cada equipo contendrán otras formas escritas a mano; conviene ejecutar la ida y vuelta sobre los propios. Una página relacionada trata el lado de YAML del mismo problema: [Lo que el frontmatter no pudo hacer por sí solo](../limits/what-yaml-alone-cannot-do.md).
