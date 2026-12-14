---
type: Playbook
title: "Nuestro prefijo de extensión estaba en 22 archivos cuando lo renombramos al cabo de un día y medio; un prefijo que adoptamos al día siguiente estaba en unos 2100 una semana después"
description: "Empezar con un directorio que ya se mantiene. Añadir un index.md raíz con okf_version, dar a cada página type, title y description después de leerla, listar todas las páginas en un índice y adoptar cinco reglas el primer día. La regla que añadimos tarde, el prefijo de extensión, costó un cambio de nombre en 22 archivos; un prefijo con una semana de uso estaba en unos 2100."
tags: [getting-started, bundle, index]
x-okfbp-nav-title: "Un primer bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/your-first-bundle.md
x-okfbp-source-sha256: "34431a3e66c049843e0acb4997d2c112ccfe0cf8e620e655fd59a8525ac5f67d"
---

# Nuestro prefijo de extensión estaba en 22 archivos cuando lo renombramos al cabo de un día y medio; un prefijo que adoptamos al día siguiente estaba en unos 2100 una semana después

Se toma un directorio que ya se mantiene y se convierte en [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) con un `index.md` en la raíz, tres claves de frontmatter en cada página y una línea de índice por página, y a la vez se adoptan cinco reglas. Empezamos con casi todas, y la que añadimos tarde, el prefijo de extensión, nos obligó a renombrarlo.

Nivel de evidencia: `measured` para el título: en el historial del control de versiones contamos los archivos que llevaban cada prefijo en días concretos. Los pasos y las cinco reglas son `experienced` y salen de migrar unas 360 páginas y unas 1000 fichas de referencia a OKF v0.3. No cronometramos un primer bundle desde cero, así que esta página no da ninguna duración.

![Un primer bundle es un directorio con un índice raíz, tres claves por página y una línea de índice por página, comprobado por un validador y por un checker propio.](first-bundle-steps.svg)

## Paso 1: elegir un directorio y conservar sus rutas

Cada bundle sale de un solo directorio, y conviene elegir uno que la gente ya use, como un directorio de guías prácticas o de registros de diseño. No hay que mover ni renombrar archivos: otras páginas, scripts y enlaces apuntan a esas rutas. Se añaden el frontmatter y las líneas de índice, y la disposición de los archivos se deja como está. Véase [Migrar un directorio cada vez](../adopt/migrate-one-directory-at-a-time.md) y [Mantener estables las rutas](../adopt/keep-paths-stable.md).

Si el proyecto es nuevo y no hay ningún directorio que mover, este paso no se aplica. Los demás pasos sí, pero un bundle escrito desde cero se llena enseguida de páginas que todavía no comprueba nada. Véase [Empezar un bundle desde cero como borrador marcado y activar todas las comprobaciones cuando lleguen el código y las pruebas](starting-from-nothing.md).

Las páginas que todavía no se han convertido pueden quedarse donde están. Un archivo `.md` sin `type` no es un concepto, y los consumidores lo omiten (OKF v0.3 §3.2). Véase [Los bundles mixtos son válidos](../adopt/mixed-bundles-are-valid.md).

## Paso 2: escribir el índice raíz

El `index.md` de la raíz del bundle es el único índice con frontmatter. Sus claves son opcionales, pero la especificación dice que los productores deberían declarar `okf_version` (OKF v0.3 §8.1). La versión va entre comillas para que YAML la lea como cadena (OKF v0.3 §4).

```markdown
---
okf_version: "0.3"
title: Acme support handbook
description: How the Acme support team onboards staff, handles tickets and uses the billing API.
license: CC-BY-4.0
---

# Acme support handbook

## Onboarding

* [First week for new support staff](onboarding/first-week.md) - The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.

## Reference

* [Billing API](reference/billing-api.md) - Endpoints, rate limits and error codes support staff use to look up a customer's invoices.
```

La `description` de la raíz sirve para elegir: «An agent that has access to many bundles can read this sentence to select a bundle.» (un agente con acceso a muchos bundles puede leer esta frase para elegir uno) (OKF v0.3 §8.1).

