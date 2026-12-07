---
type: Pitfall
title: Un sello trivial sobre un cambio real lo oculta al nivel de confianza y a la comprobación permanente
description: "OKF permite que una edición sin significado deje generated.at como está, y nuestra herramienta va más allá: mantiene confirmados los enlaces descendentes tras un sello trivial. Usado sobre una edición que cambia el significado, ese sello conserva la revisión humana anterior y no provoca ninguna nueva comprobación en las páginas descendentes; solo el informe de diferencias de ese cambio lo sigue mostrando. Conviene usarlo solo cuando no ha cambiado nada en lo que se apoya un lector, y auditar lo que se selló así."
tags: [trust, review, traceability]
x-okfbp-nav-title: "Sellos triviales sobre cambios reales"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/trivial-stamps-hide-real-changes.md
x-okfbp-source-sha256: "6730026d631b504f7ff5dc9f04e76e952a8a3330b8e10e475ca3b901ad347435"
---

# Un sello trivial sobre un cambio real lo oculta al nivel de confianza y a la comprobación permanente

Una edición «trivial» es la que no cambia el significado: una errata, el formato, un enlace reparado. Registrar una edición como trivial conserva la revisión de la página y sus enlaces descendentes tal como estaban. Para una errata es exactamente lo que se busca, y para un cambio de significado, exactamente lo contrario. Ante la duda, mejor no marcarla como trivial.

## Qué dice la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define `generated.at` como el último cambio significativo del contenido, y dice que los espacios en blanco, el formato y las reparaciones de enlaces no lo actualizan (OKF v0.3 §5.2). Como un evento `verified` solo cuenta cuando no es más antiguo que `generated.at` (OKF v0.3 §5.3), una edición que deja `generated.at` como está deja también en vigor la revisión humana.

La especificación indica con ejemplos qué es significativo, pero no comprueba la afirmación: lo decide quien registra la edición.

## Qué ocurrió

Nuestra herramienta de trazabilidad registra las ediciones con un comando de sellado. Un sello normal adelanta `generated.at` y la huella digital de la página. Los documentos descendentes que enlazan a la página guardan la huella digital que comprobaron por última vez, así que un sello normal hace que cada uno de ellos informe de que hay que volver a comprobarlo.

La herramienta tiene también un sello trivial, para erratas, formato y reparaciones de enlaces, que deja `generated.at` como está. Hacía poco que lo habíamos ampliado para cubrir la sustitución de una palabra por su equivalente del glosario, siempre que el significado no cambie en absoluto. Pero incluso un sello trivial cambiaba la huella digital de la página, así que todos los enlaces descendentes seguían pidiendo volver a comprobarse. Cada reformulación producía una oleada de comprobaciones que alguien tenía que confirmar enlace por enlace, aunque quien escribió ya había registrado que no cambiaba nada en el significado.

Por eso cambiamos el sello trivial: ahora también adelanta los enlaces descendentes que estaban al día, que así siguen confirmados y no informan de nada.

El efecto fue el que queríamos. En una pasada por los documentos de la propia herramienta, 13 se reformularon y se sellaron como triviales, y 27 enlaces descendentes que estaban confirmados siguieron confirmados. En una pasada mayor sobre el mismo conjunto, los títulos, las descripciones y los párrafos iniciales de unos 100 documentos se reescribieron según una nueva regla de redacción y se sellaron como triviales, y se conservaron sus revisiones humanas.

Ese costo es la trampa de la que trata esta página: la detección se redujo a propósito. Una edición que cambia el significado pero se sella como trivial ya no llega a los lugares que la gente mira después: la revisión humana sigue vigente, y la comprobación permanente de la herramienta nunca pide a los documentos descendentes que vuelvan a leerla. Solo el informe de diferencias de ese cambio concreto lo sigue mostrando.

Lo probamos en una copia de los propios documentos de la herramienta. Tomamos los 15 documentos que tenían una revisión humana vigente y le hicimos a cada uno una edición que invertía su significado: una frase añadida que decía que el requisito no se aplica. Registramos cada edición una vez con un sello normal y otra con un sello trivial, restaurando la copia entre una y otra.

| Después de la edición | Sello normal | Sello trivial |
|---|---|---|
| Nivel de confianza | sin verificar en 15 de 15 | revisado por una persona en 15 de 15 |
| Enlaces descendentes que la comprobación permanente pidió volver a comprobar | unos 100 | 0 |
| Listado en «content changed, review kept» del informe de diferencias | 0 de 15 | 15 de 15 |
| Documentos descendentes listados para revisión en el informe de diferencias | listados en 15 de 15 | listados en 15 de 15 |

Así, el sello trivial ocultó todos estos cambios de significado al nivel de confianza y a la comprobación permanente. El informe de diferencias seguía mostrándolos, pero solo a quien leyera el informe de ese cambio.

## Qué hicimos

**Una regla para quien escribe: ante la duda, no.** La guía para agentes y personas dice que un sello trivial es para erratas, formato, reparaciones de enlaces y sustituciones del glosario que no cambian el significado, y para nada más. Si un documento descendente pudiera necesitar volver a leerse, se registra un sello normal. Escribimos también: nunca usar `confirm` ni un sello trivial para hacer desaparecer un hallazgo. Es mejor dejar el hallazgo e informar de él.

**Una auditoría para los revisores.** El informe de diferencias de la herramienta lista todos los documentos cuyo contenido cambió mientras se conservaba su revisión, lo que abarca los sellos triviales y las ediciones sin registrar:

```text
Content changed, review kept (check that the change is only wording):
- REQ-0014 Retry limits per job type        trivial stamp
- DES-0012 Retry queue                      not stamped
```

Un revisor puede leer estas diferencias y comprobar cada afirmación de «solo cambia la redacción» sin ningún ajuste adicional. El informe de estado de la herramienta señala además los requisitos que se reescribieron sin que se moviera nada en los documentos descendentes.

**Lo que un sello trivial no toca.** No adelanta las huellas digitales del código ni de las pruebas, ni los resultados de pruebas, ni los registros de revisión, y no adelanta los enlaces que ya necesitaban volver a comprobarse. Solo avanzan los enlaces que estaban al día.

## Qué cuesta y cuándo no conviene hacerlo

- La auditoría solo funciona si alguien la lee. Un sello trivial mal usado y nunca auditado es invisible.
- El criterio de quien escribe es la única barrera. Como los agentes hacen la mayor parte de las reformulaciones, ese criterio es el de un agente. Por eso la regla es «ante la duda, no», y por eso existe la auditoría.
- Si la herramienta no propaga las comprobaciones hacia los documentos descendentes, la mitad descendente de este problema no se aplica. La mitad de la revisión sí, porque viene de la regla de la especificación para `generated.at`.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Las comprobaciones repetidas tras cada reformulación las sufrimos de primera mano, y fueron lo que motivó el cambio. Las cifras de esas pasadas (13 documentos y 27 enlaces, unos 100 documentos) salen de los registros de la propia herramienta.

El abuso en sí lo probamos en una copia, como se describe arriba: 15 documentos, dos condiciones cada uno, una ejecución por condición, con el nivel de confianza calculado por el script de consumidor publicado junto a la especificación y los enlaces contados por el lint y el informe de diferencias de nuestra herramienta. La edición era artificial, la misma frase cada vez, y todos los documentos tenían al menos dos documentos descendentes. En un documento sin enlaces descendentes, solo se aplica la mitad que afecta a la revisión.

No tenemos un recuento de cambios de significado reales que se colaran por un sello trivial. Encontrarlos exigiría que una persona leyera cada diferencia sellada como trivial.
