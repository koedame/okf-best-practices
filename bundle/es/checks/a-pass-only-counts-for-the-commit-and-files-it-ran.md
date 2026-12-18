---
type: Pitfall
title: Con la asociación por nombre de prueba en vez de por archivo, 330 de 719 diseños de pruebas recibirían un resultado superado de un archivo que no nombran
description: En 12 de nuestros proyectos, unos 44 000 resultados de prueba asociados a los diseños por nombre habrían dado a 330 de 719 diseños un resultado superado procedente de otro archivo. De ellos, 317 estaban en un solo proyecto. La última ejecución completa de nuestro proyecto con más actividad tenía unos 100 commits de antigüedad. Las reglas de commit y archivo que se describen a continuación proceden de la experiencia.
tags: [checks, test-results, evidence]
x-okfbp-nav-title: "Un resultado tiene commit y archivos"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/a-pass-only-counts-for-the-commit-and-files-it-ran.md
x-okfbp-source-sha256: "3a33546cb0c9855d96821120a073b3d52d45a9939a0961a096ba96a2d3401d69"
---

# Con la asociación por nombre de prueba en vez de por archivo, 330 de 719 diseños de pruebas recibirían un resultado superado de un archivo que no nombran

Un resultado de prueba dice «esto pasó, entonces y allí». Si los datos de trazabilidad lo siguen contando después de que cambiara el código que tiene debajo, o lo cuentan para un diseño al que nunca estuvo ligado, una línea en verde deja de ser evidencia. Conviene registrar el commit y los archivos a los que pertenece un resultado, y contar el resultado solo mientras ambos sigan siendo válidos.

Contamos con qué frecuencia una asociación laxa atribuiría a un diseño el resultado superado de otro. Las reglas en sí proceden de lo que nos ocurrió, y no contamos cuántos resultados superados erróneos han detenido.

## Qué ocurrió

Nuestra herramienta de trazabilidad lee los resultados de prueba de una ejecución de CI y asocia cada uno a un diseño de pruebas: una página que dice qué requisito comprueba un grupo de pruebas. En los dos primeros días de su importación de evidencia, encontramos tres errores en esa asociación:

1. Un resultado se ligó a una prueba con el mismo nombre en otro archivo.
2. Un resultado se ligó por una coincidencia parcial del nombre de la prueba.
3. Un resultado se ligó a un archivo con el mismo nombre en otro directorio.

Cada uno hizo que un diseño pareciera verificado por una prueba que no le pertenecía. Habíamos construido informes y recomendaciones de salud sobre la importación, y esos informes reutilizan sus cifras. Una cifra errónea en la base parece verosímil en la cima.

Después del tercer error dejamos de fiarnos de lo que dijera el script de importación e hicimos que la propia herramienta comprobara a qué diseño pertenece un resultado.

## Qué hicimos

La herramienta aplica estas reglas. Cada una ocupa unas pocas líneas de código una vez que los resultados llevan el commit en el que se ejecutaron.

```yaml
# results/unit.yaml (an example)
ran-at: 4f3a9c1            # the commit the tests ran at
tests:
  - { name: "when the cart is empty, checkout is refused", file: tests/cart.test.js, status: pass }
```

- **Un resultado superado tiene un commit.** Cada archivo de resultados registra el commit en el que se ejecutó. Si un commit posterior cambió un archivo al que apunta el diseño, el resultado superado no cuenta. La herramienta emite un único hallazgo de «resultados antiguos» para el diseño, sean cuantas sean las pruebas afectadas, y un fallo sigue siendo un fallo hasta que las pruebas se vuelven a ejecutar.
- **Un resultado pertenece a los archivos a los que apuntaba el diseño cuando se ejecutó.** Un resultado para un archivo al que el diseño no apuntaba en ese momento no se cuenta, y la herramienta informa de un error. Si el diseño pasó a apuntar a otros archivos después de la ejecución, no es un error sino un resultado antiguo, y se informa como tal.
- **Cuando los resultados discrepan, cuenta el peor.** Si la misma prueba (mismo nombre, mismo archivo) tiene un resultado superado y un fallo en el mismo commit, por ejemplo de dos trabajos distintos, la herramienta cuenta el fallo y emite una advertencia. Un resultado superado de otro trabajo no borra un fallo.
- **Una ejecución parcial no sobrescribe lo que no ejecutó.** Las pruebas que la ejecución omitió conservan sus resultados anteriores; no pasan a «no ejecutadas».
- **Cambiar un diseño reinicia sus registros.** Después de que el diseño cambie, una ejecución manual registrada se marca como pendiente de volver a probar.

