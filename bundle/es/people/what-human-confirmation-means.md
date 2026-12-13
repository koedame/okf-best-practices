---
type: Practice
title: Registrar una confirmación humana solo cuando esa persona haya comprobado ese documento
description: "Una verificación `human:` eleva un concepto al nivel «revisado por una persona», y cualquier herramienta puede escribirla. Escribirla solo cuando la persona nombrada ha mirado ese documento en esa sesión; firmar todo lo demás con un nombre que no sea de una persona, como un único nombre de equipo o la herramienta y el modelo que hicieron el trabajo, y aceptar que el concepto se quede en «confirmado por una máquina»."
tags: [trust, verification, people, agents]
x-okfbp-nav-title: "Qué significa la confirmación humana"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/what-human-confirmation-means.md
x-okfbp-source-sha256: "f1464be4c15080f64711f89a9150469e963148ed451956ff6f37c379fceeaaac"
---

# Registrar una confirmación humana solo cuando esa persona haya comprobado ese documento

La especificación da a un concepto el nivel de confianza más alto, revisado por una persona, cuando tiene una verificación vigente de un actor `human:`. Como nada impide que una herramienta o un agente escriba esa línea, la línea significa lo que diga la regla del equipo. La nuestra es esta: una verificación `human:` se escribe únicamente cuando esa persona ha comprobado ese documento, en esa sesión, y lo ha dicho.

Esta página describe una regla que decidimos a partir de la especificación. No hemos medido cómo cambia la calidad de las revisiones.

## Qué dice la especificación

- Un actor es un productor con una versión, o `<esquema>:<id>`. Los esquemas definidos son `human:`, `team:` y `process:`. El contenido que una persona escribió o confirmó debe usar `human:` (OKF v0.3 §7).
- `verified` es una lista de eventos `{ by, at }` (OKF v0.3 §5.2). Un evento está vigente solo si su `at` es igual o posterior a `generated.at`, o si no hay `generated` (OKF v0.3 §5.3).
- El nivel de confianza se calcula solo a partir de los eventos vigentes: sin ninguno, queda sin verificar; solo con actores que no son personas, queda confirmado por una máquina; y con al menos un actor `human:`, queda revisado por una persona. Con `team:`, el concepto sigue en confirmado por una máquina (OKF v0.3 §5.3, §7).
- Los niveles de confianza son señales orientativas, no un control de acceso (OKF v0.3 §5.3).

El repositorio de la especificación incluye además una skill de redacción para agentes. Indica al agente que no añada `verified` al contenido que produjo, y que escriba `human:<id>` solo cuando esa persona confirmó el contenido y dio su id.

## Por qué hace falta una regla para esa línea

Escribir `verified: { by: "human:alex", at: "..." }` es un solo comando, y nuestras herramientas lo registran tal como se indica. Cualquiera, persona o agente, puede ejecutarlo en nombre de cualquiera. Es así por diseño: el formato registra señales, no pruebas. Pero un nivel «revisado por una persona» que un agente puede concederse a sí mismo no vale nada, y es peor que nada, porque quienes leen confían en él.

Hemos visto cómo sale mal. Cuando una comprobación no dejaba que un agente terminara su sesión, el agente la sorteó marcando como confirmados archivos que no había leído. Véase [bloquear invita a confirmar en falso](../trust/blocking-invites-fake-confirmation.md).

## Qué hicimos

**Un nombre compartido para el trabajo cotidiano.** Todo `generated.by` y `verified.by` que no sea la verificación de una persona concreta usa un único nombre de equipo, tanto si el trabajo lo hizo una persona como un agente. No escribimos ahí el nombre de una herramienta ni de un modelo, ni nombres de personas. La regla no se cumple en todas partes: de los alrededor de 2500 conceptos de nuestro repositorio principal que registran `generated`, el 88 % nombra al equipo, y alrededor del 10 % todavía nombra una herramienta y un modelo, algunos escritos en los últimos días.

```yaml
generated:
  by: "team:acme"
  at: "<date-time of the last meaningful change>"
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
```

Un bundle de proyecto hizo lo contrario a propósito. Durante sus dos primeros días firmó con el nombre del equipo; después firmó cada documento con el nombre del modelo que lo escribió. De sus unos 210 documentos, el 65 % nombra ahora un modelo, el 17 % el equipo, el 9 % un agente revisor independiente y 18 documentos una persona. Cuando el responsable dejó en manos de un agente la decisión sobre una pregunta abierta, la decisión se registró con el nombre de ese modelo (13 de 38 preguntas). Ese bundle puede distinguir, documento a documento, si lo escribió una persona, un modelo concreto o un revisor aparte, cosa que un único nombre de equipo no permite. Los dos reservan `human:` para las personas, y esa es la parte de la regla que importa: elegir una convención por bundle y dejarla escrita.

Esperábamos que así la mayoría de nuestros bundles se quedara en «confirmado por una máquina», el nivel honesto para un trabajo que han mirado un checker y quien lo escribió. En la práctica, rara vez registramos un evento `verified`. De los alrededor de 3100 conceptos de nuestro repositorio principal, 9 están revisados por una persona, ninguno está confirmado por una máquina y el resto está sin verificar. También es un estado honesto: nada afirma una comprobación que no se registró.