## Paso 3: añadir tres claves a cada página, después de leerla

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
---
```

Cada `description` se escribe después de leer la página, no a partir del nombre del archivo. Una descripción escrita sin leer la página engaña a quien lea el índice. Véase [Escribir las descripciones después de leer](../frontmatter/write-descriptions-by-reading.md). Si la página ya tiene un frontmatter que lee alguna herramienta, las tres claves se añaden al principio y las claves existentes se dejan como están. Véase [Añadir claves sin romper las existentes](../frontmatter/add-keys-without-breaking-existing-ones.md).

## Paso 4: dar a cada página una línea de índice

Cada entrada es `* [Title](url) - description` y debería llevar la `description` del concepto (OKF v0.3 §8). Los archivos `index.md` de nivel inferior no tienen frontmatter (OKF v0.3 §8). Un grupo grande de páginas pasa a su propio índice de nivel inferior, para que el índice raíz no crezca sin límite. Véase [Los índices crecen](../index-and-log/indexes-grow.md).

## Paso 5: empezar el registro de cambios

`log.md` lleva encabezados con fecha, con el más reciente primero, y no tiene frontmatter (OKF v0.3 §9). Se escribe una línea en el mismo cambio que altera la estructura del bundle. Véase [Escribir el registro de cambios en el mismo cambio](../index-and-log/write-the-log-in-the-same-change.md).

```markdown
## YYYY-MM-DD

- **Update** Converted the onboarding pages to OKF concepts.
```

En la especificación este paso es opcional, y nuestro propio uso de él es limitado. Nuestro bundle de páginas de diseño mantiene un registro de cambios. Unos 20 bundles que mantenemos para proyectos aparte nunca empezaron uno; sus cambios de estructura solo quedan en los mensajes de commit, y no encontramos constancia de ningún problema causado por eso. Si cada lector del bundle lee también su historial del control de versiones, se puede omitir este paso y añadir un registro de cambios más adelante.

## Paso 6: comprobarlo

Se ejecuta el validador que se publica en el repositorio de la especificación y después una comprobación de las reglas propias. El validador confirma la conformidad, pero no conoce las reglas propias. Véase [El validador oficial es un mínimo](../checks/the-official-validator-is-a-floor.md).

## Cinco reglas que adoptar el primer día

1. **Exigir `type`, `title` y `description`.** La especificación exige solo `type` (OKF v0.3 §4.1). Sin las otras dos, el índice no tiene nada que mostrar. Véase [Exigir tres claves](../frontmatter/require-three-keys.md).
2. **Fijar el vocabulario de tipos en una tabla pequeña.** Los tipos no se registran de forma central (OKF v0.3 §4.1), así que los decide cada productor. La tabla y el checker se cambian en el mismo cambio. Las páginas copiadas de una plantilla pueden quedarse con el tipo de la plantilla, así que también hay que comprobarlo. Véase [Fijar el vocabulario de tipos](../frontmatter/fix-the-type-vocabulary.md) y [El tipo de la plantilla que se queda atrás](../frontmatter/template-type-left-behind.md).
3. **Todo concepto es accesible desde un índice, y la comprobación imprime la línea que falta.** Véase [Todo concepto accesible desde un índice](../index-and-log/every-concept-reachable-from-an-index.md).
4. **Elegir ya el prefijo de extensión.** La especificación pide `x-<producer>-<name>` (OKF v0.3 §4.1). Cambiamos el nuestro alrededor de un día y medio después de usarlo por primera vez, y el cambio afectó a 22 archivos: 17 páginas y el registro de cambios de ese bundle, dos registros de decisión de otro lugar, y el checker y su prueba. El prefijo de una herramienta de trazabilidad que adoptamos al día siguiente, y que nunca renombramos, estaba en 32 archivos el primer día y en unos 2100 una semana después. Véase [Elegir el prefijo pronto](../extensions/choose-your-prefix-early.md).
5. **Hacer cumplir las reglas con una comprobación, no solo con una regla escrita.** Se ejecuta en las pruebas y antes de que los cambios se fusionen. Una regla escrita sola no detecta las ediciones hechas mientras se trabaja en otra cosa. Véase [Hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md).

Adoptamos estas reglas mientras migrábamos páginas que ya existían. Un bundle de proyecto que empezó sin código y sin pruebas lo hizo de otra manera: empezó en un modo que relajaba sus comprobaciones y activó todas las reglas unas 22 horas después, en cuanto estuvieron vinculados su código y los resultados de sus pruebas y las comprobaciones no informaban de ninguna advertencia. Al principio, un bundle nuevo tiene poco que comprobar para algunas reglas; véase [Empezar un bundle desde cero como borrador marcado y activar todas las comprobaciones cuando lleguen el código y las pruebas](starting-from-nothing.md).

Un archivo de reglas para un checker puede ser así de pequeño:

```yaml
# okf-rules.yaml, read by your own checker
required_keys: [type, title, description]
types: [Overview, Playbook, Reference, Policy, Decision]
extension_prefix: x-acme-
```

Un buen mensaje de error indica a quien escribe la línea exacta que debe añadir:

```text
onboarding/escalation.md: not reachable from any index
  add this line to onboarding/index.md:
  * [Escalating a ticket](escalation.md) - When and how support staff hand a ticket to the on-call engineer.
