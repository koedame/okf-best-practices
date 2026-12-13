---
type: Pitfall
title: Un stale_after solo con fecha es un instante distinto para cada lector, así que conviene escribir el desplazamiento horario
description: OKF v0.3 lee stale_after 2027-03-31 como la medianoche UTC. Siete de las 15 formas de analizarlo que ejecutamos lo leyeron en cambio como la medianoche local, y un agente LLM sin la especificación dio por actualizado todo el día indicado, con lo que falló 15 de 30 comprobaciones en el límite. Conviene escribir entre comillas un date-time con desplazamiento horario, en el instante que se quiere decir.
tags: [trust, staleness, lifecycle, yaml]
x-okfbp-nav-title: "Plazos solo con fecha"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/date-only-deadlines.md
x-okfbp-source-sha256: "35dad731f038777e5c0545edcc9df88795978f6d571a8b1b4e3c9980b353d8cc"
---

# Un stale_after solo con fecha es un instante distinto para cada lector, así que conviene escribir el desplazamiento horario

Una fecha sin más, como `2027-03-31`, nombra un día, y un día empieza en un instante distinto en cada zona horaria. OKF v0.3 fija su significado como la medianoche UTC, pero los analizadores y los agentes habituales no conocen esa regla. Un date-time con desplazamiento horario significó el mismo instante para todos los lectores que probamos.

## Qué ocurrió

El significado de una marca de tiempo solo con fecha cambió dos veces. El texto de la v0.2 no le asignaba ninguna zona horaria. Después de esa publicación, el texto se cambió para exigir un date-time con desplazamiento horario. La v0.3 vuelve a aceptar una fecha sola y dice que significa el comienzo de ese día en UTC, mientras que un date-time sin desplazamiento horario sigue sin ser válido (OKF v0.3 §5, §13.2).

La implementación de referencia del repositorio de OKF siguió el mismo camino. Al principio, su comprobación de contenido desactualizado comparaba la fecha del calendario local del lector. La versión más estricta que vino después pasaba por alto cualquier valor sin desplazamiento horario, así que un `stale_after` solo con fecha nunca dejaba una página desactualizada. La versión de la v0.3 lo lee como la medianoche UTC y trata como desactualizado un valor mal formado.

La especificación ya es clara, pero un valor solo con fecha sigue siendo fácil de escribir. La plantilla para escribir páginas del repositorio de OKF pide `stale_after` como una fecha al final del ciclo de revisión, aunque el mismo material indica que una fecha significa las 00:00 UTC. Quien escribe ahí `2027-03-31` bien puede querer decir «válido hasta el 31 de marzo inclusive», que no es lo que dice la v0.3.

## Por qué ocurre

Una fecha no tiene hora del día, así que cada lector pone una. Las bibliotecas estándar de Python y de Ruby, PyYAML, Psych y GNU date ponen la medianoche local. `Date` de JavaScript pone la medianoche UTC si se le da solo una fecha, pero la hora local si se le da un date-time sin desplazamiento horario.

YAML añade un segundo paso. Un cargador de YAML 1.1 convierte una marca de tiempo sin comillas en un objeto de fecha o de hora antes de que el código vea la cadena. Con un date-time sin desplazamiento horario, dos de los lectores que ejecutamos dieron un instante distinto sin otra diferencia que las comillas.

La intención de quien escribe añade un tercero. Una página «válida hasta el 31 de marzo» se desactualiza en la siguiente medianoche local. La lectura de la v0.3 es la medianoche UTC del comienzo del 31 de marzo, entre 10 y 35 horas antes, según la zona.

## Qué medimos

Leímos cuatro formas de una misma marca de tiempo en seis zonas horarias, de UTC+14 a UTC−11, con 15 formas de leerla. Un lector «se movía» cuando su instante cambiaba con la zona horaria de la máquina.

| Valor | Lectores cuyo instante se movió | Lectores que coincidieron con OKF v0.3 |
|---|---|---|
| `2026-12-31` | 7 de 15, hasta 25 horas | 8 de 15 |
| `2026-12-31T00:00:00` (sin desplazamiento horario) | 13 de 15, hasta 25 horas | 0 de 15: ninguno lo rechazó, aunque la v0.3 lo considera no válido |
| `2026-12-31T00:00:00Z` | 0 de 15 | 15 de 15 |
| `2026-12-31T00:00:00+09:00` | 0 de 15 | 15 de 15 |

Después ejecutamos comprobaciones sencillas de contenido desactualizado cada hora, desde 48 horas antes de la fecha hasta 48 horas después, en cada zona. Con el valor solo con fecha, las comprobaciones que comparan fechas locales, que comparan cadenas o que analizan el valor sin zona discreparon entre zonas en 25 de 97 horas. La versión de referencia más estricta dio la página por actualizada en todas las horas posteriores al plazo. La versión de la v0.3 y una comparación de fechas UTC nunca discreparon de la especificación.

Preguntamos a un agente LLM si una página estaba desactualizada a ciertas horas locales, con ocho comprobaciones por ejecución y cinco ejecuciones por condición. Seis comprobaciones caían en el límite, donde la lectura de la v0.3 y una lectura local difieren.

| Condición | Comprobaciones en el límite acertadas | Otras comprobaciones acertadas |
|---|---|---|
| Solo fecha, sin el texto de la especificación | 15 de 30 | 10 de 10 |
| Date-time con `Z`, sin el texto de la especificación | 30 de 30 | 10 de 10 |
| Solo fecha, con OKF v0.3 §5 incluido | 30 de 30 | 10 de 10 |
| Date-time con `Z`, con OKF v0.3 §5 incluido | 30 de 30 | 10 de 10 |

