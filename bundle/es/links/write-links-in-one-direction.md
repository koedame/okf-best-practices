---
type: Practice
title: "Los enlaces que un agente LLM escribió en las dos páginas quedaron desactualizados tras 10 de 20 cambios; los escritos una vez con la inversa calculada, tras 0"
description: "Una relación escrita en las dos páginas acaba desajustándose. Nuestros documentos de trazabilidad registran cada enlace con tipo solo en la página descendente, que apunta a la ascendente mediante un ID estable, y una herramienta calcula la inversa. Cuando un agente LLM hizo 20 cambios de enlaces de uno en uno, los enlaces escritos en las dos páginas quedaron desactualizados 10 veces; los calculados, 0 veces."
tags: [links, traceability, extensions]
x-okfbp-nav-title: "Relaciones escritas en un solo sentido"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/write-links-in-one-direction.md
x-okfbp-source-sha256: "2a5f7f24b19af43c0bf7e621922e1de0752134033db5dba6881ab80e3b57f516"
---

# Los enlaces que un agente LLM escribió en las dos páginas quedaron desactualizados tras 10 de 20 cambios; los escritos una vez con la inversa calculada, tras 0

Si una relación se escribe en ambos extremos, tarde o temprano los dos extremos discreparán. Conviene escribirla una sola vez, en la página descendente, apuntando hacia la ascendente, y dejar que una herramienta derive el otro sentido.

## La situación

Nuestros documentos de trazabilidad (necesidades, requisitos, diseños, diseños de pruebas) necesitan relaciones con significado: este diseño materializa aquel requisito, este diseño de pruebas verifica aquel diseño. La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) define un enlace como «an untyped, directed relationship» (una relación dirigida y sin tipo) (OKF v0.3 §2), y menciona las relaciones con tipo entre las cosas que consideró y aplazó (OKF v0.3 §12.2). Mientras la especificación no las cubra, entendemos que su lugar son las claves de extensión (OKF v0.3 §4.1).

Queda por decidir en qué lado se escribe la clave. Un requisito podría listar los diseños que lo materializan, un diseño podría listar el requisito que materializa, o podrían hacerlo ambos. Escribir ambos duplica cada edición y crea una segunda copia que puede desajustarse.

## Qué hicimos

Cada relación se escribe una sola vez, en la página descendente, y apunta hacia la ascendente:

```yaml
---
type: Design
title: Retry queue
description: Failed jobs wait in a queue and are retried with a growing delay.
x-acme-id: DES-0012
x-acme-relations:
  - type: refines
    target: ARCH-0003
    checked_fingerprint: 9c1d0e7a2b4f6a10
  - type: uses
    target: DES-0007
    checked_fingerprint: 41aa08c3d5e2f911
---
```

Usamos cuatro tipos de relación, todos escritos de descendente a ascendente:

| `type` | Significado |
|---|---|
| `refines` | Refina o materializa la página ascendente (un requisito a partir de una necesidad, un diseño a partir de una página de arquitectura) |
| `verifies` | Un diseño de pruebas verifica la página a la que apunta |
| `concerns` | Una pregunta abierta apunta a la página de la que trata |
| `uses` | La página usa el destino (un módulo usa otro módulo, una pantalla usa una API) |

`checked_fingerprint` registra la huella digital del destino en el momento en que alguien comprobó por última vez el enlace. Cuando el destino cambia, la huella digital deja de coincidir y el checker informa de que hay que volver a comprobar el enlace. Así se declara una dependencia de documento a documento, aparte de los enlaces corrientes del cuerpo; véase [Los enlaces no son dependencias](links-are-not-dependencies.md).

![Solo la página descendente guarda el enlace; toda vista ascendente se deriva de él, de modo que las dos direcciones no pueden discrepar.](write-links-in-one-direction.svg)

El sentido inverso se calcula: la pregunta «¿qué diseños materializan este requisito?» se responde recorriendo los enlaces, no leyendo una lista en el requisito. Nuestra herramienta lo hace para el informe de impacto («si cambia esta página, ¿qué páginas descendentes hay que volver a leer?») y para la vista de trazabilidad.

### Apuntar a los ID, no a las rutas de archivo

El valor de `target` es el ID del destino, tomado de su propia clave `x-acme-id`, no una ruta de archivo. La especificación define el ID de un concepto como su ruta en el bundle, sin `.md` (OKF v0.3 §2). Ese ID cambia cuando el archivo se mueve; el nuestro no, así que mover o renombrar un archivo no rompe las relaciones que apuntan a él. Los ID secuenciales traen su propia trampa; véase [Escritores en paralelo asignan el mismo número de secuencia a dos archivos](parallel-writers-collide-on-numbers.md).

