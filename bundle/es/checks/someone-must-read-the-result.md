---
type: Pitfall
title: Un checker que informa de un error no protege nada hasta que alguien lee el resultado
description: Nuestro checker se ejecutó en unos 20 bundles de proyecto e imprimió errores, pero las pruebas, el proceso de incidencias y la barrera de actualización miraban cada uno a otra parte, así que un error siguió ahí unos siete días y medio. Para cada bundle conviene nombrar el camino que lee los errores de su checker.
tags: [checks, ci, coverage, process]
x-okfbp-nav-title: "Alguien debe leer el resultado"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/someone-must-read-the-result.md
x-okfbp-source-sha256: "851550b51ecc1119b57e9525ceb7345732d817d965d1bc6e7222da2e2e3a9d23"
---

# Un checker que informa de un error no protege nada hasta que alguien lee el resultado

Un checker que se ejecuta y encuentra un error ya ha hecho su parte. Que después pase algo depende de qué lea su salida. Para cada bundle conviene nombrar lo que lee los errores del checker: una prueba que falla, una incidencia que se registra o una barrera que detiene un cambio. Si nada de eso mira ese bundle, sus errores se quedan ahí desde el commit que los introduce.

Esta página se basa en mediciones hechas reproduciendo el historial de commits y leyendo el código de cada camino. La corrección está apuntada como trabajo pendiente, pero todavía no está hecha.

## Qué ocurrió

Nuestro bundle principal tiene una prueba que ejecuta el checker, y un error ahí pone la compilación en rojo el mismo día. Unos 20 bundles de proyecto más usan la misma herramienta y el mismo checker. En ellos encontramos errores que llevaban días ahí:

- **Unos siete días y medio.** En un bundle pequeño de 8 documentos, una persona corrigió una nota a mano y no registró un hash nuevo. El checker lo informa como error. Al ejecutar siete versiones de la herramienta sobre la página se vio que el error está ahí desde ese commit. En ese tiempo el bundle recibió 106 actualizaciones automáticas de la herramienta.
- **Más de tres días.** En uno de seis bundles pequeños, una edición a mano de un registro de seguridad se integró sin un hash nuevo. Más de tres días después, el error seguía ahí. El propio mensaje del checker dice cuál es el problema: la fecha registrada de la página es antigua, así que la revisión anterior sigue pareciendo válida.

Seguimos los tres caminos que leen los resultados del checker y vimos que cada uno cubría otra cosa:

| Camino | Qué lee | Por qué se escapó el error |
|---|---|---|
| Un proceso que convierte los hallazgos en incidencias | Hallazgos con gravedad «advertencia» | Los errores nunca se registran ([Las advertencias que se registran automáticamente como incidencias llegan en el momento equivocado](../people/warnings-as-tickets.md)) |
| El conjunto de pruebas | Los errores del checker en el bundle principal; en los demás bundles, solo si reconstruir el índice cambia algún archivo | Ninguna prueba pasa el checker por los bundles de proyecto |
| La barrera de actualización de la herramienta | Los errores que la versión nueva informa en el bundle principal y que la instalada no informa | Solo el bundle principal, y solo los errores nuevos ([Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle](../versions/gate-upgrades-on-your-own-bundle.md)) |

Cada decisión tenía sentido donde se tomó. El proceso de incidencias omite los errores porque las pruebas ya los detectan en el bundle principal. La barrera ignora los errores antiguos para que un error antiguo no bloquee todas las versiones. Juntas, dejan los bundles de proyecto sin nadie que lea sus errores.

Dos casos más pequeños siguen el mismo patrón:

- **Hallazgos de revisión de nivel informativo.** En un bundle de unos 210 documentos, editar unos pocos registros muy enlazados generó 36 hallazgos que indicaban que había que revisar las páginas que los enlazaban. Esos hallazgos son de nivel informativo y nada se detiene por ellos. Entre seis y siete días después, nadie había revisado ninguno.
- **Las comprobaciones basadas en rutas pierden los documentos que se mueven.** Una comprobación de terminología de un área temática encontraba sus documentos mediante una lista de rutas. Cuando varios proyectos movieron documentos de una carpeta privada a sus bundles, los documentos movidos quedaron fuera de la comprobación. En un proyecto, alguien añadió la ruta del bundle a la lista, y la comprobación encontró entonces 9 términos que corregir. En otro proyecto de la misma área temática nunca se añadió la ruta, y uno de esos términos sigue en su bundle.

## Qué hicimos

Tenemos apuntado como trabajo pendiente que los errores del checker de cada bundle lleguen a alguien, pero todavía no está hecho. La comprobación que queremos es breve:

```text
for bundle in all_bundles():
    readers = [p for p in result_paths if p.covers(bundle, severity="error")]
    if not readers:
        report(f"{bundle}: nothing reads checker errors")
```

- **Listar cada bundle y el camino que lee sus errores.** Conviene usar la misma lista de bundles que usan las demás herramientas, para que ninguna de ellas pueda pasar por alto un bundle nuevo.
- **Decidir por separado para cada gravedad.** Un camino que lee las advertencias no es un camino que lea los errores.
- **Al mover documentos, mover también las comprobaciones que los seleccionan por ruta.** En el mismo cambio, buscar la ruta antigua en las comprobaciones.

## Qué cuesta y cuándo no conviene hacerlo

Hacer que los errores de cada bundle hagan fallar una prueba significa que un error antiguo de un proyecto puede detener el trabajo en todos ([Una prueba sin enlazar no debe frenar el trabajo de todos](dont-block-unrelated-work.md)). Un informe que reúne en un solo lugar los errores de todos los bundles es más barato, pero necesita una persona que lo lea con regularidad; una lista que nadie abre es lo mismo que no tener lista.

Con un solo bundle y una prueba que ejecuta su checker, ya hay alguien que lee. Esta página importa cuando hay bundles que han crecido alrededor del principal.

## Cómo lo sabemos

Nivel de evidencia: `measured`, una vez. En seis bundles pequeños recreamos el bundle en cada commit que cambiaba el cuerpo de un documento y ejecutamos el checker; en el bundle de 8 documentos, ejecutamos siete versiones de la herramienta sobre la página. Leímos el código del proceso de incidencias, de las pruebas y de la barrera de actualización para ver qué lee cada uno. Los 36 hallazgos de revisión y su antigüedad salen de una ejecución del checker sobre ese bundle y de su historial. La comprobación de terminología sale de su código y de los commits que movieron los documentos. Ejecutamos el checker actual sobre commits pasados, así que una versión anterior podría haber informado de otra manera ese día. No buscamos en el gestor de incidencias; «nadie lo vio» significa que ninguna incidencia, commit ni resultado de prueba menciona el error. Un checker que ni siquiera puede ejecutarse es un fallo distinto, que se trata en [Los checkers deben fallar de forma segura](checkers-must-fail-closed.md).
