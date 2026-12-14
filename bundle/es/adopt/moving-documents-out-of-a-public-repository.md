---
type: Practice
title: Después de sacar documentos de un repositorio público en dos etapas, 143 de 165 y 641 de 806 campos de origen seguían apuntando a archivos borrados, y ninguna comprobación informó de ellos
description: En dos proyectos que trasladaron documentos de un repositorio público a un bundle privado, 143 de 165 y 641 de 806 campos de origen seguían nombrando archivos que el repositorio público había borrado, y el checker de la herramienta de trazabilidad no informó de ninguno. El traslado en sí se hizo en dos etapas, copiar como réplicas y cambiar después del borrado; no lo comparamos con un traslado en una sola etapa.
tags: [adoption, migration, public-repositories]
x-okfbp-nav-title: "Sacar documentos del repositorio público"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/moving-documents-out-of-a-public-repository.md
x-okfbp-source-sha256: "4d853d44df085f072f17df6a4df20cc163c4f428c0148732c1fc9b99b93a12ac"
---

# Después de sacar documentos de un repositorio público en dos etapas, 143 de 165 y 641 de 806 campos de origen seguían apuntando a archivos borrados, y ninguna comprobación informó de ellos

Cuando unos documentos internos tienen que salir de un repositorio público de código hacia un bundle privado, conviene hacerlo en dos etapas: copiarlos como réplicas de los archivos públicos y convertir cada copia en la fuente de verdad solo cuando el archivo público ya no exista y se haya confirmado que no cambió entretanto. El traslado en sí puede hacerse en unas horas. Lo que queda después es un conjunto de referencias que siguen apuntando al lugar antiguo, y la mayoría de las comprobaciones no informan de ellas.

Nivel de evidencia: `measured` para el título: contamos los campos de origen sobrantes en los dos proyectos y ejecutamos el checker sobre ellos. Las dos etapas son experiencia vivida. No hicimos un traslado en una sola etapa para comparar, así que no podemos decir cuánto ahorró la segunda etapa.

## Qué ocurrió

Entre los unos 20 bundles de proyecto que examinamos, dos proyectos decidieron que en sus repositorios públicos de código quedaría solo lo que necesitan quienes usan el código. Los requisitos, los registros de decisión, las reglas de desarrollo, los procedimientos de operación y los documentos de diseño pasarían a un bundle privado.

- **Un proyecto** copió unos 100 registros de decisión y 30 reglas de desarrollo, y más tarde unos 140 documentos en total pasaron a ser propios del bundle.
- **El bundle más grande** (unos 1400 documentos hoy) recibió en una noche unos 1000 documentos de dos repositorios de código.

En los dos casos, los documentos se borraron del repositorio público el mismo día de la importación. Durante un tiempo, cada documento existió dos veces sin que estuviera decidido qué copia mandaba.

## Qué hicimos

**Etapa 1: copiar como réplicas.** Cada documento importado registraba que era una copia y nombraba el archivo público del que procedía, con un hash de lo que se copió. Mientras un documento es una réplica, el archivo público sigue siendo la fuente de verdad, y la herramienta de trazabilidad informa cuando el archivo público cambia.

```yaml
---
type: Decision
title: Retry outbound mail with backoff
description: Outbound mail is retried with growing delays so a provider outage does not lose messages.
x-acme-origin: mirrored
x-acme-source: https://git.example.com/acme/app/blob/main/docs/decisions/0042-retry-mail.md
x-acme-source-hash: "sha256:3f9a1c0e7b2d4a65"
---
```

**Etapa 2: cambiar después del borrado, no antes.** Cuando se fusionó el cambio que borraba los documentos públicos, el proyecto más grande comprobó, frente al padre de ese cambio, que ningún commit había tocado cada archivo de origen entre la importación y el borrado. Solo entonces pasó las copias a `x-acme-origin: authored` y quitó la ruta de origen. El cambio afectó solo al frontmatter.

| | Proyecto más pequeño | Bundle más grande |
|---|---|---|
| Copia y original a la vez | 1 hora y 23 minutos | unos 6 minutos hasta el borrado público |
| Paso a fuente de verdad | 13 minutos después del borrado, unos 140 documentos | tres rondas: 64 documentos a los 48 minutos, 576 a la 1 hora y 42 minutos, y los 2 últimos al cerrarse el traslado, unas 3,5 horas después de la importación |

En el proyecto más pequeño, el cambio hizo desaparecer 136 advertencias de «el origen cambió», porque sus orígenes ya no existían, y el veredicto de publicación fue el mismo antes y después.

**Lo que sigue siendo público se vigila, no se copia.** Los documentos dirigidos a los usuarios, como el README y los avisos de privacidad, se quedaron en el repositorio público. Para cada uno se creó en el bundle un pequeño documento de referencia externa que avisa cuando el archivo público cambia: 5 lugares en el proyecto más pequeño y 7 en el más grande. Siguen funcionando. El bundle más grande tiene hoy 3 de esas advertencias abiertas, y el proyecto más pequeño volvió a leer los archivos cambiados dos veces en la primera semana.

## Lo que aún apunta al lugar antiguo

