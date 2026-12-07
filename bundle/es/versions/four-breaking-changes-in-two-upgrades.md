---
type: Pitfall
title: "Cuatro cambios importantes en dos actualizaciones"
description: "De la v0.1 a la v0.3, la especificación de OKF hizo cuatro cambios importantes, dos en cada actualización. Antes de la 1.0 eso está permitido, así que conviene limitar el frontmatter a las claves que se han mantenido estables y fijar la versión a la que se apunta."
tags: [versions, breaking-changes, adoption]
x-okfbp-nav-title: "Cuatro cambios importantes"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "a17f01cb85c1045942a10b8d0c2585c221c986a99c4ed84802451a1dd0c2d0e2"
---

# Cuatro cambios importantes en dos actualizaciones

OKF no ha llegado a la 1.0. Pasó de la v0.1 a la v0.3, y cada actualización rompió dos cosas. Quien lo adopte ahora debería prever la próxima ruptura: limitar el frontmatter a las claves que no han cambiado, y registrar qué versión se sigue y qué texto concreto de ella.

## Qué ocurrió

![OKF hizo cuatro cambios importantes en dos actualizaciones antes de la 1.0, dos en cada una.](okf-version-timeline.svg)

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

La v0.3 también añadió `superseded_by`, `title`, `description` y `license` en el índice de la raíz del bundle, y reglas para las claves de extensión `x-` (OKF v0.3 §13.3). Aclaró varias reglas sin romperlas, entre ellas el formato de la marca de tiempo y cómo se resuelven los enlaces y las rutas (OKF v0.3 §13.2).

Nada de esto incumple las reglas. Antes de la 1.0, una versión menor puede contener cambios importantes, siempre que la sección de cambios enumere cada uno (OKF v0.3 §12). La especificación no dice cuándo llegará la 1.0 ni qué exigirá.

## Qué hicimos

Algunos de nuestros bundles estaban escritos para la v0.2, y los pasamos a la v0.3.

- **Fijamos la versión.** El `index.md` de la raíz de cada bundle declara `okf_version: "0.3"`, y nuestro checker falla si el valor es otro. Subirla es un cambio deliberado.
- **Limitamos a tres claves el frontmatter escrito a mano.** Las páginas que las personas y los agentes escriben a mano llevan `type`, `title` y `description`. Ninguno de los cuatro cambios importantes las tocó, así que esas páginas no necesitaron ninguna edición al cambiar la versión. Las páginas que escribe nuestra herramienta de trazabilidad llevan además `generated` y `sources`, así que los cambios sí podían alcanzarlas.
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

Si las páginas usaran solo `type`, `title` y `description`, los cuatro cambios no las habrían tocado. Las rupturas afectaron a `sources`, a los campos de ruta y a los niveles de confianza. Cuantos más de esos campos se usen, más cuesta cada actualización.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Pasamos nuestros propios bundles de la v0.2 a la v0.3. La lista de cuatro cambios está tomada de las secciones de cambios de la especificación (OKF v0.3 Appendix B.1 y §13.1), no de un recuento propio. Las fechas de la v0.3 proceden del historial público de commits del repositorio de la especificación.

Una parte sí está medida: a cuántas de nuestras páginas pueden alcanzar los cambios de la v0.2 a la v0.3. En unas 4200 páginas, contamos una vez cuáles usan un campo de ruta sin `/` inicial o llevan un evento `verified`. Unas 830 (20 %) lo hacen, casi todas en dos bundles que escribe nuestra herramienta de trazabilidad. Unas 500 (12 %) no usan ninguna clave de la especificación aparte de `type`, `title`, `description` y `tags`. Hoy ninguna de nuestras rutas relativas se resuelve solo desde la raíz del bundle, así que ninguna se ha quedado con la lectura de la v0.2. Son recuentos de páginas a las que los cambios podían llegar, hechos después de la actualización. No reconstruimos cuántas páginas necesitaron una edición en su momento; el único commit de actualización que revisamos cambió seis archivos, uno de ellos una página.
