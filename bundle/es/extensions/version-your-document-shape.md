---
type: Practice
title: Dar a cada documento la versión de su forma
description: Si la forma del frontmatter de una herramienta puede cambiar, conviene registrar en cada documento, en una clave x-, qué forma sigue. Así las actualizaciones migran solo los documentos que lo necesitan, y se sigue detectando un documento antiguo que llega desde otra rama después de la actualización.
tags: [extensions, versions, tools, migration]
x-okfbp-nav-title: "Versión de la forma del documento"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/version-your-document-shape.md
x-okfbp-source-sha256: "b87bc3782f984402cc3cb522b01c26c26ed099b354a8dee04f2283ed1d04d502"
---

# Dar a cada documento la versión de su forma

Cuando una herramienta define sus propias claves, su forma cambiará: una clave se renombra, una lista pasa a ser un mapeo, un valor se mueve. Conviene registrar en cada documento qué versión de la forma sigue. Un ajuste para todo el proyecto no basta, porque los documentos escritos antes y después de una actualización acabarán conviviendo.

## Por qué no basta una versión para todo el proyecto

La especificación prevé una versión para todo el bundle: el `index.md` de la raíz del bundle PUEDE declarar `okf_version` ([OKF v0.3 §8.1, §12](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Eso cubre la forma de la propia especificación. No dice nada sobre la forma de las claves `x-` propias, y es un único valor para todo el bundle.

Un único valor por proyecto falla en un caso común. Se actualiza el proyecto y se migran todos los documentos, pero mientras tanto una rama que empezó antes de la actualización añade o edita documentos con la forma antigua, y después se incorpora. El ajuste del proyecto dice «forma nueva», los documentos nuevos dicen «forma antigua», y nada indica cuál es cuál.

## Qué hicimos

Nuestra herramienta de trazabilidad escribe la versión de su forma en cada documento que gestiona:

```yaml
---
type: Requirement
title: Exports finish before the morning
description: The nightly export completes before the first people start work.
x-acme-shape-version: "3"
x-acme-relations:
  - type: refines
    target: ../needs/timely-reports.md
---
```

Las reglas que la acompañan:

- **La herramienta escribe la clave; las personas no.** Nadie edita la versión a mano.
- **Una comprobación lista lo que hay que migrar.** `upgrade --check` imprime los ID de los documentos cuya versión es anterior a una migración y cuyo contenido todavía no tiene la forma nueva. La versión acota la búsqueda; el contenido decide. Un documento con una versión antigua pero cuyo contenido ya tiene la forma nueva no aparece en la lista.
- **La migración toca solo esos documentos.** `upgrade` migra los documentos listados y adelanta su versión. Los documentos que ya tienen la forma actual no se reescriben, así que el diff muestra solo migraciones reales.
- **Una versión ausente significa «antes de que existieran las versiones».** Los documentos sin la clave se tratan como escritos por la última versión de la herramienta anterior a la incorporación de la clave. Una migración automática escribe la clave la primera vez.
- **Un documento más nuevo que la herramienta no se toca.** Si un documento indica una versión que la herramienta no conoce, la herramienta se niega a reescribirlo o migrarlo, y su linter informa de un error. Una copia antigua de la herramienta en la máquina de alguien no puede hacer retroceder documentos más nuevos.

```text
$ acme-trace upgrade --check
2 documents are on an older shape (current: 3)
  REQ-0031  version 2  (merged from another branch)
  DES-0007  version 2
run `acme-trace upgrade` to migrate them
```

## Qué cuesta y cuándo no conviene hacerlo

- Una clave más en cada página gestionada. Los lectores que no ejecutan la herramienta ven un número que no pueden interpretar.
- Cada cambio de forma necesita una migración escrita, y la herramienta tiene que conservar las migraciones antiguas para los documentos que se saltan versiones.
- El error de «más nuevo que la herramienta» obliga a que todas las personas actualicen la herramienta antes de trabajar con documentos actualizados. Para eso está, pero no deja de ser un obstáculo.

No conviene añadir una versión por documento si la herramienta nunca cambia la forma de lo que escribe, si los documentos se regeneran siempre desde cero o si solo una rama los escribe. En esos casos basta un ajuste para todo el bundle.

El mismo problema se repite un nivel más arriba. La propia especificación es anterior a la 1.0, y una versión menor PUEDE contener cambios importantes (OKF v0.3 §12). Conviene declarar `okf_version` en la raíz del bundle para que un consumidor sepa qué reglas siguen las páginas ([Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](../versions/four-breaking-changes-in-two-upgrades.md)).

## Cómo lo sabemos

Nivel de evidencia: `measured`, en copias. El diseño salió de razonar sobre cómo se incorporan las ramas, no de un incidente, y no tenemos un recuento de cuántas veces la comprobación ha detectado un documento antiguo en el uso real. En su lugar, probamos el mecanismo.

En una copia de los documentos de la propia herramienta, guardamos las versiones antiguas de 10 documentos que necesitaban la migración más reciente, ejecutamos `upgrade` y después volvimos a poner las 10 versiones antiguas, como haría la incorporación de una rama antigua. Antes de volver a ponerlas, `upgrade --check` no listaba ninguna; después, listaba las 10. En una segunda copia, de un bundle totalmente actualizado, cambiamos solo la clave de versión en 10 documentos: en 5 la quitamos y en otros 5 pusimos un valor antiguo, sin tocar su contenido, que ya tenía la forma nueva. Ninguno apareció en la lista, y para eso sirve la comprobación del contenido. Cada prueba se ejecutó una vez. En la primera copia, el proyecto aún tenía dos decisiones de actualización pendientes; no repetimos la prueba con todas las decisiones tomadas.

Para nosotros, las versiones mezcladas son el estado normal. En 23 de nuestros 24 bundles de trazabilidad, los documentos llevan entre 2 y 94 valores de versión distintos. El valor registra la versión de la herramienta que escribió el documento por última vez, así que un valor distinto no siempre significa una forma distinta. En los documentos de la propia herramienta, `upgrade --check` listó unos 160 de unos 650 documentos para la migración más reciente.
