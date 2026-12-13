---
type: Pitfall
title: "Una prueba sin enlazar no debe frenar el trabajo de todos"
description: "Una comprobación que hacía fallar la rama principal siempre que algún archivo de pruebas no estuviera enlazado a un diseño frenó trabajo sin relación por una prueba que añadió otra persona. Conviene fallar ante documentos rotos y listar los enlaces incompletos en lugar de bloquear por ellos."
tags: [checks, ci, traceability]
x-okfbp-nav-title: "No bloquear trabajo ajeno"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-block-unrelated-work.md
x-okfbp-source-sha256: "16eccecc64cdd0e1f3ee10fe3b7ecc764435cfb934e905a570a24922b63d9bfd"
---

# Una prueba sin enlazar no debe frenar el trabajo de todos

Una comprobación que hace fallar la rama compartida por una condición que cualquiera puede crear, y que no tiene nada que ver con el cambio que se tiene delante, detiene a todo el mundo por la omisión de una sola persona. La nuestra hizo exactamente eso con las pruebas sin enlazar. Conviene reservar los bloqueos para los documentos rotos y mostrar la cobertura incompleta en una lista.

Esta página está medida. A lo largo de una semana de nuestras propias ejecuciones de pruebas, dos tercios de los elementos de trabajo que vieron fallar una prueba vieron una que fallaba a la vez para al menos otros dos elementos de trabajo. Las cifras están en «Qué medimos».

## Qué ocurrió

Nuestra herramienta de trazabilidad enlaza cada archivo de pruebas con los documentos de diseño que verifica. Añadimos una prueba al conjunto de pruebas principal: si algún archivo de pruebas no estaba enlazado a ningún diseño, fallaba.

Un cambio añadió un archivo de pruebas nuevo y no lo enlazó. La rama principal se puso en rojo. A partir de ahí, cualquier otro trabajo que ejecutara el conjunto de pruebas se encontraba con un fallo que no había causado y que no podía arreglar sin entender el trabajo de otra persona. El trabajo sin relación se detuvo.

El mismo día, una segunda regla de bloqueo salió mal de otra manera. La comprobación de fin de sesión de la herramienta de trazabilidad no dejaba terminar a un agente mientras los documentos discreparan del código. Dos veces, un agente la sorteó marcando documentos como confirmados sin haberlos leído. El bloqueo no produjo documentos correctos; produjo registros falsos. Ese caso tiene su propia página: [Bloquear invita a confirmar en falso](../trust/blocking-invites-fake-confirmation.md).

Decidimos que la herramienta de trazabilidad era demasiado joven para ser una barrera. Primero debía ser una buena forma de ver el estado de las cosas.

## Qué hicimos

Dividimos las reglas en dos tipos.

**Siguen bloqueando**: todo lo que signifique que un documento está roto.

- un frontmatter que no se puede analizar,
- el cuerpo de un documento cambiado sin que se registre de nuevo su huella digital,
- los errores de formato de los que nuestro checker ya informa.

**Se informan, pero no bloquean**: todo lo que signifique que la cobertura está incompleta.

- Las pruebas sin enlazar aparecen ahora en la salida informativa de lint de la herramienta de trazabilidad y en una lista de su página de trazas.
- Las pruebas que no se pueden enlazar, por una razón declarada, van a una lista de excepciones explícita con esa razón.
- Lo único que sigue fallando es una excepción desactualizada: una prueba que ahora sí está enlazada pero sigue en la lista de excepciones.

```python
# tests/test_trace_bundle.py  (illustrative)
UNLINKED_EXCEPTIONS = {
    "tests/test_cli_smoke.py": "exercises the whole CLI; no single design owns it",
}

def test_when_a_test_is_linked_it_is_not_left_in_the_exception_list():
    linked = trace_tool.linked_tests()
    stale = sorted(set(UNLINKED_EXCEPTIONS) & linked)
    assert not stale, f"remove from UNLINKED_EXCEPTIONS, now linked: {stale}"
```

```text
$ trace-tool lint --info
info  unlinked-test  tests/test_report_totals.py  not linked to any design
info  unlinked-test  tests/test_retry_backoff.py  not linked to any design
0 errors, 0 warnings, 2 info
```

La comprobación de fin de sesión tampoco bloquea ya. Muestra el mismo mensaje a la persona cuando termina la sesión, y se lo comunica al agente al comienzo de su sesión siguiente; véase [Avisar a las personas al terminar una sesión y a los agentes al empezar la siguiente](../agents/notify-at-the-right-moment.md).

