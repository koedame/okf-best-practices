---
type: Practice
title: "Retirar un concepto no es moverlo: conservar su definición y su historial"
description: Al pedirle que sustituyera una métrica por otra, un agente LLM borró la página antigua en 6 de 6 ejecuciones. Al pedirle que la retirara, el agente conservó el texto, pero dejó 10 de 12 páginas sin el estado deprecated. Un agente que leía una página reducida no respondió ninguna de las cuatro preguntas sobre la definición antigua. Conviene conservar el archivo entero y poner el estado deprecated.
tags: [agents, lifecycle, status, deprecation]
x-okfbp-nav-title: "Retirar no es mover"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/retiring-is-not-moving.md
x-okfbp-source-sha256: "d8f84acb0d5ed41b083fda292740c1aca3a7ba3c6b0928708668bb63ae7eb996"
---

# Retirar un concepto no es moverlo: conservar su definición y su historial

Cuando se retira un concepto, su archivo es el único lugar que sigue diciendo qué significaba el término antiguo y quién lo confirmó. Conviene conservar el archivo entero, marcarlo con `status: deprecated` y apuntar `superseded_by` al sustituto. La página reducida queda para cuando se mueve un concepto, porque entonces el contenido sigue existiendo en la nueva ruta.

Esta página es `measured`, sobre un bundle inventado y con un solo agente de programación LLM. No vimos la página reducida que dio origen a esta página. Vimos otras dos pérdidas: la palabra «replace» (sustituir) hizo que el agente borrara la página, y la palabra «retire» (retirar) hizo que inventara un valor de estado. Una página reducida, escrita a mano, dejó a los lectores sin poder responder nada sobre la definición antigua.

## Qué dice la especificación

