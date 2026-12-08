---
type: Practice
title: Un actor team nunca es una revisión humana, así que conviene elegir antes los nombres de actor
description: En OKF, solo un actor human puede hacer que una página esté revisada por una persona; un actor team se queda en «confirmado por una máquina». Firmamos el trabajo rutinario con un único actor team, usamos un actor human solo cuando esa persona comprobó esa página, y fijamos los nombres antes de escribir la primera página.
tags: [trust, actors, review]
x-okfbp-nav-title: "El actor team no es revisión humana"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/team-is-not-human.md
x-okfbp-source-sha256: "b38494c991c6bdd354f995f7c1327d1477d3782f838c470e1cd777740a539a2e"
---

# Un actor team nunca es una revisión humana, así que conviene elegir antes los nombres de actor

Hasta dónde puede llegar el nivel de confianza de una página depende de quién firme `generated` y `verified`. Un actor `team:` no nombra a una persona, así que nunca hace que una página esté revisada por una persona. Conviene elegir los nombres de actor con cuidado y antes de que la primera página los lleve.

## Qué dice la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define un actor como `<producer>/<version>` para un agente, o como `<scheme>:<id>`. Los esquemas definidos son `human:`, `team:` y `process:`; los consumidores deben tratar cualquier otro esquema como no humano. El contenido que una persona escribió o comprobó debe usar `human:` (OKF v0.3 §7).

El nivel de confianza se calcula, no se almacena. Un evento `verified` está vigente cuando su `at` no es anterior a `generated.at`, o cuando no hay `generated`. Los consumidores deben calcular el nivel solo a partir de los eventos vigentes (OKF v0.3 §5.3):

| Eventos `verified` vigentes | Nivel |
|---|---|
| ninguno | sin verificar |
| solo actores distintos de `human:` | confirmado por una máquina |
| al menos un `human:<id>` | revisado por una persona |

![Un actor team: puede subir una página a «confirmado por una máquina», pero nunca a «revisado por una persona».](team-is-not-human.svg)

Así que `team:` se queda en «confirmado por una máquina», por definición (OKF v0.3 §7). La especificación también establece que los niveles de confianza son señales orientativas, no control de acceso (OKF v0.3 §5.3).

## Qué hicimos

Decidimos tres cosas y las dejamos por escrito antes de sellar ninguna página.

**Un único actor team para el trabajo rutinario.** Todo `generated.by` y `verified.by` que escriben nuestras herramientas usa un solo actor, sea una persona o un agente de programación quien hizo el trabajo:

```yaml
generated: { by: "team:acme", at: "<time>" }
verified:
  - { by: "team:acme", at: "<time>" }
```

No escribimos nombres de productos de agentes ni nombres personales en estos campos. Con esta regla, una página que solo comprobó un proceso puede llegar a «confirmado por una máquina» y no más allá, y lo aceptamos. El nivel dice aquello que podemos respaldar: un proceso comprobó la página, y ninguna persona identificada lo hizo.

Cuando lo contamos, la práctica no coincidía del todo con la regla. En los bundles que abarca la regla, unas 3100 páginas, unas 2500 llevan `generated.by`. De ellas, el 88 % nombra al actor del equipo. Unas 260 (10 %), en cuatro bundles, nombran en su lugar el producto y la versión del agente, y unas 30 (1 %) nombran un actor `human:`. Además, nunca habíamos escrito un evento `verified` con el actor del equipo, así que ninguna página estaba confirmada por una máquina. Todas las páginas estaban sin verificar, salvo 9, que estaban revisadas por una persona.

**Un actor human solo para una revisión real.** Escribimos `human:<id>` solo cuando esa persona revisó esa página concreta, la nombró en la conversación y dijo que estaba revisada. «La última vez parecía bien» y «seguramente alguien la leyó» no cuentan. El comando de verificación de nuestra herramienta de trazabilidad registra el actor que se le dé; cualquiera puede ejecutarlo con `human:` y funcionará. La regla se mantiene por disciplina, no por la herramienta. Las primeras revisiones humanas que registramos fueron exactamente así: una persona leyó un conjunto de necesidades y requisitos y declaró que estaban revisados.

**Un nombre de rol, no un nombre personal, para la persona.** Usamos un id como `human:docs-lead` en lugar del nombre de la persona. Los nombres personales quedan fuera del frontmatter, tanto para las personas como para los agentes.

## Qué cuesta y cuándo no conviene hacerlo

- Tener «confirmado por una máquina» en todas partes significa que el nivel no separa las páginas que una persona miró de las que miró un proceso. Si los lectores necesitan esa distinción, conviene usar ids `human:` para las personas y aceptar que aparezcan nombres en el frontmatter.
- Un `human:` declarado por uno mismo vale lo que valga el hábito que lo respalda. Los proyectos que necesiten más pueden comparar el evento `human:` con el autor del commit que lo registró. Nuestra herramienta de trazabilidad lo ofrece como comprobación opcional; la dejamos desactivada por defecto porque resulta pesada al principio.
- Cambiar los nombres de actor más adelante obliga a reescribir todas las páginas que los llevan. En una ocasión renombramos un prefijo de extensión y tuvimos que tocar todas las páginas y el checker; véase [Renombrar un prefijo de extensión obliga a reescribir todas las páginas y todas las herramientas](../extensions/choose-your-prefix-early.md). Lo mismo vale para los actores.

La skill oficial de generación que se distribuye con la especificación sigue la misma línea: un agente no debe añadir `verified` al contenido que produjo, y debe usar `human:<id>` solo cuando esa persona confirmó el contenido y dio el id.

## Cómo lo sabemos

Nivel de evidencia: `reasoned`. Las reglas del nivel son las de la especificación (OKF v0.3 §5.3, §7). Nuestras elecciones de actor son decisiones, no mediciones.

Las cifras de «Qué hicimos» se midieron una vez, sobre el estado actual de nuestros bundles: leímos todas las entradas `generated.by` y `verified`, y calculamos el nivel de cada página con el script de consumidor publicado junto a la especificación. Los propios documentos de la herramienta, que se guardan en un repositorio aparte con sus propias convenciones, no entran en esas cifras. Allí la herramienta nombra el producto del agente en `generated.by`, y de unas 650 páginas, 15 están revisadas por una persona y ninguna está confirmada por una máquina. Las cifras muestran hasta qué punto se cumplía la regla. No ponen a prueba la afirmación central, que es la definición de la especificación.