### Escribir los enlaces calculados en el cuerpo

Una herramienta de OKF genérica no sabe qué significa `x-acme-relations`. Para ella, el grafo del bundle lo forman los enlaces del cuerpo y los campos de ruta (OKF v0.3 §6.4). Por eso nuestra herramienta escribe una sección generada al final de cada página, con las relaciones ascendentes como enlaces Markdown simples:

```markdown
<!-- generated by acme-trace: do not edit -->
## Related pages

- refines: [ARCH-0003 Job processing](../architecture/ARCH-0003-job-processing.md)
- uses: [DES-0007 Job store](DES-0007-job-store.md)
<!-- end of generated section -->
```

La sección se regenera y nunca se edita a mano. La misma herramienta escribe también el `index.md` de cada directorio y conserva el frontmatter del `index.md` de la raíz del bundle, como exige la especificación a todo productor que lo regenere (OKF v0.3 §8.1).

## Qué cuesta y cuándo no conviene hacerlo

- Hace falta una herramienta. Sin ella, nadie puede responder rápido a «¿qué apunta a esta página?», y la sección generada no existe.
- La misma relación aparece ahora dos veces en cada archivo: una en la clave de extensión y otra en la sección generada. Es aceptable solo porque una herramienta escribe la segunda copia.
- La clave de extensión es nuestra: si la especificación estandariza las relaciones con tipo, migraremos, y así lo dicen de forma explícita nuestras notas de diseño.

Si las páginas solo necesitan enlaces de «véase también» para los lectores, nada de esto hace falta. Bastan los enlaces corrientes del cuerpo, y la dirección no importa. Los enlaces a páginas de referencia, como los registros de decisión o las entradas de glosario, siguen siendo enlaces corrientes del cuerpo también en nuestro bundle.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título, sobre un bundle inventado con un agente LLM como editor. El bundle tenía 15 requisitos, 30 diseños y 35 enlaces con tipo. Hicimos dos copias. En una, cada enlace se escribió a mano en las dos páginas. En la otra, se escribió solo en el diseño, y un script de comprobación escribía la lista inversa.

Pedimos al agente cuatro cambios de enlaces, un cambio por conversación, cinco veces en cada copia. En la copia de dos lados, la lista inversa quedó desactualizada tras 10 de los 20 cambios, y las cinco copias terminaron con enlaces desactualizados. El script de comprobación dio el resultado por bueno todas las veces, porque solo buscaba ID que faltaran. En la copia de un solo lado, la lista inversa era correcta tras los 20 cambios. Los enlaces directos eran correctos en las dos copias.

Cuando dimos al agente todos los cambios en una sola conversación, mantuvo los dos lados al día en las 9 ejecuciones de ensayo. El desajuste apareció cuando cada cambio llegaba como una tarea pequeña aparte, que es como suelen llegar las incidencias. No medimos a editores humanos, y no tenemos una tasa de desajuste para un proyecto real. Las partes que se apoyan en la especificación (enlaces sin tipo, relaciones con tipo aplazadas, ID de concepto basados en rutas, el grafo del bundle) se citan más arriba.

También contamos una relación parecida en registros reales. En nuestros registros de decisión, «este registro fue sustituido» se escribe a mano en hasta tres lugares: el `status` del registro antiguo, el párrafo de estado del registro antiguo y el texto del registro nuevo. En unos 220 registros, 16 párrafos de estado decían que el registro estaba retirado, pero solo 14 bloques de frontmatter decían `status: deprecated`, así que 2 de los 16 registros retirados siguen pareciendo vigentes para un consumidor de OKF. De los 6 registros cuyo texto dice que sustituyen por completo a otro registro, en 1 la sustitución no se refleja en el frontmatter del registro antiguo. Las copias que escribe nuestra herramienta no se desajustaron: en unas 1700 páginas de trazabilidad con unos 2500 enlaces guardados, todas las secciones generadas coincidían con los enlaces guardados. Hicimos estos recuentos una sola vez, en un solo repositorio.

En un segundo conjunto de registros de decisión, de otro proyecto con unos 100 registros, 2 de los 9 registros sustituidos por completo seguían diciendo «Accepted» en su línea de estado mientras su frontmatter decía que estaban retirados. Los 9 registros más nuevos nombraban el registro al que sustituían. Ninguno de nuestros propios bundles escribe un enlace con tipo en las dos páginas, así que allí no pudimos contar la forma de dos lados; la medimos en el bundle inventado.
