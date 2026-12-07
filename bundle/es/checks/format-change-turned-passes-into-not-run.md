---
type: Pitfall
title: "Un cambio de ejecutor de pruebas convirtió las pruebas superadas en «no ejecutadas» durante cuatro días"
description: Cuando el repositorio de código cambió de ejecutor de pruebas, nuestro script que lee los registros de CI dejó de poder leer los resultados, y los diseños de pruebas sin resultado pasaron de 33 a 329 mientras las pruebas seguían pasando. La importación debe fallar cuando no lee ninguna línea o muchas menos que la vez anterior.
tags: [checks, ci, evidence, tests]
x-okfbp-nav-title: "Superadas que pasaron a no ejecutadas"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/format-change-turned-passes-into-not-run.md
x-okfbp-source-sha256: "b291e620c8b22d549838723bdb9f186ca2e5d18d8fd868bc10627ddb4d909da6"
---

# Un cambio de ejecutor de pruebas convirtió las pruebas superadas en «no ejecutadas» durante cuatro días

Si un bundle toma la evidencia de sus pruebas de la salida de CI de otro repositorio, un cambio en el formato de esa salida puede borrar esa evidencia sin que falle ninguna prueba. Nuestro script leyó el formato nuevo como si no hubiera nada, contó como «no ejecutada» cada prueba que no pudo leer y no dijo nada de la caída durante cuatro días.

Esta página se basa en una sola medición, hecha sobre los archivos de resultados del bundle y los registros de CI. La corrección que proponemos al final todavía no está hecha.

## Qué ocurrió

El más grande de nuestros bundles de proyecto (unos 1400 documentos) guarda sus documentos en un repositorio privado y su código en uno público. Los diseños de pruebas del bundle se verifican con pruebas que se ejecutan en el CI del repositorio de código. Un script descarga el registro de CI del commit, lee una línea por prueba y escribe un archivo de resultados que la herramienta de trazabilidad usa para decir qué requisitos están verificados.

El script reconocía una sola forma de línea, la que imprimía el ejecutor de pruebas antiguo:

```text
test parser::reads_empty_input ... ok
```

Cualquier prueba que no encontrara con esa forma se anotaba como «no ejecutada». Es la opción de fallar de forma segura: una línea que no se puede leer no es una prueba superada ([Los checkers deben fallar de forma segura](checkers-must-fail-closed.md)).

La misma tarde en que el bundle anotaba, en una pregunta abierta, 33 diseños de pruebas sin resultado, el CI del repositorio de código pasó a otro ejecutor de pruebas. Sus líneas tienen este aspecto:

```text
PASS [0.004s] (1306/1608) parser_test reads_empty_input
```

El script no encontró en ellas ninguna de las líneas que esperaba. Cuatro días después:

| | Antes del cambio | Cuatro días después |
|---|---|---|
| Diseños de pruebas sin resultado | 33 | 329 |
| Diseños de pruebas superados | no registrado | 71 |
| Pruebas en el último registro de CI | | unas 3100 |
| De ellas, anotadas como «no ejecutadas» | | unas 1700 |
| Requisitos indicados como no verificados | | 293 |

Las pruebas en sí pasaban. Abrimos el registro de CI y encontramos las líneas `PASS`.

Nada avisó a nadie. El informe de estado mostraba que los resultados procedían del mismo commit que la punta de la rama, lo cual era cierto, así que los resultados parecían recientes. Ninguna línea decía que más de la mitad de las pruebas del registro no se habían leído.

## Tres decisiones relacionadas que funcionaron

Un segundo bundle de proyecto (unos 210 documentos) también toma su evidencia del CI, y tomó tres decisiones que funcionaron:

- **Contar solo las ejecuciones en la rama principal para el mismo commit, y contar una prueba omitida como no ejecutada.** Una omisión no se convierte en una prueba superada.
- **Juzgar por una línea del registro, no por si el trabajo terminó con éxito.** Los trabajos de auditoría de dependencias terminan con éxito aunque encuentren un aviso de seguridad; en lugar de fallar, abren una incidencia. Mientras el diseño juzgaba por el éxito del trabajo, un aviso que llevaba una semana abierto contaba como prueba superada. El diseño busca ahora una línea que solo aparece cuando no hay avisos. Al aplicarlo a una ejecución anterior, uno de los dos trabajos de auditoría falló y el otro pasó, como correspondía.
- **Cuando se desactiva un trabajo, anotar lo que deja de comprobarse.** El responsable desactivó uno de los 16 trabajos de CI por un problema de suma de comprobación ajeno al repositorio. El diseño dice que, mientras siga desactivado, esa vía de instalación no está verificada, y juzga con los otros 15 trabajos. Cuando el trabajo vuelva, el diseño volverá a cambiar.

Cada una de estas decisiones hace que la evidencia diga menos, y no más, cuando la entrada no está clara. Ninguna detecta un cambio de formato, porque un cambio de formato no hace fallar nada.

## Qué haríamos

Todavía no hemos cambiado el script. La corrección que tenemos en mente trata la propia importación como una comprobación:

```text
import_results(log):
    lines = parse_test_lines(log)
    if len(lines) == 0:
        fail("no test lines recognized; did the log format change?")
    if len(lines) < 0.5 * len(last_import.lines):
        fail("recognized %d test lines, last time %d" % (len(lines), len(last_import.lines)))
    write_results(lines)
```

Una caída en las líneas legibles no demuestra un cambio de formato, porque se pueden eliminar pruebas. Pero una caída grande debería detener la importación y hacer que una persona lo mire, en lugar de convertirse en silencio en «no ejecutada».

## Qué cuesta y cuándo no conviene hacerlo

- **Otra forma de que falle la importación.** Una eliminación grande y deliberada de pruebas activa la segunda regla y necesita que alguien la confirme.
- **El umbral es una suposición.** No hemos probado ningún umbral sobre el historial real.

Si las pruebas y el bundle viven en el mismo repositorio y la herramienta lee los resultados directamente, sin analizar la salida de otro sistema, este modo de fallo es mucho menor. Crece con cada capa que no se controla entre la prueba y el archivo de resultados.

## Cómo lo sabemos

Nivel de evidencia: `measured`, una vez. El 33 sale de una pregunta abierta escrita en el bundle ese día; el 329, el 71 y el 293 salen del informe de estado de cuatro días después; las cifras de unas 3100 y unas 1700 son recuentos del último archivo de resultados. La causa sale de comparar la configuración de CI de antes y después del cambio con el patrón de línea del script. Confirmamos en un registro de CI que las pruebas pasaban. Las tres decisiones del segundo bundle salen de sus documentos de diseño y de su historial; el cambio de la auditoría se probó en una ejecución anterior. No medimos cuánto habría durado la caída si nadie lo hubiera mirado.
