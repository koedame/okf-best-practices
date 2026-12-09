---
type: Practice
title: "Listar lo que cada versión de una herramienta pide a los proyectos existentes y hacer fallar la compilación si falta algo en la lista"
description: "Nuestra herramienta mantiene una lista de cada cambio que una actualización puede pedir a un proyecto, clasificado como automático, decisión, aviso o documento. Una prueba falla cuando un ajuste, una comprobación, una regla o un hook nuevos no están ni en esa lista ni en una lista de motivos por los que no requieren adopción. La lista tenía 22 entradas y unos 150 motivos."
tags: [versions, upgrades, tools]
x-okfbp-nav-title: "Qué pide una versión a los proyectos"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/list-what-a-version-brings-into-existing-projects.md
x-okfbp-source-sha256: "8e942c91d727c45bb351241853a0a5c781e9f6122166e5415443bc2acad2b0c2"
---

# Listar lo que cada versión de una herramienta pide a los proyectos existentes y hacer fallar la compilación si falta algo en la lista

Quien construye una herramienta que usan muchos proyectos sabe que una versión nueva puede añadir un ajuste, una comprobación o una regla. Cada adición exige algo de los proyectos o no lo exige. Conviene guardar esa decisión en una lista, con una entrada por cambio, y dejar que una prueba rechace un cambio que no esté en la lista.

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

Un cambio que los proyectos nunca necesitan adoptar va en una segunda lista, con un motivo. Una prueba falla si una clave de ajuste, una comprobación, una regla o un hook no está en ninguna de las dos listas. Los nombres que existían antes del registro se guardan en un archivo de datos de prueba de unas 90 líneas.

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

En un momento dado el registro contenía 22 entradas: 9 automatic, 3 decision y 10 notice. El tipo `document` tiene el mecanismo funcionando y todavía ninguna entrada. Unos 150 cambios figuran como no necesitados de adopción, cada uno con su motivo. Nuestros registros muestran seis avisos entregados a un proyecto en poco más de dos semanas. Nuestro actualizador automático ejecuta la actualización sin el modo forzado y trata como fallida, hasta la ejecución siguiente, una actualización que añade errores de lint.

## Qué cuesta y cuándo no conviene hacerlo

- **Cada cambio lleva una entrada o un motivo.** Es un impuesto pequeño sobre cada adición, que se paga en el momento en que quien la hace conoce la respuesta.
- **Un motivo puede ser perezoso.** La prueba asegura que existe un motivo, no que sea bueno.
- **Sirve de poco para una herramienta con un solo proyecto.** Si se es la única persona usuaria, cada cambio se adopta al hacerlo.
- **Protege a los proyectos de una entrada que falta, no de una equivocada.** Un cambio archivado como `automatic` que sí altera lo que pasa no lo detecta esta lista.

## Cómo lo sabemos

Esto es `experienced`. El registro, la lista de motivos, la prueba y los avisos entregados existen, y los contamos en el repositorio de la herramienta. No encontramos ningún caso en que comparar con la misma versión detectara una confusión real, y todavía no se ha registrado ninguna migración `document` ni ninguna actualización forzada por un agente. No afirmamos que esta lista haya evitado ningún fallo concreto.

Esta página trata de una herramienta que se publica. Para los cambios de la propia especificación de OKF, véase [Cuatro cambios importantes en dos actualizaciones](four-breaking-changes-in-two-upgrades.md). Para decidir si adoptar una versión nueva, véase [Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle](gate-upgrades-on-your-own-bundle.md).
