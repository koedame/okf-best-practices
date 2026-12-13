---
type: Practice
title: "Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle"
description: "Una herramienta de documentación de la que dependemos a veces publica varias versiones en un día. Un trabajo automatizado instala una versión nueva solo después de que pasen las pruebas de la propia herramienta y de que su checker no informe de errores nuevos sobre nuestro bundle principal, así que un bundle pequeño que quedaba fuera de esa comprobación recibió 106 actualizaciones mientras arrastraba un error. En una semana de registros de ejecución, la comprobación del bundle detuvo 9 versiones que habían superado sus pruebas, todas porque la copia de nuestro entorno que usaba la barrera difería del real."
tags: [versions, tools, automation]
x-okfbp-nav-title: "Actualizar según el propio bundle"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/gate-upgrades-on-your-own-bundle.md
x-okfbp-source-sha256: "d67774fc1848417c365c762a3ac71cf83801b6f9c96fc2965169b1a3849cb88d"
---

# Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle

Cuando una herramienta que lee y escribe la documentación publica versiones con frecuencia, conviene probar cada versión nueva contra los documentos propios antes de que sustituya a la anterior. Las pruebas de la herramienta demuestran que funciona con sus ejemplos; para saber si funciona con el propio bundle, hay que probarla con él.

## Qué ocurrió

Nuestra herramienta de trazabilidad lee y escribe el frontmatter de nuestra documentación y lo comprueba. Cuando montamos la barrera, a veces publicaba varias versiones en un día; un día hubo tres. Después el ritmo aumentó. Cuando contamos más tarde su registro de cambios, había publicado unas 260 versiones en 16 días, con alguna publicación en cada uno de esos días: una mediana de 13 al día y un máximo de 50. Instalar cada versión a mano hacía que siempre fuéramos por detrás. Instalarlas todas automáticamente también tenía su riesgo: en la rama principal de la herramienta había al menos un commit subido con una prueba fallida.

## Qué hicimos

Un trabajo programado busca una versión nueva cada 15 minutos y la instala solo si pasa dos barreras. La segunda barrera es más estrecha de lo que decía una versión anterior de esta página: el checker de la versión nueva se ejecuta solo sobre nuestro bundle principal, y detiene la versión solo cuando informa de un error del que no informa la versión instalada. Un error que ya existía no la detiene.

```text
every 15 minutes:
    new = latest release of the tool
    if new == installed: stop

    run the tool's own test suite, with no secrets in the environment
        if any test fails: skip this release

    run the installed and the new release's checker on the main bundle
        if the new one reports an error the installed one does not:
            skip this release
        (errors both releases report do not stop it)

    if the release changes how fingerprints are computed:
        open a migration task; skip this release until the task is done

    install the release
    for every other bundle:
        run the tool's upgrade step
        if it fails or adds checker errors: leave that bundle out of this commit
    log how many tests were skipped
```

Importan dos detalles:

- **Las pruebas omitidas no son una barrera.** Algunas pruebas de la herramienta se omiten cuando falta algo que necesitan, como un navegador para las pruebas de extremo a extremo o un validador externo. En una versión se omitieron seis pruebas. Las omisiones pasan en silencio, así que el trabajo escribe su recuento en el registro, donde un aumento repentino se nota.
- **Un cambio de huellas digitales necesita a una persona o una tarea.** Si una versión calcula las huellas digitales de otra manera, todas las huellas digitales almacenadas parecerían desactualizadas a la vez. Esas versiones esperan hasta que alguien migre los documentos.

### Qué detuvo de verdad la barrera

Más adelante, el trabajo empezó a escribir una línea por ejecución. En cerca de una semana se ejecutó unas 260 veces y vio 80 versiones. Detuvo 7 versiones porque fallaron las pruebas de la propia herramienta, y 9 (el 11 %) en la comprobación del bundle, después de que hubieran superado sus pruebas.

