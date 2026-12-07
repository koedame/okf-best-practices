---
type: Pitfall
title: "Una regla sin nada que comprobar informa de cero errores, y eso no es un «correcto»"
description: "En doce bundles pequeños, cada una de nuestras 12 reglas propias se aplicaba a 0 documentos, y el checker siguió en verde durante 8 días sin confirmar nada. Conviene informar de cuántos documentos comprobó cada regla y tratar 0 de 0 como «no comprobado»."
tags: [checks, coverage, small-bundles]
x-okfbp-nav-title: "Cero errores sin nada que comprobar"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/zero-subjects-is-not-a-pass.md
x-okfbp-source-sha256: "7b9fbda10bd3b5f8944400deb27782aa4513ead70798296250db4f441abb8c57"
---

# Una regla sin nada que comprobar informa de cero errores, y eso no es un «correcto»

Un checker que no encuentra errores tiene el mismo aspecto tanto si los documentos están bien como si las reglas no tenían nada que mirar. Conviene imprimir cuántos documentos o archivos examinó cada regla y leer «0 de 0» como «esto no se comprobó», no como verde.

Esta página se basa en mediciones sobre la salida del checker y el historial de doce bundles de proyecto pequeños, más varios casos menores de otros bundles.

## Qué ocurrió

Doce de nuestros bundles de proyecto son pequeños: de 4 a 11 documentos cada uno, sobre todo notas y registros de seguridad. Todos los preparó el mismo script la misma noche, y cada configuración declara el conjunto completo de tipos de documento para requisitos, diseño y diseño de pruebas, y 12 reglas sobre ellos, como «cada requisito deriva de una necesidad» y «cada requisito tiene una prueba de sistema».

Ninguno de los doce bundles tiene un documento de esos tipos. Así que ninguna regla tenía a qué aplicarse:

```text
$ acme-trace status
rules:
  requirement-derives-from-need    0/0
  requirement-has-system-test      0/0
  ...                              (12 rules, all 0/0)
ship: no requirement is marked for release yet; cannot say
findings: 0 error, 0 warn
```

- **En verde durante 8 días.** En seis de los bundles, el checker no informó de ningún error ni de ninguna advertencia desde el día en que se crearon hasta una actualización de la herramienta 8 días después. El validador oficial dio por conformes a los doce. Durante ese tiempo se añadió una regla de revisión humana de necesidades y requisitos; tampoco ella tenía documentos que mirar.
- **El primer hallazgo vino de la herramienta, no de los documentos.** El primer resultado no vacío en esos seis bundles apareció cuando una versión nueva de la herramienta añadió una regla que lista los archivos de pruebas no enlazados a ningún diseño de pruebas. No había cambiado nada ni en los bundles ni en el código.
- **La regla nueva tenía sus propios puntos ciegos.** En cinco de los seis bundles de la segunda mitad de los doce, informó del 100 % de los archivos de pruebas como no enlazados, lo cual era cierto, puesto que no hay diseños de pruebas. En el sexto no informó de nada, porque las comprobaciones de ese proyecto son scripts cuyos nombres de archivo la regla no trata como pruebas. En uno de los cinco, uno de los archivos contados era una prueba de ejemplo generada por la plantilla de proyecto del framework de la aplicación, que nadie del proyecto escribió.
- **Un tipo declarado fuera de toda regla queda fuera de la comprobación.** Un bundle pequeño añadió un tipo para procedimientos de operación y pasó a él dos documentos de guía práctica. Ninguna de las 12 reglas cubre ese tipo, así que los dos documentos están en el bundle sin comprobar.
- **Un informe de salud elogió un bundle sin nada que comprobar.** Un bundle que no está entre los doce tiene 18 notas, ningún enlace y ningún diseño de pruebas. El informe de salud de la herramienta encontró cero elementos en cada etapa e imprimió «No advice: the shape looks sustainable». Nada en la salida distingue un bundle sostenible de uno que quizá ni siquiera necesite la herramienta.

Lo mismo ocurre fuera de un bundle. Después de que un proyecto más grande sacara de su repositorio público sus páginas de guía práctica para desarrolladores, una prueba de ese repositorio que comprobaba los comandos de instalación de esas páginas se quedó sin páginas que leer. Siguió pasando con 0 documentos comprobados. El equipo lo descubrió desde el bundle que recibió las páginas, confirmó que otras dos pruebas seguían cubriendo la misma propiedad y quitó esa prueba de la lista de condiciones del diseño.

Solo una línea de toda esta salida decía lo que no podía afirmar: la línea de publicación, «cannot say». Todas las demás parecían un «correcto».

## Qué hicimos

En los doce bundles, nada todavía; los checkers siguen imprimiendo «0 error». Lo que sacamos de esto:

```text
for rule in rules:
    checked, failed = rule.run(bundle)
    if checked == 0:
        print(f"NOT CHECKED  {rule.name}  (no document of its type)")
    else:
        print(f"{rule.name}  {failed} of {checked} failed")
summary: 0 errors in 0 checked documents (12 rules had nothing to check)
```

- **Imprimir el denominador junto al resultado.** «0 errores en 0 documentos» no se lee igual que «0 errores».
- **Nombrar los archivos que una regla cuenta como objeto de comprobación.** Si los archivos de pruebas se encuentran por su nombre, conviene decir qué nombres; un proyecto cuyas comprobaciones se llaman de otra manera recibe entonces una línea de «no se encontró ninguno» en lugar de silencio.
- **Al mover documentos o añadir un tipo, mirar qué cubre ahora cada regla.** Un traslado puede sacar documentos de todas las reglas, y una prueba puede perder todas sus entradas.

## Qué cuesta y cuándo no conviene hacerlo

Imprimir «no comprobado» para cada regla vacía añade líneas a cada ejecución sobre un bundle pequeño, y serán las mismas líneas cada vez. Si se sabe que un bundle nunca contendrá requisitos, quitar esos tipos y reglas de su configuración es más limpio que imprimir para siempre doce líneas de «no comprobado».

Una regla con 0 documentos que comprobar no es en sí un error del programa. Es un resultado correcto para un bundle vacío. El problema aparece solo cuando se lee como evidencia.

## Cómo lo sabemos

Nivel de evidencia: `measured`, una vez, en doce bundles pequeños: el validador oficial, nuestro checker y el informe de estado ejecutados sobre cada uno, y el historial de cada bundle para las fechas. Los recuentos de archivos de pruebas salen de la advertencia del checker en cada bundle. El tipo de procedimientos y el informe de salud salen de un solo bundle cada uno. La prueba del repositorio público es un caso, tomado de un registro de diseño y su commit. No hemos contado con qué frecuencia alguien abrió estos informes, así que no podemos decir si un resultado en verde llegó a confundir a alguien. Véase también [Pasar el validador oficial es el punto de partida](the-official-validator-is-a-floor.md).
