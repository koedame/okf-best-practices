---
type: Pitfall
title: Las herramientas genéricas ignoran las claves de extensión
description: Una herramienta genérica de OKF conserva las claves x-, pero no las lee como relaciones, así que los enlaces guardados solo en el frontmatter son invisibles para los visores y las herramientas de grafos. Generar las mismas relaciones en el cuerpo como enlaces Markdown ordinarios.
tags: [extensions, links, interoperability]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/generic-tools-ignore-your-extensions.md
x-okfbp-source-sha256: "77f489cfe620f80fb681676f12807dff0b4e9f30f7b6c24471cc7ebd51c4bec4"
---

# Las herramientas genéricas ignoran las claves de extensión

Si una herramienta guarda las relaciones en una clave de extensión, el resto de las herramientas de OKF verán esas páginas como desconectadas. La especificación obliga a las demás herramientas a conservar las claves propias, no a entenderlas. Conviene poner además las relaciones en el cuerpo, como enlaces Markdown ordinarios que escriba la propia herramienta.

Lo que dice esta página está razonado a partir de la especificación y de una decisión de diseño que tomamos. No ejecutamos cada herramienta genérica sobre nuestro bundle para comprobar que no veía las conexiones.

## Qué promete la especificación y qué no

La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) reserva el prefijo `x-` para los productores: las versiones futuras no definirán claves que empiecen por `x-`, y los productores deben nombrar sus claves `x-<producer>-<name>` (OKF v0.3 §4.1). Los consumidores no deben rechazar claves desconocidas, y un productor que modifica un archivo existente debe conservarlas (OKF v0.3 §4.1, §11).

Se trata de una promesa de transportar los datos sin riesgo. No es una promesa de interpretarlos. El grafo del bundle se define como los enlaces a conceptos dentro del bundle más las conexiones que dan los campos de ruta con nombre, como `resource`, `sources[].resource` y `superseded_by` (OKF v0.3 §6.2, §6.4). Una clave de extensión no es ninguno de ellos. Un enlace no tiene tipo (OKF v0.3 §2), y las relaciones con tipo figuran como consideradas y aplazadas (OKF v0.3 §12.2).

## Qué significó esto para nosotros

La herramienta de trazabilidad que usamos registra que un diseño deriva de un requisito y que una prueba lo verifica. Esas relaciones tienen tipo, y los enlaces del cuerpo no pueden llevar un tipo, de modo que la herramienta las guarda en una clave de extensión:

```yaml
---
type: Design
title: Order export module
description: Which module writes the nightly order export, and which requirements it serves.
x-acme-id: DES-0007
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: derived-from
    target: REQ-0014
---
```

Un visor genérico que lea este bundle dibuja `DES-0007` sin ninguna conexión. Un agente que sigue los enlaces de una página a otra nunca llega a los requisitos. La información está en el archivo y solo nuestra propia herramienta puede verla.

## Qué hicimos: generar los enlaces en el cuerpo

La herramienta escribe las mismas relaciones al final del cuerpo, entre dos marcas, como enlaces Markdown corrientes con rutas relativas:

```markdown
<!-- acme-generated-links: start -->
## Related pages

- Derives from: [REQ-0012 Export runs nightly](../requirements/REQ-0012.md)
- Derives from: [REQ-0014 Export is idempotent](../requirements/REQ-0014.md)
- Verified by: [TEST-0031 Export twice, compare](../tests/TEST-0031.md)
<!-- acme-generated-links: end -->
```

Tres reglas hacen que sea seguro:

1. **El frontmatter es la fuente; el bloque es la salida.** Ni las personas ni los agentes editan entre las marcas. La herramienta reescribe el bloque a partir de la clave de extensión en cada compilación.
2. **El bloque queda fuera de la huella digital de la página.** Regenerarlo no debe hacer que la página parezca modificada ni enviar a revisión las páginas que dependen de ella. Véase [calcular la huella digital sobre el contenido normalizado](../extensions/fingerprint-normalized-content.md).
3. **El bloque usa la forma de enlace de la especificación.** `[texto](destino)` con una ruta relativa a la página (OKF v0.3 §6, §6.1). Un `[[wikilink]]` no es un enlace según la especificación y no serviría de nada.

El tipo de relación se conserva como palabras en la línea del enlace. Una herramienta genérica ve una conexión sin tipo, que es lo único que define la especificación; una persona que lee la página ve el tipo.

## Qué cuesta y cuándo no conviene hacerlo

- **Duplicación.** El mismo dato vive en dos lugares. Generar uno a partir del otro elimina el riesgo de que se desajusten, pero solo si nadie edita el bloque a mano. Si la herramienta no puede regenerarlo en cada compilación, las dos copias acabarán desajustadas.
- **Páginas más largas y diffs con más ruido.** Cada cambio en una relación aparece dos veces en la revisión: una en el frontmatter y otra en el cuerpo.
- **Omitirlo cuando ninguna otra herramienta lee el bundle.** Si solo la propia herramienta va a abrir estos archivos, el bloque del cuerpo no aporta nada. Conviene añadirlo al publicar el bundle, al entregarlo a agentes que siguen enlaces o al usar un visor de OKF.

El mismo razonamiento vale para otros datos guardados en claves de extensión. Un hash en `x-acme-sha256` lo comprueba el checker propio y nada más; otra herramienta trata la entrada correspondiente de `sources` como una referencia ordinaria. Eso es aceptable, siempre que no se espere que la otra herramienta note que el hash es incorrecto. La lista más amplia de lo que el frontmatter no puede hacer por sí solo está en [lo que el frontmatter no pudo hacer por sí solo](what-yaml-alone-cannot-do.md).

## Cómo lo sabemos

El argumento se apoya en las definiciones que da la especificación de enlace, campo de ruta y grafo del bundle (OKF v0.3 §2, §4.1, §6.2, §6.4). Nuestra herramienta de trazabilidad genera un bloque en el cuerpo a partir de su clave de extensión desde que la adoptamos. No probamos cada herramienta genérica de OKF para confirmar que ignora la clave de extensión, y una herramienta que conozca las claves de un productor podría leerlas. Conviene comprobarlo con las herramientas de las que se dependa.
