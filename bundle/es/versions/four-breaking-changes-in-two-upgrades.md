---
type: Pitfall
title: "Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar"
description: "De la v0.1 a la v0.3, la especificación de OKF enumera cuatro cambios importantes, dos en cada actualización. Al comparar el texto de cada versión, encontramos los mismos dos en la primera actualización y uno más en la segunda, que la lista considera una aclaración. Antes de la 1.0 eso está permitido, así que conviene limitar el frontmatter a las claves que se han mantenido estables y fijar la versión a la que se apunta."
tags: [versions, breaking-changes, adoption]
x-okfbp-nav-title: "Cambios importantes en 2 actualizaciones"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "f453a5d8f7d1be14ed61ff903f9f88ba6e36b5b0ee7d2b6ed7cddaf26da87681"
---

# Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar

OKF no ha llegado a la 1.0. Pasó de la v0.1 a la v0.3, y la especificación enumera dos cambios importantes en cada actualización. Cuando comparamos nosotros mismos el texto de las tres versiones, encontramos los mismos dos en la primera actualización y un tercero en la segunda. Quien lo adopte ahora debería prever la próxima ruptura: limitar el frontmatter a las claves que no han cambiado, y registrar qué versión se sigue y qué texto concreto de ella.

## Qué ocurrió

![La especificación de OKF enumera cuatro cambios importantes en dos actualizaciones antes de la 1.0, dos en cada una.](okf-version-timeline.svg)

Las propias listas de cambios de la especificación nombran los cambios importantes. De la v0.1 a la v0.2 (OKF v0.3 Appendix B.1):

1. **`generated.at` sustituyó a `timestamp`.** Un consumidor puede recurrir al antiguo `timestamp` cuando falta `generated`.

   ```yaml
   # v0.1
   timestamp: "<when the content last changed>"
   # v0.2 and later
   generated: { by: writer-agent/1.0, at: "<when the content last changed>" }
   ```

2. **El `sources` del frontmatter sustituyó a la lista `# Citations` del cuerpo.** Un consumidor aún puede analizar una sección `# Citations` antigua.

De la v0.2 a la v0.3 (OKF v0.3 §13.1):

3. **Un campo de ruta sin `/` inicial se resuelve desde el directorio del archivo que lo contiene.** Una ruta escrita sin más desde la raíz del bundle, como hacían los ejemplos de la v0.2, ya no se resuelve. Para los bundles que declaran 0.2 o anterior, o ninguna versión, un consumidor puede probar la raíz del bundle como alternativa (OKF v0.3 §6.2).

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **El nivel de confianza procede solo de las verificaciones vigentes.** Un evento `verified` cuenta solo si su hora es igual o posterior a `generated.at` (OKF v0.3 §5.3). Una página editada después de una revisión humana deja de figurar como revisada por una persona. Para este cambio no hay alternativa de compatibilidad.

### Un cambio que la lista no nombra

Comparamos frase por frase los textos de la v0.2 y la v0.3, en busca de cualquier regla que haga que un bundle válido para la v0.2 deje de serlo o se lea de otra manera. Además de los cambios 3 y 4, encontramos uno.

5. **Los archivos y directorios cuyo nombre empieza por `.` ya no forman parte del bundle** (OKF v0.3 §3.2). La v0.2 decía que todo archivo `.md` distinto de `index.md` y `log.md` es un concepto. Un concepto guardado en un directorio como `.drafts/` ahora se omite, sea cual sea la versión que declare el bundle. El validador oficial de la v0.3 no dice nada, y el escáner oficial enumera un concepto menos.

La v0.3 lo presenta como una aclaración (OKF v0.3 §13.2). La especificación define un cambio importante en términos de campos y valores (OKF v0.3 §12), y esta regla trata de archivos, así que admite las dos lecturas. Lo contamos porque un consumidor lee de manera distinta el mismo bundle de la v0.2.

Hay otros dos cambios en el límite, y no los contamos. El validador oficial de la v0.3 rechaza un `log.md` con frontmatter, algo que la v0.2 no mencionaba. Un evento `verified` sin `at` antes otorgaba su nivel de confianza y ahora se ignora, pero la v0.2 ya describía todos los eventos con las dos claves.

La v0.2 también cambió después de publicarse. Su primer texto definía `stale_after`, `last_modified` y `usage_window` como fechas. Una edición posterior de la misma versión los convirtió en fechas con hora y desfase horario. La v0.3 vuelve a aceptar valores solo con la fecha, con un significado fijo (OKF v0.3 §13.2).

La v0.3 también añadió `superseded_by`, `title`, `description` y `license` en el índice de la raíz del bundle, y reglas para las claves de extensión `x-` (OKF v0.3 §13.3). Aclaró varias reglas sin romperlas, entre ellas el formato de la marca de tiempo y cómo se resuelven los enlaces y las rutas (OKF v0.3 §13.2).

Nada de esto incumple las reglas. Antes de la 1.0, una versión menor puede contener cambios importantes, siempre que la sección de cambios enumere cada uno (OKF v0.3 §12). La especificación no dice cuándo llegará la 1.0 ni qué exigirá.

## Qué hicimos

Uno de nuestros bundles estaba escrito para la v0.2, y lo pasamos a la v0.3. Los demás se crearon ya con la v0.3.

