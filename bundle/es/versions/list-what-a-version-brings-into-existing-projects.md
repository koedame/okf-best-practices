---
type: Practice
title: Nuestra prueba de la lista de actualización falló en 4 de los 5 commits que dejaron un nombre nuevo fuera de la lista
description: "Nuestra herramienta mantiene una lista de cada cambio que una actualización puede pedir a un proyecto, y una prueba falla cuando falta en ella un ajuste, una comprobación, una regla o un hook nuevos. Al reproducir unos 490 commits, la prueba falló en 4 de los 5 que dejaron fuera un nombre; el quinto usó un archivo de nombres anteriores. La prueba no detecta un cambio en un valor predeterminado."
tags: [versions, upgrades, tools]
x-okfbp-nav-title: "Qué pide una versión a los proyectos"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/list-what-a-version-brings-into-existing-projects.md
x-okfbp-source-sha256: "eec0026ed8ab9a167783964f07a6d7c7b9ef11234fcaeab7452c68e56359d76e"
---

# Nuestra prueba de la lista de actualización falló en 4 de los 5 commits que dejaron un nombre nuevo fuera de la lista

Quien construye una herramienta que usan muchos proyectos sabe que una versión nueva puede añadir un ajuste, una comprobación o una regla. Cada adición exige algo de los proyectos o no lo exige. Conviene guardar esa decisión en una lista, con una entrada por cambio, y dejar que una prueba rechace un cambio que no esté en la lista. Al reproducir el historial de nuestra herramienta, esa prueba falló en 4 de los 5 commits que dejaron fuera un nombre nuevo, y en cada caso el commit siguiente lo corrigió en menos de 15 minutos.

## La situación

Nuestra herramienta cambia a menudo, y cada proyecto que la usa conserva su propia copia de los archivos de la herramienta. Una actualización tiene que decir, para cada ajuste o comprobación nuevos, qué debe hacer el proyecto al respecto. No queríamos dejarlo a la memoria. Esperábamos que las adiciones llegaran a los proyectos sin avisar y que las comprobaciones nuevas cambiaran lo que pasa sin que nadie lo decidiera.

## Qué hicimos

Cuando un cambio añade una clave de ajuste, una comprobación, una regla o un hook, o cambia un valor predeterminado, el mismo commit añade una entrada a un registro. Cada entrada tiene un tipo:

| Tipo | Significado | Quién actúa |
|---|---|---|
| `automatic` | Solo añade algo, da el mismo resultado si se ejecuta dos veces y no cambia lo que pasa | La actualización lo aplica |
| `decision` | Cambia lo que pasa o falla | Decide una persona |
| `notice` | No hay nada que cambiar, pero el proyecto debe saberlo | La actualización lo imprime |
| `document` | Cambia la forma de los documentos | Una migración los mueve |

Un cambio que los proyectos nunca necesitan adoptar va en una segunda lista, con un motivo. Una prueba falla si una clave de ajuste, una comprobación, una regla o un hook no está en ninguna de las dos listas. Los nombres que existían antes del registro se guardan en un archivo de datos de prueba de unas 90 líneas. La prueba solo compara nombres. Un valor predeterminado cambiado, un ajuste anidado a más de un nivel de profundidad o un tipo de documento nuevo la superan, así que en esos casos todo depende de quien hace el cambio.

```python
REGISTRY = [
    Migration(kind="automatic", adds="config:results-per-design", how=add_key),
    Migration(kind="decision",  adds="check:no-orphan-tests",    how=ask_owner),
]
NO_ADOPTION = {
    "check:internal-self-test": "runs only on the tool's own repository",
}
```

En torno a la lista, el comando de actualización se comporta con cautela:

- No hace commit. Se niega a empezar cuando un archivo que editaría tiene cambios sin confirmar.
- Si sube el número de errores de lint, restaura los archivos que tocó.
- Para saber si alguien editó a mano un archivo de la herramienta, compara la copia con los archivos publicados de la misma versión que la copia, nunca con la versión más reciente. Cuando no puede obtener esa versión, informa «desconocido», no «sin ediciones».

