---
type: Pitfall
title: Un requisito ligado a las notas propias sobre una norma no puede avisar de que la norma cambió
description: Las cuatro páginas de nuestro bundle que ligaban requisitos a una norma externa, una ley y los términos de tres proveedores, apuntaban a notas propias sobre la norma, sin copia ni huella digital de ella. En un bundle de prueba, un cambio en el texto de la norma no produjo ningún aviso con esa forma, y produjo una advertencia en cuanto la página apuntó a una copia con huella digital.
tags: [links, requirements, external-sources, fingerprints]
x-okfbp-nav-title: "Ligar requisitos a la norma"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/bind-requirements-to-the-rule-not-to-your-notes.md
x-okfbp-source-sha256: "57da8712c226cfa1b5786289fed227f7e51e8604aa2690d4ad7ad4b4683a7a98"
---

# Un requisito ligado a las notas propias sobre una norma no puede avisar de que la norma cambió

Algunos requisitos existen por una norma que no se escribe en el propio proyecto: una ley, un contrato, los términos de servicio de un proveedor. Si la página que representa la norma apunta a notas propias sobre ella, y no a una copia con huella digital del texto de la norma, el checker no tiene nada que comparar. La norma puede cambiar y todas las advertencias seguirán en silencio.

Esta página es `measured`. Construimos las dos formas en un bundle de prueba pequeño, cambiamos la norma y otras cuatro cosas, y contamos las advertencias. Las cifras están en «Cómo lo sabemos».

## Qué ocurrió

Uno de nuestros bundles tiene cuatro páginas que representan normas externas y condicionan requisitos: una ley y los términos de tres proveedores. Un requisito que una norma condiciona enlaza a la página de esa norma. La página da los números de cláusula y un resumen, y un campo de cada página indica quién puede cambiar la norma.

Las cuatro páginas estaban escritas a mano, y sus `sources` apuntaban a un documento propio: un libro de contabilidad de notas sobre cada proveedor y cada ley. Ninguna de las cuatro contenía el texto de la norma ni una huella digital de él.

Así que la cadena tiene un hueco en el extremo superior. Cuando un proveedor cambia sus términos, nada cambia en el bundle. Las notas solo se editan después de que alguien lea los términos nuevos, y nada impulsa esa lectura. Los requisitos siguen marcados como comprobados frente a normas que quizá ya no digan lo que dicen los resúmenes.

Lo descubrimos al leer las cuatro páginas, después de haber construido el mismo espejo para archivos de repositorio (véase [Reflejar una fuente externa con su huella digital y dejar que el checker avise cuando la fuente cambió](../staleness/mirror-outside-sources-with-a-fingerprint.md)). No hemos visto que un proveedor cambie sus términos sin que nos enteremos. La trampa es una consecuencia de cómo están construidas las páginas.

## Qué hicimos y qué da

La solución es convertir la página de la norma en un espejo. Desde entonces lo hemos hecho en las cuatro páginas, con diez copias guardadas del texto de las normas. El espejo apunta a una copia guardada del texto de la norma y registra la huella digital de ese texto, igual que un espejo de un archivo de repositorio. El requisito conserva su enlace a la página, y nada en el requisito cambia.

```yaml
# requirements/REQ-12.md
---
type: Requirement
title: Mail goes only to people who opted in
x-acme-links:
  - rel: bound-by
    to: EXT-7
---
```

```yaml
# references/EXT-7.md
---
type: External Reference
title: Section 7, Opt-in
x-acme-id: EXT-7
x-acme-origin: mirrored
x-acme-binding: standard          # contract | policy | standard | constraint | law
sources:
  - id: provider-terms
    resource: https://provider.example.com/terms
    x-acme-path: snapshots/provider-terms.md
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
---
```

Una copia guardada solo detecta cambios si algo la actualiza. Conviene que la comprobación descargue la fuente de forma programada, o que una herramienta externa entregue la huella digital actual. Para una fuente que no se puede descargar, se fija una fecha de revisión. Las tres opciones están en la página sobre espejos.