- **Fijamos la versión.** El `index.md` de la raíz de cada bundle declara `okf_version: "0.3"`, y nuestro checker falla si el valor es otro. Subirla es un cambio deliberado.
- **Limitamos a tres claves el frontmatter escrito a mano.** Las páginas que las personas y los agentes escriben a mano llevan `type`, `title` y `description`. Ninguno de los cambios importantes enumerados las tocó, así que esas páginas no necesitaron ninguna edición al cambiar la versión. Las páginas que escribe nuestra herramienta de trazabilidad llevan además `generated` y `sources`, así que los cambios sí podían alcanzarlas.
- **Releímos el vocabulario en cada actualización.** Cuando sube la versión, revisamos nuestra lista de tipos y las claves obligatorias frente al texto nuevo.
- **Registramos el commit, no solo el número de versión.** El día en que la v0.3 perdió su etiqueta de borrador, también se eliminó del texto la frase que define palabras clave como MUST y SHOULD. La especificación dice que, una vez publicada una versión, un cambio en su texto normativo exige una versión nueva (OKF v0.3 §12). La especificación no aclaraba si esa edición cuenta como un cambio en el texto normativo. Registrar el commit que se leyó permite responder esa pregunta más adelante.

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## Qué cuesta y cuándo importa menos

La inestabilidad fue una de las razones por las que al principio decidimos no adoptar OKF: el costo de seguir el formato llegó antes que cualquier beneficio medido (véase [Medir antes de adoptar](../adopt/measure-before-you-adopt.md)). Cada actualización cuesta una revisión del vocabulario, del checker y de cualquier página que use campos de ruta o verificaciones.

Si las páginas usaran solo `type`, `title` y `description`, y ninguna estuviera en un directorio cuyo nombre empiece por `.`, ninguno de estos cambios las habría tocado. Las rupturas afectaron a `sources`, a los campos de ruta, a los niveles de confianza y a dónde puede estar un concepto. Cuanto más se use de todo eso, más cuesta cada actualización.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. En las dos actualizaciones, no nos fiamos de las listas de cambios. Leímos cada frase que contiene una palabra clave normativa, clasificamos cada una y solo después comparamos nuestro resultado con las listas.

Para el paso de la v0.1 a la v0.2, emparejamos con el texto de la v0.2 cada una de las frases normativas de la v0.1, unas 25. Se rompieron dos reglas: los cambios 1 y 2. Las demás se mantuvieron, se reformularon o se hicieron más estrictas solo para los consumidores, como un MUST NOT donde la v0.1 decía SHOULD NOT. El texto de la v0.1 se conserva en el historial del repositorio público donde se publicó la especificación por primera vez.

Para el paso de la v0.2 a la v0.3, leímos cada línea normativa modificada entre el texto final de la v0.2 y el de la v0.3, unas 90 líneas. Así encontramos los cambios 3 y 4, y el cambio 5.

Después construimos bundles pequeños, uno por cada cambio candidato y uno de control con solo `type`, `title` y `description`. Los pasamos por el código oficial de cada versión: el código publicado con la v0.1, el agente de referencia de la v0.2 y el agente de referencia, el validador y el escáner de la v0.3. Declaramos como versión de cada bundle la más antigua, la más reciente y ninguna. El bundle de control no mostró ninguna diferencia entre la v0.2 y la v0.3. Los demás mostraron las diferencias descritas arriba.

Dos hallazgos quedan fuera del recuento. El código publicado con la v0.1 rechazaba cualquier concepto sin `timestamp`, aunque el texto de la v0.1 lo considera opcional, así que incluso nuestro bundle de control falló ahí. Además, la v0.1 permitía a los productores añadir cualquier clave. Un bundle que usara `status`, `verified` o `stale_after` con un significado propio se lee de otra forma con las herramientas de la v0.2 y la v0.3. No contamos ninguno de los dos, porque ninguno rompe una regla que fijara el texto de la v0.1. Otra persona podría clasificar estos casos límite de otra manera, así que su recuento podría diferir en uno o dos.

Lo que sigue siendo experiencia es la propia actualización. Pasamos a mano uno de nuestros bundles de la v0.2 a la v0.3; los demás se crearon ya con la v0.3. Las fechas de la v0.3 proceden del historial público de commits del repositorio de la especificación. El consejo de limitar el frontmatter a claves estables y fijar la versión es un razonamiento nuestro a partir de estos recuentos.

También contamos una vez a cuántas de nuestras páginas pueden alcanzar los cambios de la v0.2 a la v0.3. En unas 4200 páginas, contamos cuáles usan un campo de ruta sin `/` inicial o llevan un evento `verified`. Unas 830 (20 %) lo hacen, casi todas en dos bundles que escribe nuestra herramienta de trazabilidad. Unas 500 (12 %) no usan ninguna clave de la especificación aparte de `type`, `title`, `description` y `tags`. Hoy ninguna de nuestras rutas relativas se resuelve solo desde la raíz del bundle, así que ninguna se ha quedado con la lectura de la v0.2. Son recuentos de páginas a las que los cambios podían llegar, hechos después de la actualización. No reconstruimos cuántas páginas necesitaron una edición en su momento; el único commit de actualización que revisamos cambió seis archivos, uno de ellos una página.