El mismo esbozo, como comprobación:

```text
counted = []
old = []
for result in results_of(design):
    if result.file not in design.points_to_at(result.ran_at):
        error("result for a file the design did not point to")
    elif changed_since(result.ran_at, design.points_to_now()):
        old.append(result)
    else:
        counted.append(result)
if old:
    warn(f"{design.id}: old results do not count until the tests run again")
counted_status[test] = worst(r.status for r in counted if r.test == test)
```

El repositorio que contiene el código también necesita una regla sobre cuándo se hacen las ejecuciones completas. Uno de nuestros proyectos ejecuta durante el día solo las pruebas a las que llega un cambio, y el conjunto de pruebas completo una vez por noche. En el registro de decisión, probar la selección sobre los nueve últimos commits de la rama principal eligió entre 0 y 42 pruebas. Es un valor de ese registro, que no volvimos a medir. Un diseño al que llegó un cambio durante el día muestra «resultados antiguos» hasta que la ejecución nocturna los sustituye. Lo tratamos como algo normal, porque dice exactamente lo que es cierto: el resultado superado es más antiguo que el código.

## Qué cuesta y cuándo no conviene hacerlo

- **Más hallazgos durante el día.** Si se ejecuta un conjunto parcial entre ejecuciones completas, los diseños mostrarán «resultados antiguos» durante horas. No conviene silenciar el hallazgo para acortar la lista. Basta con ejecutar el conjunto completo con la frecuencia que convenga y dejar que esa ejecución los elimine.
- **Los punteros deciden qué cuenta.** La herramienta solo conoce los archivos a los que apunta un diseño. Un cambio en un archivo que el diseño no nombra no invalida sus resultados superados. Un diseño que apunta a demasiado poco sigue contando resultados superados antiguos.
- **Necesita el commit.** Un resultado sin el commit en el que se ejecutó no se puede comprobar de esta forma.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Tomamos 12 de nuestros proyectos que guardan resultados de pruebas, con unos 44 000 resultados y 719 diseños de pruebas, y asociamos los resultados a los diseños de dos maneras. La primera seguía la regla: un resultado cuenta solo para un archivo al que apunta el diseño. La segunda añadía las tres asociaciones laxas del incidente: el mismo nombre de prueba en otro archivo, parte de un nombre de prueba y el mismo nombre de archivo en otro directorio.

Las asociaciones laxas atribuyeron a 343 de los 719 diseños un resultado de un archivo que el diseño no nombra, en 7 de los 12 proyectos. Para 330 diseños, esos resultados ajenos eran, por sí solos, resultados superados: aunque sus propias pruebas no se hubieran ejecutado nunca, esos diseños habrían parecido verificados. La mayor parte se debió al mismo nombre en otro archivo (269 diseños), seguido del mismo nombre de archivo en otro directorio (151) y de parte de un nombre (37). Un diseño puede contar en más de una asociación.

El efecto se concentra casi todo en un proyecto: allí están 317 de los 330 diseños, de los 400 que tiene. En los otros 11 proyectos fueron 13 de 319, alrededor del 4 %. Ningún estado pasó de superado a fallido, porque casi todos los diseños ya pasaban con sus propias pruebas (700 de 719). El recuento corresponde a un momento dado, no a un periodo.

También contamos una vez los resultados superados antiguos. En once de estos proyectos, los resultados se habían tomado en el último commit, así que ninguno era antiguo. En nuestro proyecto con más actividad, la última ejecución completa estaba unos 100 commits por detrás. Esos commits habían cambiado unos 1500 archivos y alcanzaban a todos los diseños que habían pasado, unos 120. Una regla que conservara para siempre un resultado superado los habría mostrado todos como verificados.

El resto es experiencia. Los tres errores se encontraron cuando la importación era nueva, y cada uno se advirtió en la salida, no lo contó un script. Las reglas llegaron después, y la que cuenta el peor resultado llegó aproximadamente una semana después de las demás. Leímos el código para confirmar que los resultados se cuentan una vez por prueba, por el peor resultado encontrado. No hemos contado cuántos hallazgos de «resultados antiguos» emiten las reglas en una semana, ni cuántos resultados superados erróneos han detenido. Para saberlo, habría que conservar los hallazgos durante algunas semanas y revisar a mano cada resultado superado que se descartó. Las cifras 3 y de 0 a 42 proceden de los propios registros del proyecto y no se volvieron a medir.
