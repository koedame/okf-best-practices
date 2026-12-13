---
type: Practice
title: "Listar lo que cada versión de una herramienta pide a los proyectos existentes y hacer fallar la compilación si falta algo en la lista"
description: "Nuestra herramienta mantiene una lista de cada cambio que una actualización puede pedir a un proyecto, clasificado como automático, decisión, aviso o documento. Una prueba falla cuando un ajuste, una comprobación, una regla o un hook nuevos no están ni en esa lista ni en una lista de motivos por los que no requieren adopción. La lista tiene 24 entradas y unos 180 motivos. La prueba no detecta un cambio en un valor predeterminado."
tags: [versions, upgrades, tools]
x-okfbp-nav-title: "Qué pide una versión a los proyectos"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/list-what-a-version-brings-into-existing-projects.md
x-okfbp-source-sha256: "33893b9333f36de3e3fedbe0cfe68bf624cda52657aa57602f2e618bfccfbdae"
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

Esto es `experienced`. El registro, la lista de motivos, la prueba y los avisos entregados existen, y los contamos en el repositorio de la herramienta.

Probamos la propia prueba en una copia de la herramienta. Un ajuste de primer nivel, una comprobación, una regla de un preset y un hook nuevos, cada uno fuera de las dos listas, la hicieron fallar; cada uno pasó una vez incluido en una lista. Una gravedad predeterminada cambiada, un ajuste anidado a varios niveles y un tipo de documento nuevo pasaron todos sin figurar en ninguna lista.

También leímos el historial desde que llegó la prueba, unas tres semanas. Unos 70 commits añadieron nombres. Todos salvo cinco tocaron el registro en el mismo commit. Cuatro de esos cinco añadieron su entrada en el commit siguiente, minutos después, y uno usó el archivo de nombres anteriores. Dos commits cambiaron un valor predeterminado existente, y los dos actualizaron el registro. Nada de lo que tenemos guardado muestra cuándo se puso en rojo la propia prueba, así que no podemos decir cuántas entradas que faltaban detuvo. No encontramos ningún caso en que comparar con la misma versión detectara una confusión real, y todavía no se ha registrado ninguna migración `document` ni ninguna actualización forzada por un agente. No afirmamos que esta lista haya evitado ningún fallo concreto.

Esta página trata de una herramienta que se publica. Para los cambios de la propia especificación de OKF, véase [Cuatro cambios importantes enumerados en dos actualizaciones y uno sin enumerar](four-breaking-changes-in-two-upgrades.md). Para decidir si adoptar una versión nueva, véase [Adoptar una versión nueva de una herramienta solo si funciona con el propio bundle](gate-upgrades-on-your-own-bundle.md).