```

## Qué cuesta y cuándo quedarse aquí

Cada página que se añade cuesta una línea de índice, y el checker es código que hay que mantener. Si el directorio tiene una docena de páginas y la búsqueda ya las encuentra, conviene leer [Cuándo no usar OKF](when-not-to-use-okf.md) antes de seguir.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título. En el historial del control de versiones de nuestro repositorio contamos los archivos que contenían cada prefijo en el momento de su primer uso y 1, 2, 7, 14 y 21 días después. Nuestro propio prefijo estaba en 20 archivos el primer día. El cambio de nombre, unas 34 horas después del primer uso, modificó unas 35 líneas en 22 archivos: 17 páginas del bundle, el registro de cambios del bundle, dos registros de decisión que lo nombraban y dos archivos de código. El prefijo de la herramienta de trazabilidad estaba en 32 archivos el primer día, en unos 290 un día después, en unos 2100 al cabo de una semana y en unos 3300 al cabo de tres semanas. La mayor parte de ese crecimiento son documentos que la herramienta generó o incorporó en muchos bundles, no un único bundle escrito a mano que crece. No renombramos ese prefijo, así que el costo de renombrarlo al cabo de una semana es el número de archivos, no un esfuerzo medido.

Esta parte también la medimos: construimos el bundle de ejemplo de los pasos 2 y 3 (un índice raíz, dos páginas y un registro de cambios) y ejecutamos el validador oficial y el script de listado de conceptos publicados con la especificación. El validador informó de 0 errores y 0 advertencias, y el script listó las dos páginas con sus tipos. Eso muestra que los ejemplos son conformes; no muestra que las cinco reglas sean las adecuadas.

Lo que no contamos, y sigue siendo experiencia: que estas cinco reglas sean las adecuadas para empezar. Las reglas 1, 3 y 5 formaron parte de nuestra decisión de adoptar OKF y se aplicaron durante toda la migración. La comprobación del índice imprime la línea que hay que añadir porque los agentes que escribían páginas olvidaban las entradas del índice y escribían mal las rutas. No hemos medido cuánto tarda un primer bundle.

Más tarde contamos unos 20 bundles que mantenemos para proyectos aparte. Dos partes de esta página no se cumplieron en todos ellos. El paso 1 supone un directorio que mover; tres de esos proyectos eran nuevos, no lo tenían y escribieron sus bundles desde cero. El paso 5 se omitió en todos: ninguno de esos bundles tiene un `log.md`. Los pasos de arriba siguen siendo los que seguimos en nuestro bundle principal.