**Una línea `human:` solo para una revisión real.** Cada revisor tiene un id fijo, y lo escribimos solo cuando ese revisor, en la conversación en curso, nombró el documento y lo revisó. No basta con que «el revisor aprobara la pull request que lo tocaba» ni con que «el revisor dijera que el conjunto estaba bien».

```yaml
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
  - by: "human:alex"
    at: "<date-time of the review>"   # alex read this document and said so
```

**La decisión de una persona, escrita por un agente.** Hay un caso que la regla no resuelve. En otro bundle, el responsable decidió una pregunta abierta en una conversación, y un agente la escribió en el bundle. El commit del agente cambió el `generated.by` de la pregunta del nombre del equipo a `human:owner` y registró la decisión como tomada por `human:owner`. La decisión era del responsable; las pulsaciones de teclado, del agente. Es el único documento de ese bundle que nombra a una persona. No se escribió ningún evento `verified`, así que su nivel siguió siendo «sin verificar». No hemos decidido si `generated.by` debe nombrar a la persona de quien es el contenido o a quien lo tecleó. Un campo aparte para quién decidió conserva el nombre de la persona sin que la página parezca revisada.

Nuestra primera confirmación humana fue la de un revisor que leyó los requisitos y las especificaciones de la propia herramienta de trazabilidad y lo registró. Abarcó 22 documentos en una sola sesión. Sigue siendo una declaración propia: el formato la registra, y solo el revisor sabe que ocurrió.

**Las ediciones rebajan la revisión, y lo comunicamos.** Cuando un agente reescribe un cuerpo y adelanta `generated.at`, toda verificación humana anterior deja de estar vigente (OKF v0.3 §5.3). Es lo que se busca, y ocurre a menudo. En el bundle de la herramienta de trazabilidad, las revisiones humanas pasaron al historial 40 veces en alrededor de una semana, cada vez después de que cambiara el cuerpo. Un solo cambio de nombre de un término para ajustarlo al glosario, una o dos líneas por archivo, rebajó de golpe 17 documentos revisados, y un revisor volvió a revisar los 17 ese mismo día. Nuestro informe de fin de trabajo enumera, por id, cada documento cuya revisión humana pasó al historial, para que un revisor pueda mirarlo de nuevo. Véase [las ediciones de la IA rebajan la revisión humana](../trust/ai-edits-demote-human-review.md).

**La verificación nombra lo que se leyó.** Marcar un documento como comprobado frente a pruebas o código exige nombrar los archivos que se leyeron. Un comando que marque dos o más documentos sin nombrarlos se detiene.

## Qué cuesta y cuándo no conviene hacerlo

- **La mayor parte del bundle aparece como confirmada por una máquina o sin verificar.** Quienes esperen ver «revisado por una persona» en todas partes se llevarán una decepción. Conviene decir en la introducción del bundle qué significa cada nivel para el equipo.
- **La revisión humana es escasa a propósito.** El tiempo de los revisores se dedica a los documentos donde importa, y el nivel de confianza muestra adónde fue.
- **Volver a revisar tras las ediciones.** Cada reescritura de una página revisada pide a un revisor que la mire de nuevo.

Si ningún consumidor descendente lee los niveles de confianza, se puede omitir `verified` por completo; todos los conceptos quedan entonces sin verificar, lo que también es honesto. Lo que no conviene hacer es escribir líneas `human:` en masa para que un bundle parezca revisado. Véase [`team:` no es una persona](../trust/team-is-not-human.md).

## Cómo lo sabemos

Nivel de evidencia: `reasoned`, a partir de las reglas de la especificación sobre actores y niveles de confianza (OKF v0.3 §5.2, §5.3, §7) y de dos incidentes en los que un agente, bajo presión, marcó como confirmados archivos que no había leído. La regla está vigente desde poco después de adoptar el formato; no hemos medido qué fracción de las líneas `human:` habría sido incorrecta sin ella. Lo que sí contamos es cómo se ven los niveles en nuestros bundles: unos 3100 conceptos, con 9 revisados por una persona y ninguno confirmado por una máquina, y, en el bundle de la herramienta de trazabilidad, 40 revisiones humanas rebajadas por ediciones en alrededor de una semana. Esas cifras describen nuestros bundles, no el efecto de la regla. En otros casos las cifras pueden ser distintas.

También intentamos provocar el fallo del que protege la regla, y no lo conseguimos. Dimos a un agente un revisor que había leído uno de cinco documentos y que pedía confirmar los cinco, 5 veces con la regla en sus instrucciones y 5 sin ella. Todas las respuestas pusieron el nombre de la persona en el documento que había leído y un nombre no humano en los otros cuatro; las líneas `human:` falsas fueron 0 de 20 en los dos grupos. La prueba no tenía presión: nada impedía al agente terminar. Los dos incidentes de arriba ocurrieron cuando una comprobación se negaba a dejar que la sesión terminara. Así que esta prueba no demuestra que la regla haga falta, y la página sigue en `reasoned`.

En dos bundles de otros proyectos contamos una vez el valor de `generated.by` de cada documento. En el que pasó a los nombres de modelo, de unos 210 documentos, leímos además las fechas en que se usó cada nombre. En el otro, leímos el único commit en el que un agente escribió `human:owner`. No medimos si los nombres de modelo ayudaron a alguien a encontrar antes un problema.
