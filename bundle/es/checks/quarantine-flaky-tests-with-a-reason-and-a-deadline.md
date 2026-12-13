---
type: Practice
title: Poner en cuarentena una prueba inestable con un motivo y una fecha límite, sin ocultar nunca sus fallos
description: Una prueba que pasa y falla sobre el mismo código hace que un requisito parezca verificado en las ejecuciones en que pasa. Nuestra herramienta de trazabilidad encuentra esas pruebas de tres formas y permite que un diseño las ponga en cuarentena, con un motivo escrito y una fecha de fin, sin cambiar cómo cuentan los fallos.
tags: [checks, flaky-tests, evidence]
x-okfbp-nav-title: "Cuarentena de pruebas inestables"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/quarantine-flaky-tests-with-a-reason-and-a-deadline.md
x-okfbp-source-sha256: "193afab85161e6dfd885dd611331c5b7f4622b3434eba9fc3f5dd4c63fb6969a"
---

# Poner en cuarentena una prueba inestable con un motivo y una fecha límite, sin ocultar nunca sus fallos

Cuando una prueba da resultados distintos sobre el mismo código, las ejecuciones en que pasa hacen que el requisito parezca verificado. Eso no es evidencia. Conviene marcar la prueba como inestable, decir por qué no se puede corregir todavía y para cuándo, y seguir contando sus fallos. Una cuarentena sin fecha de fin es una forma de olvidar una prueba.

Lo decidimos así y lo incorporamos a nuestra herramienta de trazabilidad. No hemos medido lo bien que funciona: ninguno de nuestros bundles usa todavía una cuarentena.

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

Nivel de evidencia: `reasoned`. El razonamiento es que un resultado superado en una ejecución, seguido de un fallo en la siguiente ejecución del mismo código, no dice nada sobre el código. Escribimos las reglas a partir de eso, y el requisito que hay detrás dice lo mismo con palabras: quien ve la ejecución fallida la ignora, y quien ve una ejecución superada se la cree. No encontramos ningún caso de que ocurriera en nuestros propios proyectos, y todavía no hay ninguna cuarentena en uso. No hemos contado cuántas pruebas inestables encontrarían las tres reglas en nuestro historial, cuántas se corrigieron porque venció un plazo, ni si los umbrales son adecuados.

Más tarde comprobamos dos cosas, y ninguna sube el nivel. Primero, ejecutamos las pruebas propias de la herramienta para esta función sobre una copia limpia: 56 pasaron y 4 se omitieron. Cada regla de esta página tiene una prueba que pasa: las tres formas de encontrar una prueba inestable, que los fallos se sigan contando y el plazo. Las 4 pruebas omitidas cubren la marca en la vista de trazabilidad, porque no había ningún navegador instalado, así que esa marca queda sin comprobar. Estas pruebas las escribieron las mismas personas que escribieron la herramienta. Segundo, buscamos pruebas inestables en los archivos de resultados que dejaron las comprobaciones de publicación de la propia herramienta: 10 ejecuciones sobre 7 commits, 3 de ellos ejecutados más de una vez, con unas 2400 a 5000 pruebas por ejecución. No falló ninguna prueba, así que ninguna quedó dividida entre superada y fallida en el mismo commit. Solo pudieron contarse las ejecuciones cuyos archivos se conservaron. Lo que afirma el título, que un motivo y un plazo consiguen que se corrija una prueba en cuarentena, sigue sin ningún caso que contar.
