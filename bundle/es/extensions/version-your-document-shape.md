---
type: Practice
title: Dar a cada documento la versión de su forma
description: Si la forma del frontmatter de una herramienta puede cambiar, conviene registrar en cada documento, en una clave x-, qué forma sigue. Así las actualizaciones migran solo los documentos que lo necesitan, y un documento antiguo que se incorpora desde otra rama después de la actualización sigue siendo detectado.
tags: [extensions, versions, tools, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/version-your-document-shape.md
x-okfbp-source-sha256: "7aaf4c51735b6ec57b35585f2a575f398fbb0c91ae6b331754731171527eb9c0"
---

# Dar a cada documento la versión de su forma

Cuando una herramienta define sus propias claves, su forma cambiará: una clave se renombra, una lista pasa a ser un mapeo, un valor se mueve. Conviene registrar en cada documento qué versión de la forma sigue. Un ajuste a nivel de proyecto no basta, porque los documentos escritos antes y después de una actualización acabarán conviviendo.

## Por qué no basta una versión para todo el proyecto

La especificación tiene una versión a nivel de bundle: el `index.md` de la raíz del bundle PUEDE declarar `okf_version` ([OKF v0.3 §8.1, §12](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Eso cubre la forma de la propia especificación. No dice nada sobre la forma de las claves `x-` propias, y es un único valor para todo el bundle.

Un único valor por proyecto falla en un caso común. Se actualiza el proyecto y se migran todos los documentos. Mientras tanto, una rama que empezó antes de la actualización añade o edita documentos con la forma antigua. Esa rama se incorpora. El ajuste del proyecto dice «forma nueva», los documentos nuevos dicen «forma antigua», y nada indica cuál es cuál.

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

Las reglas que la rodean:

- **La herramienta escribe la clave; las personas no.** Nadie edita la versión a mano.
- **Una comprobación lista lo que hay que migrar.** `upgrade --check` imprime los ID de los documentos cuya versión es anterior a la de la herramienta.
- **La migración toca solo esos documentos.** `upgrade` migra los documentos listados y adelanta su versión. Los documentos que ya tienen la forma actual no se reescriben, así que la diferencia muestra solo migraciones reales.
- **Una versión ausente significa «antes de que existieran las versiones».** Los documentos sin la clave se tratan como escritos por la última versión de la herramienta anterior a la incorporación de la clave. Una migración automática escribe la clave la primera vez.
- **Un documento más nuevo que la herramienta no se toca.** Si un documento indica una versión que la herramienta no conoce, la herramienta se niega a reescribirlo o migrarlo, y su comprobación de estilo notifica un error. Una copia antigua de la herramienta en la máquina de alguien no puede hacer retroceder documentos más nuevos.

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
- El error de «más nuevo que la herramienta» obliga a que todas las personas actualicen la herramienta antes de trabajar con documentos actualizados. Es precisamente el objetivo, pero es un obstáculo.

No conviene añadir una versión por documento si la herramienta nunca cambia la forma de lo que escribe, si los documentos se regeneran siempre desde cero o si solo una rama los escribe. En esos casos basta un ajuste a nivel de bundle.

El mismo problema existe un nivel más arriba. La propia especificación es anterior a la 1.0, y una versión menor PUEDE contener cambios importantes (OKF v0.3 §12). Conviene declarar `okf_version` en la raíz del bundle para que un consumidor sepa qué reglas siguen las páginas ([Cuatro cambios importantes en dos actualizaciones](../versions/four-breaking-changes-in-two-upgrades.md)).

## Cómo lo sabemos

Es una decisión de diseño, razonada a partir de cómo se incorporan las ramas, no una lección de un incidente. No hay un incidente registrado detrás, ni un recuento de cuántas veces la comprobación ha detectado un documento antiguo desde entonces.
