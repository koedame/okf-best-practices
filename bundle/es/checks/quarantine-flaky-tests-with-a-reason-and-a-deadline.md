---
type: Practice
title: En unas 5000 de nuestras ejecuciones de CI, como mucho 4 fallos de prueba pasaron al repetirse en el mismo commit, y ninguna prueba se puso en cuarentena
description: "La mayoría de las ejecuciones que fallaron y luego pasaron en el mismo commit, en 7 repositorios, fallaron fuera de las pruebas, por ejemplo trabajos que nunca obtuvieron una máquina. De unos 120 marcadores de omisión en nuestras pruebas, ninguno ponía en cuarentena una prueba inestable ni tenía fecha de fin. Las reglas de cuarentena que se describen a continuación se basan en un razonamiento."
tags: [checks, flaky-tests, evidence]
x-okfbp-nav-title: "Cuarentena de pruebas inestables"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/quarantine-flaky-tests-with-a-reason-and-a-deadline.md
x-okfbp-source-sha256: "a2f643ec94a9c441cd243e45d1deff413d34277e351ccf7f0591092cb8ef8d02"
---

# En unas 5000 de nuestras ejecuciones de CI, como mucho 4 fallos de prueba pasaron al repetirse en el mismo commit, y ninguna prueba se puso en cuarentena

Cuando una prueba da resultados distintos sobre el mismo código, las ejecuciones en que pasa hacen que el requisito parezca verificado. Eso no es evidencia. Conviene marcar la prueba como inestable, decir por qué no se puede corregir todavía y para cuándo, y seguir contando sus fallos. Una cuarentena sin fecha de fin es una forma de olvidar una prueba.

Lo decidimos así y lo incorporamos a nuestra herramienta de trazabilidad. No hemos medido lo bien que funciona: ninguno de nuestros bundles usa todavía una cuarentena. Cuando lo contamos, las pruebas inestables eran raras en nuestras propias ejecuciones de CI, así que las reglas que siguen han tenido poco que detectar.

## Qué hicimos

Nuestra herramienta de trazabilidad encuentra una prueba inestable sin ninguna configuración, de tres formas:

| Cómo se encuentra | Se aplica cuando |
|---|---|
| Un reintento | Una prueba cambió de resultado entre intentos dentro de una misma ejecución, por ejemplo una prueba reintentada en un informe JUnit XML. |
| El mismo commit | Dos archivos de resultados de un mismo commit discrepan: uno dice que pasó y el otro que falló. |
| El historial | En los 10 últimos resultados, la prueba alternó entre pasar y fallar 3 o más veces. |

Una prueba que falla en un commit y pasa en el siguiente, porque alguien la corrigió, no es inestable. La regla del historial necesita que se conserven los resultados antiguos, lo que en CI significa guardar en caché el directorio de resultados de una ejecución a la siguiente.

Si la prueba no se puede corregir ahora, el diseño de pruebas lleva una cuarentena:

```yaml
---
type: Test Design
title: Checkout timing tests
x-acme-relations:
  - type: verifies
    target: REQ-0031
x-acme-quarantine:
  reason: "the CI clock jitters, so the timeout check is unstable; being fixed in the runner"
  until: "<a date a few weeks away>"
---
```

Lo que hace la cuarentena, y lo que no hace:

- **Los fallos siguen contando.** La forma de contar la evidencia no cambia. Una prueba en cuarentena que falla sigue haciendo fallar su diseño.
- **Las recomendaciones callan hasta la fecha de fin.** Las recomendaciones de salud de la herramienta sobre la prueba inestable no se emiten antes de `until`.
- **El día siguiente a `until` se emite una advertencia.** La herramienta advierte de que la cuarentena ha terminado e imprime el motivo, para que quien la vea sepa qué se prometió.
- **Un requisito cuyos únicos diseños superados son inestables recibe su propia marca.** En la vista de trazabilidad se muestra de forma distinta a uno verificado con firmeza.
- **Una declaración mal formada es un error.** Se informa de un motivo vacío, de una fecha de fin que no es una fecha o de una cuarentena en una página que no es un diseño de pruebas.