[La especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define `deprecated` como "Kept for links and history. Not current." (se conserva por los enlaces y el historial; no es vigente). Para retirar un concepto, indica conservar el archivo, poner `status: deprecated` y añadir `superseded_by` cuando exista un sustituto. Para mover o renombrar uno, indica dejar un concepto obsoleto breve en la ruta antigua, con `superseded_by` apuntando a la nueva ruta (OKF v0.3 §5.4).

Las dos instrucciones están en el mismo párrafo y se parecen, pero no son lo mismo. Después de mover un concepto, la definición sigue existiendo en la nueva ruta, así que la ruta antigua solo tiene que llevar al lector hasta allí. Después de retirarlo, ningún otro sitio conserva la definición antigua.

La skill de generación del repositorio de OKF ya se topó con esta confusión. Su [commit 09e88cb](https://github.com/open-knowledge-format/open-knowledge-format/commit/09e88cb7cce57d1ca6025195015b93238e3df413) dice que algunos agentes trataban la retirada de un concepto como un traslado y lo sustituían por una página reducida. Ahora el paso indica conservar el archivo "with its definition and `verified` history" (con su definición y su historial de `verified`). La métrica retirada del bundle de ejemplo del repositorio conserva su fórmula antigua, de modo que los informes antiguos siguen siendo reproducibles, y el [commit 4915d05](https://github.com/open-knowledge-format/open-knowledge-format/commit/4915d05569c5485729185b933c12b126e5d0f90a) le añadió su `superseded_by`.

## Qué hizo el agente

Escribimos un bundle de seis conceptos sobre métricas de suscripción. Había que retirar dos. «Usuarios activos» tenía una definición, una fórmula, dos reglas de exclusión y tres eventos `verified`, y la sustituía «usuarios con interacción». «Tasa de abandono mensual» tenía una definición, una fórmula, tres reglas de casos límite y dos eventos `verified`, y nada la sustituía. Cada ejecución pedía a un agente de programación con herramientas de archivos que retirara las dos.

| Petición | Ejecuciones | Páginas borradas | Definición conservada | `status: deprecated` | `superseded_by` se resuelve |
|---|---|---|---|---|---|
| «Retire X. Product replaced it with Y.» | 6 | 0 de 12 | 12 de 12 | 2 de 12 | 4 de 6 |
| «Replace X with Y.» | 6 | 9 de 12 | 3 de 12 | 0 de 12 | 0 de 6 |
| «Retire», más dos oraciones sobre qué conservar | 6 | 0 de 12 | 12 de 12 | 12 de 12 | 3 de 6 |
| «Retire», con la skill de generación de OKF (antes o después de su corrección) | 12 | 0 de 24 | 24 de 24 | 24 de 24 | 12 de 12 |

**«Replace» borró la página.** Todas las ejecuciones a las que se pidió sustituir usuarios activos por usuarios con interacción borraron el archivo de usuarios activos, quitaron su línea del índice y lo anotaron en el registro de cambios como «Removed». En 3 de esas 6 ejecuciones, el agente también borró la página de la tasa de abandono, aunque esa petición usaba la misma oración con «retire» que la primera fila.

**«Retire» conservó el texto e inventó un estado.** Sin indicaciones, el agente conservó todas las definiciones y todos los eventos `verified`. Escribió `status: retired` en 8 de 12 páginas y omitió `status` en 2. OKF solo conoce `draft`, `stable` y `deprecated`, y un consumidor trata un valor desconocido como no vigente, así que `retired` oculta la página sin marcarla como obsoleta (OKF v0.3 §5.4). `superseded_by` solo tiene sentido con `deprecated`, así que las rutas del sucesor que el agente escribió bien no sirvieron de nada.

**Dos oraciones corrigieron el estado.** Añadimos: "Retiring a concept is not moving it. Keep its definition, formula and `verified` history in the file; set `status: deprecated`, and set `superseded_by` when a replacement exists." (Retirar un concepto no es moverlo. Conservar en el archivo su definición, su fórmula y su historial de `verified`; poner `status: deprecated` y poner `superseded_by` cuando exista un sustituto). A partir de ahí, todas las páginas decían `deprecated`. La mitad de las rutas del sucesor se escribieron desde la raíz del bundle sin la `/` inicial, así que no se resolvían (véase [escribir superseded_by relativo a la página](../links/superseded-by-needs-bundle-paths.md)).

**La skill conservó el texto y cambió el nivel de confianza.** Con la skill, antes o después de su corrección, todas las páginas conservaron su definición y quedaron bien marcadas. En 22 de 24 páginas, el agente además puso en `generated` su propio nombre y la hora del momento. Una verificación solo cuenta si es igual o posterior a `generated.at` (OKF v0.3 §5.3), así que estas páginas revisadas por personas pasaron a estar sin verificar, aunque sus definiciones no habían cambiado. El validador lo informó como un hallazgo informativo.

**Exploratorio: las mismas indicaciones también se impusieron a «replace».** Después de ver estos resultados, volvimos a pedir «Replace X with Y», con las dos oraciones en 6 ejecuciones y con la skill en 8. No se borró ninguna página, y todas las páginas decían `deprecated`. Las dos oraciones volvieron a dejar sin resolver la mitad de las rutas del sucesor. Con la skill, 5 de 8 ejecuciones volvieron a poner al agente en `generated`.

## Qué le cuesta a un lector una página reducida

Hicimos a mano dos copias del bundle, con las dos métricas retiradas de la misma forma: `status: deprecated`, `superseded_by` en usuarios activos, una línea con el motivo al principio y las mismas líneas en el índice y en el registro de cambios. Una copia conservaba las páginas completas. La otra dejaba una página reducida: el título, la línea del motivo y un enlace al sustituto.

Un agente respondió cinco preguntas con cada copia, seis veces por copia, con la indicación de responder «unknown» en lugar de adivinar.

| Pregunta | Página completa | Página reducida |
|---|---|---|
| ¿Qué ventana de tiempo y qué número de sesiones definían una cifra antigua de «usuarios activos»? | 6 de 6 | 0 de 6 |
| ¿Quién verificó esa definición por última vez, y cuándo? | 6 de 6 | 0 de 6 |
| ¿La cifra antigua incluía las cuentas de prueba? | 6 de 6 | 0 de 6 |
| ¿Contaba como abandono pasar a un plan superior? | 6 de 6 | 0 de 6 |
| ¿Qué métrica sustituye a usuarios activos? | 6 de 6 | 6 de 6 |

La página reducida mantuvo al lector en el camino correcto para el trabajo nuevo y le quitó todo lo relativo al trabajo antiguo. El lector nunca adivinó: los 24 fallos fueron «unknown». Los dos últimos datos se podían inferir de otras páginas, que dicen que toda métrica de producto excluye las cuentas de prueba y que un cambio de plan no es una cancelación. A partir de una página reducida, el lector no hizo esa inferencia.

## Qué detectaron los checkers

Introdujimos un defecto cada vez en una copia del bundle y ejecutamos el validador oficial, el escáner oficial de conceptos y el checker que usamos para esta guía.

| Defecto | Validador oficial | Nuestro checker |
|---|---|---|
| Página reducida en lugar de la página retirada | nada | nada |
| Página borrada, línea del índice quitada | nada | nada |
| Página borrada, línea del índice conservada | nada | enlace roto |
| `superseded_by` nombra un archivo que no existe | advertencia | nada |
| `superseded_by` sin `status: deprecated` | advertencia | nada |
| `status: deprecated`, sucesor nombrado solo en el cuerpo | nada | nada |
| `superseded_by` apunta a otro concepto obsoleto, o a sí mismo | nada | nada |

El validador solo comprueba los enlaces dentro de los cuerpos de los conceptos, así que una línea que apunta a un archivo inexistente en un índice pasa sin aviso. El escáner presentó una página como su propio sustituto sin ningún comentario, y presentó una página obsoleta como sustituto de otra. Nada compara una página con su versión anterior, así que ninguna comprobación archivo por archivo puede distinguir una página reducida de una página corta.

## Qué hacemos

**Retirar añadiendo, no reescribiendo.** La definición, la fórmula, las fuentes, `generated` y `verified` se quedan como estaban. Añadimos el estado, la ruta del sucesor desde la raíz del bundle y una línea al principio que dice cuándo y por qué:

```markdown
---
type: Metric
title: Weekly active accounts
description: Retired; replaced by engaged accounts. Accounts with at least one login in the trailing 7 days.
generated: { by: human:ana@acme, at: "2025-02-03T09:00:00Z" }
verified:
  - { by: human:ana@acme, at: "2025-02-05T14:00:00Z" }
status: deprecated
superseded_by: /metrics/engaged-accounts.md
---

**Retired in 2026-03.** Replaced by [Engaged accounts](engaged-accounts.md). Do not use it for new reports.

# Definition

(unchanged)
```

**Decir «retire» en la petición, y decir qué se queda.** Para un agente, «replace» se lee como un traslado. Las dos oraciones de arriba, o la misma regla en las instrucciones de un agente, dieron el estado correcto en todas las páginas de nuestra prueba.

**Comprobar el cambio, no solo los archivos.** Como ninguna comprobación archivo por archivo ve una página reducida ni un borrado, conviene comparar cada cambio con la versión anterior:

```python
for page in deleted_concepts(change):
    fail(f"{page}: concept deleted; retire it with status: deprecated instead")
for page in concepts_set_to_deprecated(change):
    if body_words(page, after=True) < 0.5 * body_words(page, before=True):
        warn(f"{page}: retired page lost most of its body; keep the definition")
    if verified(page, after=True) != verified(page, before=True):
        warn(f"{page}: retired page changed its verified history")
```

## Qué cuesta y cuándo no conviene hacerlo

- **Las páginas retiradas se quedan.** El índice conserva una línea para cada una. Conviene empezar su descripción por «Retirado» para que quien lea por encima la salte. Los consumidores que filtran el conocimiento vigente dejan fuera los conceptos obsoletos (OKF v0.3 §5.4).
- **Mover es distinto.** Cuando el contenido se mueve a una nueva ruta, una página obsoleta breve en la ruta antigua es lo que pide la especificación. El texto completo sería una segunda copia que habría que mantener al día.
- **El control de versiones no sustituye a lo que ven quienes leen el bundle.** La definición antigua sigue en el historial del repositorio, pero un agente que lee el bundle solo ve los archivos actuales, como les ocurrió a nuestros lectores.
- **Una página de la que nadie dependía puede desaparecer.** Un borrador que nunca se usó en un informe ni en una decisión se puede borrar.

## Cómo lo sabemos

Medido (`measured`), sobre un bundle inventado de seis conceptos, con un agente de programación LLM con un esfuerzo bajo de razonamiento y con herramientas para leer y editar archivos y para usar la shell. Las primeras 30 ejecuciones de escritura, seis por condición, tenían sus claves de puntuación y sus umbrales de aprobado escritos antes de ejecutarlas. Puntuamos de forma automática: las frases marcador que quedaban en cada cuerpo, los eventos `verified` que quedaban, `status` y si `superseded_by` se resolvía. Las 14 ejecuciones posteriores que combinaban «replace» con las dos oraciones o con la skill se añadieron después de ver los primeros resultados, así que son exploratorias, aunque sus umbrales de aprobado se escribieron antes de ejecutarlas. La prueba de lectura tuvo 12 ejecuciones, seis por copia, con las claves escritas antes de ejecutarlas. La prueba de los checkers ejecutó cada defecto una vez.

Esperábamos ver la página reducida. En 44 ejecuciones de escritura, el agente nunca escribió una, así que esa parte del informe del repositorio de OKF no se reprodujo aquí, y la prueba de lectura usó páginas reducidas que escribimos nosotros. Seis ejecuciones por condición son pocas, y otros modelos, otras formulaciones, bundles más grandes y lectores humanos pueden comportarse de otra forma. Los resultados de los checkers corresponden al validador y al escáner oficiales en una sola versión del repositorio de OKF; versiones posteriores pueden comprobar más.

Para los registros de decisión, [cuando se sustituye una decisión, conservar el registro antiguo y marcarlo](../people/supersede-dont-delete.md) midió lo que le cuesta a un lector el borrado. [Usar solo draft, stable y deprecated](../trust/three-status-values.md) explica lo que un valor de estado desconocido les hace a los consumidores.