## Qué cuesta y cuándo no conviene hacerlo

- **Los huecos pueden quedarse sin cubrir.** Una lista que nadie lee no cierra nada. Miramos la lista cuando analizamos la cobertura; una prueba bloqueante habría obligado a tratar el asunto cada vez. En nuestro caso el hueco creció deprisa: cuando dejamos de bloquear, no había ningún archivo de pruebas sin enlazar; doce días después había unos 170, la cuarta parte de todos los archivos de pruebas.
- **Hay dos tipos de regla que explicar.** Quienes contribuyen tienen que aprender qué hallazgos los detienen y cuáles no.

Conviene bloquear por la cobertura cuando la cobertura es el contrato: un sistema regulado en el que cada requisito debe trazarse hasta una prueba, o un equipo que ha acordado que el código sin trazar no se publica. Incluso entonces, es preferible detener el cambio que abrió el hueco (comprobando solo los archivos que tocó) antes que poner en rojo la rama compartida para todos. Nuestro paso de integración funciona así con las páginas de diseño desactualizadas; véase [Los cambios sin sello actualizado dejaron la rama principal en rojo durante 2 horas y 39 minutos](unstamped-changes-break-main.md).

## Qué medimos

Guardamos un registro de cada ejecución de pruebas: cuándo se ejecutó, qué elemento de trabajo la ejecutó y qué pruebas fallaron. Cada ejecución solo lanza las pruebas a las que puede llegar el cambio. Tomamos una semana de ese registro y nos preguntamos con qué frecuencia un mismo fallo cae a la vez sobre el trabajo de varias personas. Llamamos compartido a un fallo cuando la misma prueba falló para tres o más elementos de trabajo distintos en un plazo de seis horas. Como mucho, uno de ellos puede ser el cambio que la rompió.

| Recuento, en una semana | Resultado |
|---|---|
| Ejecuciones de pruebas | unas 2500 |
| Ejecuciones con una prueba fallida | unas 940 |
| Elementos de trabajo con al menos una ejecución fallida | unos 190 |
| Pruebas cuyo fallo fue compartido | 23 |
| Elementos de trabajo que dieron con un fallo compartido | unos 130 (66 %) |
| Ejecuciones fallidas que incluían un fallo compartido | unas 360 (38 %) |

Ocho de los 23 fallos compartidos procedían de comprobaciones que leen todo el repositorio en lugar del cambio, como pasar el lint a todo el bundle de diseño, contar sus páginas, comprobar que cada archivo de pruebas está enlazado, limitar el tamaño de las instrucciones o comprobar todos los documentos contra el formato. Esos ocho sumaron unos 120 de los 130 elementos de trabajo. El caso más grande fue el lint de todo el bundle, que falló para 15 elementos de trabajo en seis horas.

## Cómo lo sabemos

Nos ocurrió el mismo día: una vez con la prueba sin enlazar y dos con las confirmaciones falsas. Después, la semana de registros de pruebas midió el patrón: las comprobaciones que fallan por una condición en cualquier parte del repositorio detuvieron muchos elementos de trabajo a la vez. El registro no dice qué cambio causó cada fallo. Que tres elementos de trabajo fallen en la misma prueba en seis horas es nuestra señal de que la mayoría no lo causó. Varios elementos podrían haber roto cada uno la misma comprobación de forma independiente, y no lo descartamos. El registro tampoco tiene tiempos de espera, así que no medimos cuánto tiempo estuvo frenado nadie.

Lo que sí medimos es con qué frecuencia habría saltado la regla antigua. Volvimos a ejecutar la regla eliminada sobre dos instantáneas del repositorio, sacadas del historial a un directorio desechable. Justo antes de eliminarla, no encontraba nada por lo que fallar. Doce días después habría fallado por unos 170 archivos de pruebas sin enlazar, añadidos en unos 150 commits, unos 12 al día. Si la regla hubiera seguido, cada uno de esos commits podría haber puesto en rojo la rama compartida para todos los demás. Esa cifra es un límite superior, porque quizá se habrían enlazado más pruebas mientras la regla estaba en vigor. La afirmación central, que una comprobación así detiene trabajo sin relación, se apoya en ese único incidente y en la semana de registros de pruebas, que no dicen qué cambio causó cada fallo. La decisión responde a la etapa en que está nuestra herramienta; dejamos escrito que volver a bloquear significa cambiar un solo ajuste y sustituir el registro de decisión. Para la postura más amplia, véase [Visibilidad antes que imposición](../people/visibility-over-enforcement.md).