Ninguna de las 9 se detuvo porque nuestros documentos tuvieran un error nuevo. En cada ocasión, la versión nueva no llegó a producir ningún resultado, y la causa estaba en la barrera, no en el bundle:

- **Una vez, la barrera pasó el bundle con una ruta fuera de su directorio temporal.** Una comprobación nueva de la versión calculaba las rutas de forma relativa a ese directorio y se caía. Copiar el bundle dentro del directorio lo resolvió, y la misma versión entró unos 45 minutos después.
- **Una vez, la barrera puso el directorio de resultados fuera del directorio temporal.** Una versión empezó a rechazar cualquier configuración que escribiera fuera de la raíz del proyecto, lo que cierra una vía por la que la configuración de otra persona podría sobrescribir archivos. Nuestra configuración real escribe dentro de la raíz y nunca se rechazó. Ocho versiones esperaron unas 14 horas, hasta que se cambió la copia de la barrera.

Así que, en esa semana, la comprobación del bundle nos dijo más sobre la barrera que sobre la herramienta. Conviene ejecutar la versión nueva sobre el bundle exactamente como se ejecuta cada día, con la misma estructura y la misma configuración. Una copia que solo difiere en dónde está cada cosa pone a prueba la copia.

### Asegurarse de que el trabajo vea todos los bundles

Esto nos ocurrió de verdad. El trabajo actualizaba los bundles de una parte de nuestro repositorio, pero los bundles guardados en otro sitio no estaban en su lista. Uno de ellos se quedó muchas versiones por detrás antes de que alguien lo notara.

Ahora los bundles se buscan en una sola función, compartida por el actualizador y por nuestro informe de trazabilidad, para que los dos no puedan discrepar sobre qué bundles existen. Cuando sube la versión de la herramienta, el trabajo ejecuta la actualización de la herramienta sobre cada bundle y pone el resultado en el mismo commit.

Ver todos los bundles no es lo mismo que comprobar todos los bundles. El paso de actualización llega a todos; la barrera del checker solo llega al bundle principal.

### Qué ocurrió fuera de la barrera

Más tarde examinamos unos 20 bundles de proyecto que están junto al bundle principal y reciben las mismas actualizaciones automáticas.

- **Un error sobrevivió a 106 actualizaciones.** En un bundle pequeño de 8 documentos, una persona corrigió una página a mano y no registró un hash nuevo. Desde entonces, el checker informa de esa página como error. Ejecutamos siete versiones de la herramienta, desde una anterior a la edición hasta la más reciente, sobre la página tal como está, y las siete informan del error, así que está ahí desde el commit que lo introdujo: unos siete días y medio. En ese tiempo, el trabajo instaló 106 versiones. Ninguna se detuvo, porque ninguna añadió el error.
- **Por diseño, esta barrera no ve un error que ya existía.** En uno de doce bundles pequeños (de 4 a 11 documentos cada uno), una edición a mano de un registro de seguridad dejó un error del mismo tipo. Seguía ahí más de tres días después, a través de todas las actualizaciones intermedias. Nuestro conjunto de pruebas solo pasa lint sobre el bundle principal, así que tampoco se puso nada más en rojo (véase [Alguien tiene que leer el resultado](../checks/someone-must-read-the-result.md)).
- **Las advertencias de las actualizaciones se resolvieron después, no se usaron como barrera.** Un bundle más reciente, de unos 210 documentos, recibió 109 actualizaciones en nueve días. Una actualización reescribió 133 de sus documentos y cambió la línea de versión y los datos adicionales de los enlaces. Las actualizaciones y los cambios en los documentos ascendentes generaron advertencias de revisión en tandas de docenas, y personas y agentes las leyeron y resolvieron cuando la versión ya estaba instalada. Ninguna ejecución del checker sobre este bundle decidió si una versión entraba.

### La misma barrera para la especificación