**Campos de origen que apuntan a archivos borrados.** En el proyecto más pequeño, 143 de 165 campos de origen siguen nombrando archivos que el repositorio público borró, y el checker no informa de ninguno. Los contamos dos veces, con aproximadamente una semana de diferencia, y obtuvimos las mismas cifras. Se conservaron a propósito: quitar los hashes registrados obligaría a una nueva comprobación de unos 310 enlaces. En el bundle más grande, unos 640 campos de origen apuntan a archivos borrados. Estos campos ya no vigilan nada.

**Código que ya no nombra sus documentos.** Antes de borrar, el proyecto más grande listó cada línea del código que mencionaba un ID o una ruta de documento, unas 3300 líneas, y después las eliminó todas. Hoy una búsqueda en el código encuentra 0 menciones. La única conexión que queda es a través de las pruebas: unos 400 diseños de pruebas apuntan a unas 2350 pruebas. Un cambio en el código no genera nada en el lado de los documentos, y unos 47 de 155 archivos de pruebas no están ligados a ningún diseño de pruebas.

**ID que se parecen a los antiguos.** Los dos proyectos dieron a sus registros de decisión un prefijo nuevo en el bundle, para que la comprobación de archivos de origen que nombran documentos privados no saltara con cada mención antigua. Un proyecto nuevo que mantiene su bundle privado y su código público hizo lo mismo desde el principio y mantiene esa comprobación activada. Los detalles están en [Mientras los originales sigan en su sitio, apuntar a los registros citados por número en lugar de copiarlos](dont-copy-what-is-already-cited.md).

**Hashes y números de un historial reescrito.** Dos proyectos publicaron su repositorio con el historial recién reescrito. Los registros de sus bundles privados siguen nombrando commits y números de pull request del historial antiguo. En uno, el commit inicial de un rango de auditoría registrado ya no es antecesor de la rama actual, así que la próxima auditoría no puede partir de él. En el otro, una nota de historial tiene 33 líneas con hashes de commit, y solo una frase al principio dice a qué repositorio archivado pertenece cada uno.

**Pasajes retirados por motivos legales.** Un proyecto retiró nombres de productos de terceros de unas 100 páginas públicas y guardó los pasajes originales en su bundle privado. El único vínculo entre el texto público y el registro privado es un hash de commit en la prosa del registro.

**Comprobaciones del repositorio público que se quedaron sin objeto.** Después del traslado, una prueba del repositorio público que comprobaba los comandos de instalación de los documentos para desarrolladores encontró 0 documentos y se dio por superada. Se descubrió desde el lado del bundle. Véase [Cero documentos comprobados no es un «correcto»](../checks/zero-subjects-is-not-a-pass.md).

**Enlaces relativos en los cuerpos.** Unos 840 enlaces del bundle más grande apuntaban a la estructura antigua del repositorio y se corrigieron cinco días después; véase [Migrar un directorio cada vez](migrate-one-directory-at-a-time.md).

## Qué costó y cuándo no conviene hacerlo

- **Un paso de correspondencia que hay que escribir.** Los dos traslados necesitaron un script que registrara las rutas antiguas y, en el más grande, cada mención en el código antes de eliminarla.
- **Se pierde la navegación desde el código.** Con todas las menciones eliminadas, quien lee el código no puede encontrar el documento que hay detrás de una decisión. Solo quedan los enlaces de las pruebas.
- **Una limpieza que ninguna comprobación pide.** Los campos de origen colgantes, los hashes de un historial antiguo y las pruebas públicas vacías superan todas las comprobaciones.

Si los documentos pueden seguir siendo públicos, lo mejor es dejarlos donde están y evitar todo esto. Si se trasladan, conviene que el periodo en que conviven copia y original sea corto y hacer el cambio documento por documento, solo cuando se haya confirmado que su original no cambió. Cuando se prevé reescribir el historial de un repositorio, conviene registrar junto a cada hash a qué repositorio pertenece, o no registrar el hash.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Leímos los campos de origen del frontmatter de los dos bundles y comprobamos cada ruta registrada contra el último commit de su repositorio público. En el proyecto más pequeño hay 165 entradas en 156 documentos; 143 apuntan al repositorio público y ninguno de esos archivos existe ya, y las otras 22 apuntan a otros sitios. En el bundle más grande, 641 de 806 entradas apuntan a archivos borrados. Ejecutamos el checker de la herramienta de trazabilidad sobre copias de los dos bundles, con todos los hallazgos informativos a la vista. Dio hallazgos de otros tipos, como referencias en el texto sin enlazar y pruebas aún sin confirmar, pero ninguno sobre estos campos de origen. Contamos dos veces, con aproximadamente una semana de diferencia, con el mismo resultado. Otros bundles y otros checkers pueden comportarse de otra manera.

El resto de la página es experiencia vivida. Los tiempos salen del historial de commits de los bundles y de los repositorios públicos. Los recuentos de campos de origen colgantes, de advertencias y de archivos de pruebas sin ligar salen de la salida del checker y de la lectura del frontmatter de los bundles, en un momento dado, aproximadamente una semana después de los traslados. La cifra de unos 310 enlaces es la estimación escrita en las reglas del proyecto más pequeño, que no volvimos a calcular. Las menciones en el código salen de la lista que escribió el script de importación y de una búsqueda en el código actual. No medimos con qué frecuencia alguien necesitó ir del código a un documento después de eliminarse las menciones.

El procedimiento en dos etapas sigue siendo experiencia: contamos lo que queda de restos, pero no hicimos un traslado en una sola etapa para compararlo con las dos etapas.
