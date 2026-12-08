---
type: Practice
title: Calcular la huella digital sobre el contenido normalizado, no sobre el archivo en bruto
description: Construir la huella digital de una página a partir de type, title, description y un cuerpo normalizado, de modo que los espacios en blanco, los finales de línea, las ediciones de enlaces y las secciones generadas no cuenten como cambio. Un hash del archivo en bruto señala ediciones que no cambiaron ningún significado y hace que todas las páginas dependientes parezcan desactualizadas.
tags: [extensions, fingerprints, staleness]
x-okfbp-nav-title: "Huella digital del contenido normalizado"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/fingerprint-normalized-content.md
x-okfbp-source-sha256: "f45a029ac29a47c8c541be701d1b2bf4d2a6605d966e87e6876407edb31c3246"
---

# Calcular la huella digital sobre el contenido normalizado, no sobre el archivo en bruto

Si se registra la huella digital de una página para poder saber después si cambió, conviene construirla con las partes que tienen significado, una vez normalizadas. Un hash del archivo en bruto cambia cuando alguien elimina espacios al final de línea, cuando un checkout en Windows convierte los finales de línea o cuando una herramienta reescribe una sección generada. Y cada uno de esos cambios obliga, sin motivo, a volver a comprobar todas las páginas que dependen de esa página.

## El problema que crea un hash en bruto

Nuestra herramienta de trazabilidad registra las dependencias entre documentos. Cuando el documento B depende del documento A, B guarda la huella digital que tenía A cuando alguien confirmó por última vez que B seguía siendo coherente con A. Si la huella digital de A cambia, B queda marcado para volver a comprobarlo.

Con un hash de los bytes en bruto de A, cualquiera de estas cosas marcaría B:

- añadir una línea en blanco a A,
- un checkout en otro sistema operativo que convierta LF en CRLF,
- una herramienta que registre `verified` en el frontmatter de A,
- regenerar la lista de enlaces al final de A,
- que alguien confirme A sin cambiar una palabra.

Nada de eso cambia aquello en lo que se apoyaba B.

Medimos con qué frecuencia ocurre esto en la práctica. Tomamos todos los commits que modificaron un documento de trazabilidad en dos repositorios, unas 8700 modificaciones en uno y unas 7200 en el otro, y calculamos la huella digital del documento antes y después de cada una. Un hash del archivo en bruto cambia, por definición, en cada modificación. La huella digital normalizada se mantuvo igual en el 69 % y el 70 % de ellas. Si se pondera por el número de documentos que enlazan con cada documento modificado, se evitaron el 52 % y el 66 % de las nuevas comprobaciones que habría pedido un hash en bruto. Casi todas estas modificaciones tocaban solo frontmatter fuera de las cuatro partes (enlaces, registros de confianza, datos de control de la herramienta); el resto fueron espacios en blanco y líneas en blanco en el cuerpo, o la sección generada. Los finales de línea por sí solos no cambiaron nunca en ninguno de los dos historiales.

La especificación aplica el mismo criterio a `generated.at`: marca el último cambio significativo del contenido, y los cambios en espacios en blanco, formato o reparación de enlaces no lo actualizan ([OKF v0.3 §5.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Una huella digital debería seguir la misma regla.

## Qué hicimos

La huella digital son los primeros 16 caracteres hexadecimales de un SHA-256 calculado sobre cuatro partes: `type`, `title`, `description` y el cuerpo tras la normalización.

```text
fingerprint(page):
    body = page.body
    body = remove_generated_section(body)      # text between the tool's begin/end markers
    body = body.replace("\r\n", "\n")
    body = strip_trailing_whitespace_on_each_line(body)
    body = collapse_runs_of_blank_lines(body)
    material = join("\n", page.type, page.title, page.description, body)
    return sha256(material).hex()[:16]
```

Lo que esto deja fuera, a propósito:

- **Las demás claves de frontmatter.** Los enlaces, los registros de confianza y los datos de control de la herramienta no son contenido. Registrar una comprobación no debe parecer una edición.
- **La sección generada.** La herramienta escribe una lista de enlaces al final de cada página entre dos comentarios marcadores. Regenerarla no cambia la huella digital.
- **Los finales de línea y los espacios al final de línea.**

La misma normalización se aplica cuando un bundle apunta a otro. La huella digital comprobada que se guarda para un documento de otro bundle es esta huella digital, no un hash del archivo en bruto, así que, si el otro bundle confirma su página o añade una línea en blanco, el nuestro no queda marcado.

Para los archivos de código que describen los documentos, calculamos el hash del archivo después de convertir CRLF en LF. Dos personas que hacen checkout del mismo commit en sistemas operativos distintos obtienen el mismo hash.

```yaml
x-acme-relations:
  - type: uses
    target: ../modules/export-pipeline.md
    checked_fingerprint: 4c7d0e9a12b3f655    # fingerprint of the target when last confirmed
```

Cuando `checked_fingerprint` deja de coincidir con la huella digital actual del destino, se informa de que el enlace necesita otra comprobación.

## Qué cuesta y cuándo no conviene hacerlo

- **Una regla de normalización es una decisión que hay que mantener estable.** Si se cambia, todas las huellas digitales guardadas dejan de coincidir a la vez. Conviene tratarla como parte de la forma del documento y versionarla ([Dar a cada documento la versión de su forma](version-your-document-shape.md)).
- **Algunos cambios reales se cuelan.** Un cambio solo en una clave ajena a las cuatro partes no mueve la huella digital. Es intencionado, pero hay que asumirlo: si una clave tiene significado para los lectores, conviene añadirla al material.
- **Algunos cambios sin significado siguen contando como cambio.** Reformular una frase sin cambiar su significado cambia la huella digital. Una herramienta no puede distinguirlo; una persona que marque la edición como trivial sí ([Un sello trivial sobre un cambio real lo oculta al nivel de confianza y a la comprobación permanente](../trust/trivial-stamps-hide-real-changes.md)).

Si nada depende de la huella digital de una página y solo se quiere saber si un archivo cambió en absoluto, un hash en bruto o el propio identificador de objeto del sistema de control de versiones es más sencillo y basta.

Conviene tener un solo mecanismo de huella digital por tarea. Una vez tuvimos dos que hacían lo mismo en el mismo bundle; véase [Dos mecanismos de huella digital acabaron haciendo el mismo trabajo](../staleness/one-fingerprint-mechanism.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`. El diseño partió de un razonamiento sobre lo que queríamos que detectara la huella digital y sobre la definición de cambio significativo de la especificación. La comparación con hashes del archivo en bruto descrita arriba se ejecutó una vez sobre el historial completo de cada uno de los dos repositorios. En ella se aplicó la regla de normalización actual a todas las versiones pasadas, y se ponderó con los enlaces actuales, no con los que había en el momento de cada commit. «Sin cambio de significado» quiere decir aquí solo que el cambio quedó fuera de las cuatro partes; si una clave fuera de ellas tiene significado para los lectores, algunas de esas modificaciones fueron cambios reales. La proporción depende de cuántos datos de control escriben las herramientas en el frontmatter: en un bundle cuyo frontmatter cambia poco, la diferencia será menor.

La parte de CRLF se apoya en la experiencia, no en este recuento: una prueba de ida y vuelta sobre bundles reales descubrió que nuestra herramienta convertía a LF los archivos CRLF cada vez que escribía ([Conservar cada byte que no se tocó, y demostrarlo con bundles reales](preserve-what-you-did-not-touch.md)).
