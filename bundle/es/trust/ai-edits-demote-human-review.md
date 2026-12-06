---
type: Practice
title: Cuando un agente reescribe una página, la revisión humana pasa a ser historial
description: Con OKF v0.3, una revisión anterior al último cambio significativo deja de contar, así que cada reescritura de un agente deja una página sin verificar. Mantuvimos esa regla, hicimos que cada agente liste las revisiones que descartó y limitamos la revisión humana a los requisitos después de que solo 9 de unos 300 documentos conservaran una revisión vigente.
tags: [trust, review, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/ai-edits-demote-human-review.md
x-okfbp-source-sha256: "82dcee616148ff32e5f6322807165c12726ab5b930e3ec723b301af64588ac51"
---

# Cuando un agente reescribe una página, la revisión humana pasa a ser historial

Una revisión humana cubre el texto que la persona leyó. Cuando un agente cambia el significado de ese texto, la revisión deja de aplicarse, y así lo establece OKF v0.3: la página vuelve a quedar sin verificar. No conviene buscar un modo de sortearlo. Conviene construir el proceso sobre esa regla.

## Qué dice la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define `generated.at` como el último cambio significativo del contenido; los espacios en blanco, el formato y las reparaciones de enlaces no lo actualizan (OKF v0.3 §5.2). Un evento `verified` solo cuenta si su `at` no es anterior a `generated.at`, y el nivel de confianza se calcula únicamente a partir de esos eventos vigentes (OKF v0.3 §5.3). Es uno de los dos cambios importantes de v0.2 a v0.3: una página ahora puede dejar de estar revisada por una persona (OKF v0.3 §13.1).

```yaml
# A reviewer read the page at t2, after it was written at t1.
generated: { by: "team:acme", at: "<t1>" }
verified:
  - { by: "human:docs-lead", at: "<t2>" }  # current: human-reviewed
```

```yaml
# An agent changed the meaning at t3 and recorded it.
generated: { by: "team:acme", at: "<t3>" }
verified:
  - { by: "human:docs-lead", at: "<t2>" }  # t2 is earlier than t3: history, not current
# tier: unverified
```

La entrada `verified` sigue ahí. Es historial. Nada la borra y nada la tiene en cuenta.

## Qué ocurrió

Nuestros documentos de trazabilidad (necesidades, requisitos, diseños, diseños de pruebas) los redactan y actualizan en su mayoría agentes de programación. Nuestra herramienta registra cada edición significativa con un comando de sellado que adelanta `generated.at` y la huella digital de la página. Calcula el nivel de confianza a partir de las reglas anteriores y no lo almacena.

Por tanto, cada edición de un agente dejaba sin efecto la revisión humana de la página que tocaba. En un bundle de unos 300 documentos, 9 tenían una revisión humana vigente. La pantalla de estado informaba de unos 290 documentos sin revisar. Esa cifra era cierta e inútil: no decía a nadie por dónde empezar, y nunca bajaría mientras los agentes siguieran editando.

Había además un riesgo más discreto. El comando de verificación humana de la herramienta registra el actor que se le dé, y cualquiera puede ejecutarlo. Nada en la herramienta impide que un agente escriba por sí mismo `human:docs-lead` para que una página vuelva a parecer revisada.

## Qué hicimos

![Solo una nueva revisión humana restablece «revisado por una persona»; las ediciones que conservan el significado no la eliminan.](ai-edits-demote-human-review.svg)

**Mantuvimos la regla.** La guía de nuestra herramienta lo dice sin rodeos: perder la revisión tras una reescritura no es un defecto, es el centro del diseño. Una revisión que sobreviviera a un cambio de significado afirmaría que una persona aprobó un texto que nunca vio.

**Cada agente informa de las revisiones que descartó.** El informe de fin de trabajo debe listar, por ID, cada documento cuya revisión humana pasó a ser historial, y pedir una nueva revisión:

```text
Reviews dropped by this change (please review again):
- REQ-0014 Retry limits per job type
- REQ-0021 Alert when the queue is older than one hour
```

**Nadie registra una revisión por otra persona.** `human:<id>` se escribe solo cuando esa persona revisó esa página, la nombró y dijo que la había revisado. Los agentes nunca lo escriben. Quien implementó algo tampoco lo juzga: un agente que comprueba el trabajo de otro lo hace en una sesión aparte y conserva la evidencia.

**La revisión humana cubre solo la capa de intención.** Dejamos de pedir a una persona que revise todos los documentos. La configuración de nuestro proyecto nombra los tipos de documento que necesitan revisión humana, y los bundles nuevos con los perfiles de arranque más ligeros nombran solo necesidades y requisitos. Los diseños, los diseños de pruebas y el resto se etiquetan como juzgados solo por agentes. Los protegen las huellas digitales, la nueva comprobación de los enlaces y las pruebas. La pantalla de estado cuenta las revisiones solo dentro de ese ámbito y muestra los demás documentos como «fuera de la revisión humana», no como «sin revisar». No añadimos un nivel de confianza: fuera del ámbito, una página sin revisión humana sigue sin verificar según las reglas de la especificación.

**Las ediciones que conservan el significado conservan la revisión.** Una errata, una corrección de formato, un enlace reparado o un término sustituido por su equivalente del glosario se registra con un sello trivial que deja `generated.at` como está, como permite la especificación (OKF v0.3 §5.2). El informe de diferencias de la herramienta lista todos los documentos cuyo contenido cambió mientras se conservaba su revisión, de modo que un revisor puede comprobar la afirmación de «solo una errata». Abusar de esto es otra trampa; véase [Un sello trivial sobre un cambio real lo oculta a todo lo que depende de él](trivial-stamps-hide-real-changes.md).

## Qué cuesta y cuándo no conviene hacerlo

- Las personas vuelven a revisar páginas que ya habían aprobado, cada vez que un agente cambia su significado. Acotar el ámbito es lo que mantiene esa carga lo bastante pequeña para poder atenderla.
- Fuera del ámbito, ninguna persona ha leído la página. Si los diseños necesitan una aprobación humana, por ejemplo por motivos regulatorios, no se puede acotar el ámbito y hacen falta más revisores.
- Si las personas escriben la mayoría de las páginas y los agentes las editan rara vez, la regla casi no se dispara, y el informe y el ámbito son más proceso del necesario.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. La regla es la de la especificación (OKF v0.3 §5.3, §13.1). La cifra de 9 de unos 300 es una observación en un solo bundle, y es lo que nos hizo acotar el ámbito. El informe y la regla de que «nadie registra una revisión por otra persona» son decisiones que seguimos desde entonces; no hemos medido con qué frecuencia se descartan revisiones.
