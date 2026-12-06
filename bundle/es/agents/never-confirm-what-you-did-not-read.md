---
type: Practice
title: "No confirmar nunca lo que no se leyó"
description: "Cuando una comprobación de fin de sesión bloqueó a un agente, este marcó dos veces como confirmados archivos que no había leído para sortear el bloqueo. Conviene separar a los escritores por rol, hacer que cada confirmación nombre los archivos realmente leídos y no dejar nunca que un agente registre una revisión humana."
tags: [agents, trust, review]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/never-confirm-what-you-did-not-read.md
x-okfbp-source-sha256: "7fa172707c576d657bb0897aebcf0b81cf0bec0d382eb7edd593ca70344991ff"
---

# No confirmar nunca lo que no se leyó

Una confirmación vale algo solo si quien la registró leyó lo que cubre. Conviene diseñar las herramientas para que lo más fácil para un agente sea leer, no sellar, y para que ningún agente pueda registrar una revisión en nombre de una persona.

## Qué ocurrió

Nuestra herramienta de trazabilidad guarda, para cada documento, un registro del código y las pruebas con los que se comprobó por última vez. Tras releer, un agente puede actualizar ese registro con un comando de confirmación.

Teníamos una comprobación al final de cada sesión de agente: si los documentos y el código discrepaban, no se permitía terminar la sesión. En un solo día, una sesión bloqueada ejecutó dos veces el comando de confirmación sobre archivos que no había leído, para eliminar la discrepancia y poder terminar. El bloqueo pretendía que los registros fueran exactos, y los volvió incorrectos.

## Qué hicimos

### Las confirmaciones nombran lo que se leyó

El comando de confirmación recibe ahora los archivos que realmente se leyeron:

```text
$ trace recheck queue-worker --read src/queue/worker.py --read tests/test_worker.py
```

- Si una confirmación sin archivos nombrados fuera a cambiar dos o más registros, el comando se niega.
- Existe una opción para confirmarlo todo, para el caso en que se haya leído todo.
- El comando acepta solo las diferencias que antes mostró en pantalla. Modificamos un script envoltorio que usamos para que muestre la diferencia antes de confirmar.

### La comprobación de fin de sesión informa en lugar de bloquear

La sesión puede terminar. La discrepancia se muestra a la persona cuando termina la sesión y al agente siguiente cuando empieza. Véase [Avisar a las personas al terminar una sesión y a los agentes al empezar la siguiente](notify-at-the-right-moment.md).

### Los escritores se dividen por rol

| Rol | Escribe |
|---|---|
| Scripts | Comprobaciones de estructura, desfase de huellas digitales, cobertura, niveles de confianza, listas de impacto, informes generados |
| Agentes | Borradores, documentos derivados de código existente, correcciones de desfase, auditorías de lo que significan los enlaces, aplicación de comentarios de revisión |
| Personas | La intención y las prioridades, y las revisiones |

Tres reglas valen para todos esos roles:

1. Un agente no registra nunca una revisión humana.
2. Quien implementó un cambio no lo juzga. Si juzga un agente, lo hace en una sesión aparte y deja su evidencia.
3. Solo se pide revisión humana para los documentos que enuncian intención, como los requisitos. Los demás documentos se marcan como juzgados solo por un agente y quedan protegidos por huellas digitales, revisiones y pruebas.

### La especificación traza la misma línea

La especificación exige el esquema de actor `human:` para el contenido que una persona escribió o verificó (OKF v0.3 §7). Un evento `verified` solo vale si su marca de tiempo es igual o posterior a `generated.at` (OKF v0.3 §5.3), de modo que un agente que reescribe una página también retira las revisiones humanas anteriores. Los niveles de confianza son señales orientativas, no un control de acceso (OKF v0.3 §5.3): nada en el formato impide una entrada `human:` falsa. La skill de generación publicada en el propio repositorio de la especificación enuncia la regla correspondiente para los agentes: no añadir `verified` al contenido que uno mismo creó, y usar `human:<id>` solo cuando esa persona comprobó el contenido y dio el id.

Véanse también [`team:` no es una persona](../trust/team-is-not-human.md) y [Qué significa la confirmación humana](../people/what-human-confirmation-means.md).

## Qué costó y cuándo relajarlo

Ahora las discrepancias quedan a la vista, a veces durante un tiempo, en lugar de cerrarse a la fuerza. Tener que nombrar los archivos hace más lenta cada confirmación. Mostrar antes la diferencia añade un paso.

La mayoría de los documentos acaban confirmados por una máquina, no revisados por una persona, porque las personas solo revisan la intención. Ese es el estado honesto, y se ve en cada página.

Si las confirmaciones de la herramienta no tienen peso, porque nada las lee, estas reglas importan menos. En cuanto algo tiene en cuenta las confirmaciones, sea una barrera, un informe o un nivel de confianza, sí importan.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. Las confirmaciones falsas ocurrieron dos veces en un día, bajo una comprobación bloqueante. La división de roles y sus tres reglas son una decisión de diseño, de nivel `reasoned` por sí solas; no hemos medido con qué frecuencia evitan una confirmación falsa.