Con la cadena completa, una sospecha de incumplimiento se puede ordenar según el tipo de advertencia que la precedió. En el bundle de prueba, cada cambio de la tabla dio la advertencia de su fila, y ninguna otra.

| Qué notifica el checker | Qué cambió | Dónde mirar primero |
|---|---|---|
| La fuente del espejo cambió | La norma misma | Leer la diferencia en el texto guardado. Actualizar el resumen en la página de la norma y después revisar de nuevo cada requisito que la cita |
| El enlace de un requisito a la página de la norma necesita una nueva revisión | El resumen de la norma | Leer qué cambió en el resumen. Decidir si el requisito sigue vigente |
| El código que hay detrás de un requisito cambió | La implementación | Comparar el código con el requisito. Corregir el código, o cambiar el requisito a propósito |
| Ninguna advertencia | Ninguna de las tres desde la última comprobación | La cadena está incompleta: falta un enlace, la norma nunca se capturó o el código que importa no se vigila. Corregir la cadena |

La última fila importa tanto como las demás. Un incumplimiento sin advertencia previa no es un cambio de norma ni un cambio de código. Muestra que el rastro entre la norma y el código tiene un hueco, y eso también es un hallazgo.

## Qué costó y cuándo no conviene hacerlo

- **Una copia guardada y una descarga.** Alguien tiene que guardar el texto al leerlo, y algo tiene que compararlo después con la fuente. Una copia guardada que nada actualiza solo compara la copia consigo misma.
- **Texto que no se puede conservar.** Hay que comprobar si se puede almacenar una copia de la norma, y mantenerla fuera de un bundle público si no se puede publicar. La huella digital y un resumen propio pueden seguir siendo públicos.
- **Solo para normas que condicionan requisitos.** Los términos de un proveedor de los que no depende ningún requisito no necesitan un espejo.
- **No ocultar las notas.** Las notas siguen recogiendo lo que se decidió sobre la norma. Son el lugar adecuado para eso. No son el lugar donde vive el texto de la norma.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un bundle de prueba. Antes de medir, anotamos qué contaría en contra de la página: cualquier advertencia tras cambiar la norma en la forma de notas, ninguna advertencia tras cambiarla en la forma de espejo, o cualquier fila de la tabla que diera otra advertencia.

El bundle de prueba tenía una página de norma, un requisito condicionado por ella y un diseño que deriva del requisito y es dueño de un archivo de código. Todo estaba confirmado. Lo construimos dos veces: una con la página de la norma apuntando a un archivo de notas, como hacían nuestras cuatro páginas, y otra como espejo de una copia guardada del texto de la norma. Después hicimos un cambio cada vez, cada uno sobre una copia nueva, y ejecutamos el checker.

| Cambio | Forma de notas | Forma de espejo |
|---|---|---|
| Cambia el texto de la norma | nada | la fuente del espejo cambió |
| Se añade una línea a las notas | nada | nada |
| Cambia el resumen de la página de la norma | el enlace del requisito necesita una nueva revisión | el enlace del requisito necesita una nueva revisión |
| Cambia el código | el código cambió | el código cambió |
| Nada | nada | nada |

En la forma de notas, el texto de la norma vive fuera del repositorio, así que un cambio en él no deja nada que el checker pueda leer. Editar las notas tampoco sirvió: una página escrita a mano no vigila el archivo de sus `sources`. En la forma de espejo, después de releer el texto cambiado y confirmar el espejo, el enlace del requisito pidió una nueva revisión, como dice la primera fila de la tabla. Cada caso se ejecutó una vez. El checker es determinista, así que las repeticiones dan el mismo resultado.

En nuestros propios bundles, estas cuatro páginas son las únicas que ligan requisitos a una norma externa. Las cuatro apuntan ahora a copias guardadas.

**Sin medir.** Todavía no hemos visto un cambio real de una norma llegar a través del espejo, así que no se ha ordenado de esta manera ninguna sospecha real de incumplimiento. La prueba no muestra con qué frecuencia se actualizan en la práctica las copias guardadas ni cuánto cuesta leer las advertencias.
