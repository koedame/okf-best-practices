---
type: Pitfall
title: Una página copiada de una plantilla conserva el tipo Template
description: Si el archivo de plantilla es en sí un concepto con type Template, una página copiada de él empieza con el tipo equivocado y nada en la especificación se queja. Se asocia el tipo esperado al directorio y la comprobación indica la línea que hay que cambiar.
tags: [frontmatter, type, templates]
x-okfbp-nav-title: "El tipo Template que se queda"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/template-type-left-behind.md
x-okfbp-source-sha256: "6fc9f2472595f5472b2df6256ff29e7f53060601b9d8ee20205df7fe6aa8b50c"
---

# Una página copiada de una plantilla conserva el tipo Template

Una plantilla que está dentro de un bundle necesita un `type` como cualquier otra página, y `Template` es el valor evidente. Así, cada página copiada de ella hereda `type: Template` hasta que alguien se acuerda de cambiarlo. Añadimos una comprobación para esto cuando vimos el hueco. En nuestro historial nunca se hizo commit de un registro con el tipo de la plantilla, así que no podemos decir cuántos detuvo la comprobación.

## La situación

Nuestros registros de decisión están en un directorio, con un archivo de plantilla al lado. Nuestras reglas exigen un `type` en cada página del bundle, así que la plantilla lleva uno:

```markdown
---
type: Template  # change to Decision after copying
title: "DR-XXXX: Title"
description: What was decided, in one sentence
# status: draft while proposed; deprecated plus superseded_by when replaced
---
```

Quien escribe copia el archivo, rellena el título, la descripción y el cuerpo, y hace el commit. Si no lee el comentario, el registro nuevo se queda con `type: Template`.

Lo probamos, y ninguna de las comprobaciones generales lo detecta. La [especificación](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) acepta cualquier tipo (OKF v0.3 §4.1). Nuestra comprobación del vocabulario también lo deja pasar, porque `Template` está en el vocabulario; la propia plantilla lo necesita. El registro es un concepto válido, pero con el tipo equivocado. Un lector que filtre por `type: Decision` no lo ve, y la línea del índice parece normal.

En una copia de nuestro bundle, copiamos la plantilla en un registro nuevo, rellenamos solo el título y la descripción, añadimos una línea de índice y ejecutamos el validador oficial: no informó de nada sobre el registro nuevo.

## Qué hicimos

Asociamos el tipo esperado a la ubicación. En el directorio de registros de decisión, todas las páginas excepto la plantilla deben tener `type: Decision`. El mensaje indica la línea y la causa probable:

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

Añadimos la comprobación en el mismo cambio en que la plantilla recibió su tipo, así que nunca hubo un periodo sin ella. Desde entonces hemos añadido unos 35 registros. Ninguno llegó al repositorio con `type: Template`, y ninguno conservaba las líneas de comentario de la plantilla. Al buscar `type: Template` en todo el historial de versiones solo aparece la propia plantilla. La comprobación se ejecuta antes de un commit y no guarda ningún registro de ejecución, así que no sabemos cuántas veces detuvo a quien escribía.

La plantilla lleva además el recordatorio como comentario en la propia línea de `type`, que es donde mira quien escribe cuando edita el frontmatter. YAML trata el texto posterior a `#` como un comentario, así que la plantilla se sigue interpretando como `type: Template`.

El mismo comentario de la plantilla cubre `status`. Un registro propuesto necesita `status: draft`, y uno sustituido necesita `status: deprecated` con `superseded_by` (OKF v0.3 §5.4). El comando que usamos para añadir frontmatter a una página incorporó opciones para ambos, de modo que quien escribe no tenga que teclear las claves a mano. Véase [usar solo draft, stable y deprecated](../trust/three-status-values.md) y [sustituir, no borrar](../people/supersede-dont-delete.md).

## Otra forma

Se puede dejar la plantilla sin `type`. Un archivo sin un `type` no vacío no es un concepto y los lectores lo omiten (OKF v0.3 §3.2). Entonces una página copiada no tiene `type`, y una comprobación de «type es obligatorio» la detecta sin ninguna regla especial. El validador oficial también advierte sobre un archivo así («no es un concepto»); lo vimos al quitar la línea de `type` de la misma copia de prueba. El costo se traslada a otra parte: la plantilla necesita una entrada en la lista de archivos Markdown que deliberadamente no son conceptos, con un motivo (véase [las exclusiones necesitan motivos](../adopt/exclusions-need-reasons.md)), y la plantilla deja de mostrar a quienes escriben cómo es un bloque de frontmatter completo. Optamos por mantener la plantilla como concepto y añadir la regla del directorio.

## Qué cuesta

Una regla en el checker, asociada a un directorio. Si los registros de decisión pueden estar en varios lugares, la regla necesita una manera de reconocerlos, como un patrón de nombre de archivo. El mismo enfoque sirve para cualquier directorio cuyas páginas compartan un tipo y que normalmente se creen a partir de una plantilla.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Medimos el hueco con un experimento, ejecutado una vez sobre una copia de nuestros registros de decisión: un registro copiado de la plantilla con `type: Template` pasa el validador oficial sin ningún hallazgo, y nuestro checker indica la línea que hay que cambiar. Si en cambio se quita la línea de `type`, el validador advierte que el archivo no es un concepto, y nuestro checker dice que falta el tipo.

También buscamos en el historial de versiones de un repositorio que mantiene un equipo pequeño. Entre los registros añadidos desde que la plantilla recibió su tipo, unos 35, ninguna página aparte de la propia plantilla tuvo nunca `type: Template`. Esa cifra muestra que no se hizo commit de ningún tipo equivocado. No muestra cuántos evitó la comprobación, porque estuvo ahí desde el principio y sus ejecuciones antes de cada commit no se registran.

Si el bundle ya tiene plantillas, conviene buscar `type: Template` fuera de los archivos de plantilla: el número de resultados mide justo el problema que describe esta página.