La comprobación del vencimiento es una comparación de dos fechas:

```text
for design in test_designs:
    q = design.quarantine
    if q and q.until < today():
        warn(f"quarantine of {design.id} ended on {q.until} ({q.reason}); fix the test or renew with a new reason")
```

## Qué cuesta y cuándo no conviene hacerlo

- **Un motivo y una fecha son un pequeño peaje en cada cuarentena.** Precisamente de eso se trata: una prueba inestable sin responsable sigue siendo inestable.
- **Los umbrales son valores predeterminados, no resultados.** Elegimos 10 resultados y 3 alternancias sin probarlos sobre historiales reales. Una prueba que alterna dos veces en diez ejecuciones no se encuentra, y un bundle pequeño con pocas ejecuciones puede no llegar nunca a llenar la ventana. Conviene ajustar las cifras con el historial propio.
- **La cuarentena no hace fiable la prueba.** Registra una deuda. Si una cuarentena se renueva cada vez que vence, la comprobación funciona y la prueba sigue rota.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Leímos en GitHub Actions el historial de ejecuciones de 7 de nuestros repositorios: todas las ejecuciones de seis de ellos en ese momento, y las 5000 últimas del que tiene más actividad. Eso dio unas 5000 ejecuciones terminadas que pasaron o fallaron, 136 de ellas fallidas. Buscamos de dos formas una prueba que fallara y después pasara sobre el mismo código.

| Dónde buscamos | Casos | Fallaron en un paso de pruebas |
|---|---|---|
| Una ejecución reintentada, que falló la primera vez y pasó en el reintento | 42 | como mucho 2 |
| Una ejecución fallida con una ejecución superada del mismo flujo de trabajo en el mismo commit | 25 ejecuciones fallidas | como mucho 2 (más 1 ejecución de fuzzing, aleatoria por diseño) |

Los demás casos fallaron fuera de las pruebas. De los 42 reintentos, 26 eran trabajos que nunca obtuvieron una máquina en la que ejecutarse. El resto fueron sobre todo comprobaciones de publicación, un flujo de trabajo que falló antes de que empezara ningún trabajo, credenciales, un checkout o la instalación de un navegador. Dos de los casos contados como pasos de pruebas figuran ahí porque falló un trabajo de pruebas, aunque no quedó registrado qué paso falló.

También contamos los marcadores de omisión en el código de pruebas de nuestros repositorios: unos 120, tras descartar los que son datos de prueba. La mayoría da un motivo, como una herramienta que falta, una versión anterior de una biblioteca o una prueba pensada para ejecutarse a mano. Ninguno menciona una prueba inestable, y ninguno tiene fecha de fin. Así que, en este recuento, las pruebas inestables eran raras y ninguna estaba en cuarentena, ni con plazo ni sin él.

El resto se basa en un razonamiento. Un resultado superado en una ejecución, seguido de un fallo en la siguiente ejecución del mismo código, no dice nada sobre el código. Escribimos las reglas a partir de eso, y el requisito que hay detrás dice lo mismo con palabras. No hemos contado cuántas pruebas inestables encontrarían las tres reglas, cuántas se corrigieron porque venció un plazo, ni si los umbrales son adecuados. Para eso haría falta un proyecto con pruebas inestables, puestas en cuarentena con plazos, y seguirlo hasta que venzan los plazos.

También ejecutamos las pruebas propias de la herramienta para esta función sobre una copia limpia: 56 pasaron y 4 se omitieron. Cada regla de esta página tiene una prueba que pasa: las tres formas de encontrar una prueba inestable, que los fallos se sigan contando y el plazo. Las 4 pruebas omitidas cubren la marca en la vista de trazabilidad, porque no había ningún navegador instalado, así que esa marca queda sin comprobar. Estas pruebas las escribieron las mismas personas que escribieron la herramienta. En los archivos de resultados que se conservaron de las comprobaciones de publicación de la propia herramienta, 10 ejecuciones sobre 7 commits, no falló ninguna prueba, así que ninguna quedó dividida entre superada y fallida.