La misma idea vale cuando se sube `okf_version` en el índice de la raíz del bundle (OKF v0.3 §8.1): ejecutar un validador de la versión nueva sobre el bundle, y corregir lo que informe en el mismo cambio. Antes de la 1.0, una versión menor puede contener cambios importantes (OKF v0.3 §12), así que subir la versión puede cambiar lo que significan las páginas existentes.

## Qué cuesta y cuándo no conviene hacerlo

El trabajo cuesta tiempo de CI en cada versión. También puede retener una versión que sí se quiere: si una versión nueva añade una comprobación que falla en una página antigua, no hay actualización hasta que se corrija la página o cambie la herramienta. Alguien tiene que leer el registro cuando dejan de llegar versiones.

Usar como barrera solo los errores nuevos es un compromiso. Evita que un error antiguo bloquee todas las versiones futuras, pero también significa que la barrera no dice nada de los errores que ya existen. Si se acepta, hace falta otra cosa que informe de los errores existentes en cada bundle, en un lugar donde una persona los vea. Ejecutar el checker de la versión nueva sobre cada bundle, como esta página afirmaba antes que hacíamos, cuesta una ejecución del checker por bundle y por versión, y convierte el error antiguo de cualquier bundle en una parada para todos.

Si la herramienta publica pocas veces, conviene leer las notas de cada versión y actualizar a mano. Si la herramienta no escribe en los documentos y su checker solo informa, una actualización fallida cuesta poco, y la barrera puede ser más maquinaria de la necesaria.

## Cómo lo sabemos

Nivel de evidencia: `reasoned` para la barrera, que diseñamos a partir del ritmo de publicación y del commit con una prueba fallida que vimos en el repositorio de la herramienta. Ahora hemos contado lo que retuvo durante una semana, y ese recuento no muestra que la comprobación del bundle detectara ningún problema en nuestros documentos, así que el nivel se mantiene. El caso del bundle que el actualizador dejó atrás tiene nivel `experienced`: ocurrió una vez, y la lista única de bundles es nuestra corrección.

Hay dos partes medidas, una vez cada una, a partir de registros. El ritmo de publicación de arriba es un recuento de los encabezados del registro de cambios de la herramienta. Cómo instalaba las versiones el trabajo sale de los commits que hizo: unas 170 instalaciones, todas el mismo día en que se publicó la versión salvo 4, que fueron al día siguiente. La mayoría de las instalaciones avanzaron una versión. Unas 40 avanzaron de dos a ocho versiones de golpe, y unas 90 de esas versiones nunca se instalaron por sí solas. Esas instalaciones son anteriores al registro de ejecuciones del trabajo, así que, para ellas, no podemos saber cuántos de esos saltos se debieron a la barrera y cuántos a que varias versiones se publicaron dentro de un mismo intervalo de 15 minutos.

La semana de registros de ejecución está medida: unas 260 ejecuciones, 80 versiones vistas, 7 detenidas por las pruebas de la herramienta y 9 por la comprobación del bundle. Leímos el motivo de cada parada en la comprobación del bundle y atribuimos las dos causas a la copia de nuestro entorno que usaba la barrera, a partir del historial del código del trabajo y del registro de cambios de la herramienta. Una semana es poco tiempo, y tanto el ritmo de la herramienta como nuestros documentos cambian, así que otra semana podría verse distinta.

El alcance de la barrera sale de leer el código del trabajo, que compara los errores de la versión nueva con los de la versión instalada solo sobre el bundle principal. Lo que ocurrió fuera de la barrera está medido, una vez, en los bundles de proyecto: las 106 actualizaciones son commits del historial del bundle pequeño, y la antigüedad del error sale de ejecutar siete versiones de la herramienta sobre la página. El error de tres días sale de reproducir cada commit que cambió el cuerpo de un documento en seis bundles pequeños y ejecutar sobre él el checker actual; sobre esos commits pasados ejecutamos la versión actual, no la de aquel día. Las 109 actualizaciones y los 133 documentos reescritos son recuentos del historial del bundle más reciente. No contamos cuánto esperó cada advertencia generada por una actualización antes de resolverse.