## Qué tenemos hoy

El registro contiene 24 entradas: 10 automatic, 2 decision y 12 notice. El tipo `document` tiene el mecanismo funcionando y todavía ninguna entrada. Unos 180 cambios figuran como no necesitados de adopción, cada uno con su motivo. Nuestros registros muestran seis avisos entregados a un proyecto en poco más de dos semanas. Nuestro actualizador automático ejecuta la actualización sin el modo forzado y trata como fallida, hasta la ejecución siguiente, una actualización que añade errores de lint.

## Qué cuesta y cuándo no conviene hacerlo

- **Cada cambio lleva una entrada o un motivo.** Es un impuesto pequeño sobre cada adición, que se paga en el momento en que quien la hace conoce la respuesta.
- **Un motivo puede ser perezoso.** La prueba asegura que existe un motivo, no que sea bueno.
- **Sirve de poco para una herramienta con un solo proyecto.** Si se es la única persona usuaria, cada cambio se adopta al hacerlo.
- **Protege a los proyectos de una entrada que falta, no de una equivocada.** Un cambio archivado como `automatic` que sí altera lo que pasa no lo detecta esta lista.
- **No detecta un valor predeterminado cambiado.** Subir una comprobación de advertencia a error cambia lo que pasa en todos los proyectos, y la prueba lo deja pasar. Hasta ahora ninguna versión lo ha hecho.
- **La lista de nombres anteriores es una puerta trasera.** En un caso, el nombre de una comprobación nueva entró en ese archivo de datos de prueba en lugar del registro, y la prueba pasó. Conviene tratar cada línea nueva en ese archivo como una pregunta de revisión.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Reprodujimos el historial de la herramienta desde el commit que añadió la prueba hasta hoy, unas tres semanas. Ejecutamos la prueba del registro de cada commit que tocó los ajustes, las comprobaciones, los presets, los hooks, el registro o su prueba, unos 490 commits.

Pasó en todos salvo en 4. Al leer los diffs del mismo historial, unos 70 commits añadieron un nombre, y todos salvo 5 tocaron el registro en el mismo commit. La prueba falló en 4 de esos 5, y cada vez nombró el ajuste o la comprobación que faltaba. En cada caso, el commit siguiente añadió la entrada del registro, entre 4 y 14 minutos después. El quinto commit puso el nombre de la comprobación nueva en el archivo de nombres anteriores, y la prueba pasó.

También probamos la propia prueba en una copia de la herramienta. Un ajuste de primer nivel, una comprobación, una regla de un preset y un hook nuevos, cada uno fuera de las dos listas, la hicieron fallar; cada uno pasó una vez incluido en una lista. Una gravedad predeterminada cambiada, un ajuste anidado a varios niveles y un tipo de documento nuevo pasaron todos sin figurar en ninguna lista. Dos commits del historial cambiaron un valor predeterminado existente, y los dos actualizaron el registro a mano.

Lo que sigue siendo experiencia o razonamiento es el resto de la página. El registro, la lista de motivos y los avisos entregados existen, y los contamos en el repositorio de la herramienta. Nada de lo que tenemos guardado muestra si una prueba en rojo llegó a impedir que un commit entrara en la rama principal; los cuatro fallos de arriba entraron todos y se corrigieron justo después. No tenemos ningún periodo sin la prueba con el que comparar, porque la propia lista llegó con ella. No encontramos ningún caso en que comparar con la misma versión detectara una confusión real, y todavía no se ha registrado ninguna migración `document` ni ninguna actualización forzada por un agente. No afirmamos que esta lista haya evitado ningún fallo concreto. Es una sola herramienta y un solo equipo durante unas tres semanas, así que en otros casos las cifras pueden ser distintas.

Esta página trata de una herramienta que se publica. Para los cambios de la propia especificación de OKF, véase [Cambios importantes en dos actualizaciones](four-breaking-changes-in-two-upgrades.md). Para decidir si adoptar una versión nueva, véase [Actualizar según el propio bundle](gate-upgrades-on-your-own-bundle.md).
