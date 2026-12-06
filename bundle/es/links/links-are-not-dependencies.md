---
type: Pitfall
title: Los enlaces no son dependencias
description: Cuando tratamos cada enlace entre páginas como una dependencia para detectar contenido desactualizado, los enlaces añadieron unas 14 veces más advertencias que la referencia y subieron la recuperación (recall) 2,6 puntos. Conviene reservar los enlaces para la lectura y declarar las dependencias aparte.
tags: [links, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/links-are-not-dependencies.md
x-okfbp-source-sha256: "e4a987dae07c976b6db70cf5eaa77c3bb53dab5fd9063cf44fa84030ef42ea32"
---

# Los enlaces no son dependencias

Un enlace indica a quien lee adónde ir a continuación, pero no indica a una herramienta que la página de origen se queda desactualizada cuando cambia el destino. Cuando dejamos que el aviso de contenido desactualizado se propagara por los enlaces, estos añadieron unas 14 veces más advertencias que las que teníamos sin ellos, y apenas detectaron nada nuevo.

## Qué ocurrió

Queríamos un detector de contenido desactualizado: cuando cambia un archivo que una página describe, se señala la página hasta que alguien la edita. Lo probamos reproduciendo unos cinco meses de historial (unos 2200 commits, unas 220 páginas) en dos condiciones.

- **Enlaces ignorados.** Una página dependía solo de los archivos del repositorio cuyas rutas reales aparecían en su cuerpo: scripts, configuración y similares. Las demás páginas no se tenían en cuenta.
- **Enlaces como dependencias.** Lo mismo, y además cada mención de otra página se convertía en un enlace, y las dependencias se seguían a través de los enlaces de forma transitiva. Si la página A enlaza a la página B y cambia un archivo de B, también se señala A.

Cada advertencia era un episodio: desde el commit en que cambiaba una dependencia hasta que la página volvía a editarse. La verdad fundamental eran unos 1400 pares en los que cambiaba una dependencia y, en un plazo de 14 días, la página se corregía en un commit aparte cuyas líneas eliminadas nombraban esa dependencia.

![Seguir los enlaces añadió unas 14 veces las advertencias de la referencia y subió la recuperación solo del 54,2 % al 56,8 %.](links-are-not-dependencies.svg)

| | Enlaces ignorados | Enlaces como dependencias |
|---|---|---|
| Recuperación (recall; pares señalados cuando cambió la dependencia) | 54,2 % | 56,8 % |
| Advertencias emitidas | unas 1900 | unas 1900 + unas 26 000 |

Las advertencias adicionales llegaron a través de páginas centrales. Unas pocas páginas a las que enlazan muchas otras (páginas de visión general y guías prácticas de uso extendido) cambiaban con frecuencia, y cada página que las enlazaba heredaba cada cambio.

La referencia también tenía ruido. Leímos una muestra aleatoria de 40 advertencias de la referencia y 4 (10 %) apuntaban a un texto que se había quedado incorrecto o incompleto. Multiplicar eso por 14 habría enterrado las advertencias útiles.

### Un bundle que hizo lo contrario

En otro bundle de proyecto se tomó la decisión contraria, y el costo fueron advertencias que nadie leyó. Al copiar un conjunto de documentos de reglas desde otro repositorio, las menciones entre los documentos copiados se convirtieron en enlaces de dependencia con tipo: unos 280. Su herramienta marca para una nueva comprobación cada enlace que depende de un documento cuando ese documento cambia. Los enlaces se concentraron en unas pocas páginas centrales: hay 107 documentos de los que depende algún otro, y de los más solicitados dependen 12, 10 y 9 documentos.

En dos días, algunos de esos documentos centrales se corrigieron para que coincidieran con cómo se trabajaba de verdad. Cada corrección marcó sus enlaces descendentes, y quedaron 36 enlaces a la espera de una nueva comprobación, la mayoría de tres documentos (11, 7 y 6 enlaces). Cuando contamos, de 6 a 7 días después, no se había mirado ninguno de los 36. En ese bundle, estas advertencias se habían rebajado a información y ninguna comprobación bloquea el trabajo, así que nada obligaba a nadie a leerlas. No comprobamos cuántos de los 36 necesitaban una corrección.

## Qué hicimos

Reservamos los enlaces para los lectores y declaramos las dependencias en otro lugar.

La especificación nos da margen para ello. Un enlace «asserts an untyped, directed relationship» (afirma una relación dirigida y sin tipo) ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Dice que una página apunta a otra, no por qué. El grafo del bundle lo forman los enlaces y los campos de ruta (OKF v0.3 §6.4); `sources` es uno de esos campos de ruta (OKF v0.3 §5.1, §6.2). Usamos `sources` cuando una página reproduce un archivo:

```yaml
---
type: Design Record
title: Job runner limits
description: How many jobs each runner takes, and where that number is set.
sources:
  - id: runner-config
    resource: https://git.example.com/acme/ops/blob/main/config/runner.yaml
---

The runner takes four jobs at a time. See [How jobs are queued](../concepts/job-queue.md) for the order.
```

El enlace a `job-queue.md` sigue siendo un simple enlace: lo único que puede dejar desactualizada esta página es `runner.yaml`. Una fuente externa al bundle se escribe como URL completa: un valor que se resuelve fuera de la raíz del bundle es externo, y los consumidores no deben leerlo como un archivo local (OKF v0.3 §6).

El detector sigue la misma división:

```text
for page in bundle:
    deps = declared_sources(page) or file_paths_in_body(page)
    # pages reached by links are not added to deps
    base = last_commit_that_edited(page)
    for dep in deps:
        if changed_since(dep, base):
            warn(page, dep)
```

Cuando un documento depende realmente de otro, nuestra herramienta de trazabilidad lo registra como un enlace con tipo en una clave de extensión, no como un enlace del cuerpo. Véase [escribir cada relación una sola vez, de descendente a ascendente, y calcular la inversa](write-links-in-one-direction.md).

## Qué cuesta y cuándo no conviene hacerlo

- Se renuncia a los 2,6 puntos de recuperación que habrían añadido los enlaces.
- Alguien tiene que escribir `sources`, o el detector tiene que leer las rutas de archivo del cuerpo. Las rutas mencionadas solo por el nombre base (`runner.yaml` sin directorio) se perdían: unos 120 pares en nuestra reproducción.
- Si las páginas son resúmenes cortos que reproducen las páginas a las que enlazan, un cambio en el destino puede invalidarlas de verdad. En ese caso conviene declarar explícitamente esas pocas dependencias, en lugar de activar la propagación por enlaces en todo el bundle.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en una sola medición sobre nuestro propio historial: una reproducción de unos 2200 commits a lo largo de unos cinco meses, unas 220 páginas, frente a unos 1400 pares de verdad fundamental. Las páginas seguían OKF v0.2 en aquel momento. El 10 % de precisión sale de leer una muestra de 40 advertencias.

El bundle en el que las menciones se convirtieron en dependencias lo contamos una vez, a partir de sus registros de enlaces y de la salida de su checker, unos 12 días después de crearse. Eso da el número de nuevas comprobaciones abiertas y cuánto tiempo llevaban abiertas, no cuántas eran acertadas.

El multiplicador de cada equipo depende de cuántas páginas centrales tenga y de la frecuencia con que cambien. En un bundle sin páginas centrales el aumento puede ser mucho menor. La tendencia debería mantenerse: la propagación transitiva a través de enlaces sin tipo añade advertencias más deprisa que verdaderos positivos.