Las 15 respuestas erróneas dieron por actualizada una página desactualizada, y las cinco ejecuciones dieron cada vez las mismas respuestas. Sus respuestas coincidieron con una misma lectura en las 30 comprobaciones en el límite: el día indicado sigue actualizado hasta que termina en la zona del propio lector. Ese patrón lo vimos después de puntuar, así que conviene tomarlo como una descripción, no como una regla probada.

## Qué hacemos

Conviene escribir el primer instante en que la página está desactualizada, como un date-time entre comillas con desplazamiento horario. Si una revisión vence «hasta el 31 de marzo en Tokio», la página está desactualizada desde el comienzo del 1 de abril allí:

```yaml
---
type: Runbook
title: Rotate the acme-gateway signing key
stale_after: "2027-04-01T00:00:00+09:00"
x-acme-review-cycle: quarterly
---
```

`"2027-03-31T15:00:00Z"` es el mismo instante y también es correcto. Las comillas impiden que un cargador de YAML 1.1 convierta el valor en un objeto de un tipo propio.

Al leer, conviene aplicar una sola regla: la de la especificación. Una fecha sola es la medianoche UTC, un date-time necesita desplazamiento horario, y cualquier otra cosa está mal formada y, por tanto, desactualizada (OKF v0.3 §5, §5.5). Un checker también puede rechazar los valores solo con fecha en las páginas propias:

```python
def check_stale_after(page):
    raw = page.frontmatter.get("stale_after")
    if raw is None:
        return
    if not isinstance(raw, str):
        warn(page, "quote stale_after so it stays a string")
    elif DATE_ONLY.fullmatch(raw):
        warn(page, "date only means 00:00 UTC; write the moment with an offset")
    elif parse_rfc3339_with_offset(raw) is None:
        error(page, "stale_after has no offset or cannot be parsed")
```

Cuando un agente comprueba si las páginas están desactualizadas, conviene darle la regla. Con las líneas de §5 y §5.5 sobre las marcas de tiempo en el prompt, el agente de arriba acertó las 30 comprobaciones en el límite.

## Qué cuesta y cuándo no conviene hacerlo

- **Alguien tiene que elegir una zona.** «Hasta el 31 de marzo» significa un instante distinto en cada oficina. Un equipo repartido entre zonas tiene que acordar qué medianoche cuenta, o escribir UTC.
- **Los valores son más largos y más difíciles de leer.** `"2027-04-01T00:00:00+09:00"` dice menos de un vistazo que `2027-03-31`, y nombra el día siguiente.
- **No se puede corregir a los demás lectores.** Un consumidor que lee una fecha como la medianoche local sigue equivocado. El desplazamiento horario elimina el caso en el que eso importa: en nuestras ejecuciones, todos los lectores coincidieron en los dos valores con desplazamiento horario.

Si uno o dos días no importan, por ejemplo en una revisión anual, una fecha sola es aceptable. Hay que contar con que venza hasta 35 horas antes del final de ese día tal como lo leería uno mismo. Si no se usa `stale_after` en absoluto, nada de esto se aplica; véase [Dejar stale_after vacío salvo que la fecha de revisión sea real, y detectar el contenido desactualizado a partir del historial](stale-after-or-history.md).

## Cómo lo sabemos

Nivel de evidencia: `measured`, sobre valores inventados, no sobre nuestras páginas. Ninguna de nuestras páginas lleva `stale_after`, y los bundles de ejemplo del repositorio de OKF no usan ningún valor solo con fecha. De sus 79 marcas de tiempo, 44 son date-times entre comillas con desplazamiento horario y 35 son date-times sin comillas en UTC.

- **Lectores.** `datetime.fromisoformat` de Python 3.13.13, PyYAML 6.0.4, `Date` y `Date.parse` de Node 24.22, js-yaml 5.5.0, yaml 2.9.1 en su modo por defecto y en el de YAML 1.1, `Time.parse` de Ruby 3.4.9, Psych 5.5.0 y GNU date 9.4. Cada cargador de YAML leyó el valor con comillas y sin ellas, en seis zonas horarias.
- **Comprobaciones.** Cinco versiones de la comprobación de contenido desactualizado de la implementación de referencia, cuatro comprobaciones escritas a mano y cada uno de los lectores anteriores, cada hora durante 97 horas en seis zonas.
- **Zonas.** Para las 10 a 35 horas, comparamos las dos lecturas en las 563 zonas regionales de la base de datos de zonas horarias, sin sus entradas `Etc` de desplazamiento fijo, en diciembre y en junio. En diciembre, en 551 de ellas, la lectura de la v0.3 llegó al menos 12 horas antes del final del día local indicado.
- **El agente como lector.** Un agente LLM, sin herramientas, respondió en 20 ejecuciones: cuatro condiciones, cinco ejecuciones cada una y ocho comprobaciones por ejecución. Fijamos las respuestas correctas y el umbral de aprobado antes de las ejecuciones. Un solo modelo y un solo prompt son una muestra pequeña.
- **El agente como escritor.** En 10 ejecuciones más, el mismo agente escribió `stale_after` para cuatro plazos «válido hasta» en cuatro zonas. Los 40 valores fueron date-times con desplazamiento horario en el instante previsto, así que no encontramos ningún indicio de que los agentes escriban plazos solo con fecha. Sin el texto de la especificación, 12 de los 20 valores no llevaban comillas. No probamos cómo los escriben las personas.

No probamos Go, Java ni Rust, otras herramientas de OKF ni los días en que cambia la hora. Cómo llegó la especificación a su regla se explica en [Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](../versions/four-breaking-changes-in-two-upgrades.md).
