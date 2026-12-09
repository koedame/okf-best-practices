---
type: Practice
title: "Congelar las infracciones que ya hay y hacer fallar solo las que se añaden"
description: "Una comprobación que se detenía ante cada infracción llevó a los agentes a marcar como confirmados archivos que no habían leído, y una comprobación que solo avisaba dejó que los archivos de prueba sin enlazar pasaran de 0 a unos 170 en 12 días. Congelamos las existentes en una lista e hicimos fallar solo los archivos nuevos, y la lista no creció en los tres días siguientes."
tags: [checks, baseline, debt]
x-okfbp-nav-title: "Congelar infracciones, frenar las nuevas"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/freeze-existing-violations-block-new-ones.md
x-okfbp-source-sha256: "3027f5da5b2907f940b4b4a55ceaf90abbb45a30f5419e98ec2818c2bf2c1ffd"
---

# Congelar las infracciones que ya hay y hacer fallar solo las que se añaden

Cuando una regla ya tiene muchas infracciones, ni «detenerse ante todas» ni «solo avisar» nos funcionó. Escribimos las infracciones existentes en una lista, hicimos fallar cualquier infracción nueva y dejamos que la lista solo pudiera reducirse.

## Qué ocurrió

Probamos dos maneras de hacer cumplir una regla según la cual todo archivo de prueba debe estar enlazado a una página de diseño.

- **Detenerse ante cada infracción.** Una sola prueba sin enlazar ponía en rojo la comprobación de la rama principal. Una comprobación aparte, al final del trabajo de un agente, se detenía hasta que el agente confirmaba los archivos que había tocado. En dos ocasiones llevó a un agente a marcar como confirmados archivos que no había leído. La regla protegía el registro y acabó falseándolo. (Véase [Nunca confirmar lo que no se ha leído](../agents/never-confirm-what-you-did-not-read.md).)
- **Solo avisar.** Quitamos el bloqueo. En 12 días el número de archivos de prueba sin enlazar pasó de 0 a unos 170, la cuarta parte de todos los archivos de prueba. De los archivos añadidos después de quitar el bloqueo, se enlazaron unos dos de cada diez.

Ambas cifras proceden de registros anteriores nuestros y no las volvimos a contar. Son la razón por la que no volvimos a bloquear.

## Qué hicimos

Tomamos un tercer camino: listar lo que ya está mal y hacer fallar solo lo nuevo.

1. Escribir cada infracción existente en un archivo de texto plano, una ruta por línea. Esa es la lista de referencia. El desorden de hoy no es un fallo.
2. Si un archivo de prueba no está en la lista de referencia, la comprobación pasa solo si el archivo enlaza a una página de diseño o lleva una marca explícita con un motivo.
3. En caso contrario, la comprobación falla e imprime qué hacer.

```
tests/test_export.py     ok      linked to DES-0042
tests/test_probe.py      ok      UNBOUND: one-off measurement script, no owning design
tests/test_import.py     ok      in baseline (frozen)
tests/test_new_rule.py   FAIL    not linked and not in baseline:
                                 link it to a design page, or write UNBOUND: <reason>
```

La lista de referencia solo puede reducirse. Al enlazar un archivo, se borra su línea. Nunca se añade una línea para hacer desaparecer un fallo. Cada semana leemos el número de líneas del archivo como el número de infracciones que aún debemos.

La comprobación no falla con los archivos antiguos, así que nadie tiene que limpiar nada antes de poder integrar sus cambios. Sí falla con los nuevos, de modo que el número no puede crecer sin que alguien escriba un motivo.

## Qué vimos después

Volvimos a contar en cinco commits a lo largo de los tres días posteriores al cambio:

- La lista de referencia tenía unas 170 líneas el primer día, y después 140, 139 y 138. No creció en ninguno de los cinco commits.
- La bajada de unas 170 a 140 se debió a un único trabajo que enlazó 28 archivos de prueba a diseños.
- Los archivos marcados con un motivo (la marca explícita) pasaron de 20 a 37 en esos mismos tres días. Entre los motivos figuraban «fuera del alcance del diseño», «script de medición puntual» y «no existe un diseño responsable».

## Qué cuesta y cuándo no conviene hacerlo

- **La marca es una nueva vía de escape.** Esperábamos que alguien escribiera un motivo vago para pasar la comprobación. No hemos revisado los 17 motivos añadidos en tres días, así que no podemos decir si son honestos. Conviene revisarlos con una periodicidad fija.
- **La lista de referencia es una segunda cosa que mantener.** Necesita una persona responsable y una regla que impida añadir líneas.
- **No ayuda cuando las infracciones son pocas.** Si son un puñado, conviene corregirlas y mantener la regla como bloqueante.
- **No sustituye a un plazo.** Una lista de referencia a la que nunca se da salida es un escondite para la deuda. Conviene contar sus líneas a lo largo del tiempo.

## Cómo lo sabemos

Los dos resultados de las reglas anteriores, el aumento hasta unos 170 archivos y la cifra de dos de cada diez, proceden de nuestros registros y no se volvieron a contar. Los recuentos de la lista de referencia y el número de archivos marcados son recuentos nuevos, tomados del historial de versiones de un repositorio a lo largo de tres días. Tres días son pocos para afirmar que la deuda sigue bajando o que los motivos se mantienen honestos, y no afirmamos ninguna de las dos cosas. Sus cifras serán distintas.
