---
type: Pitfall
title: "Los cambios sin sello actualizado dejaron la rama principal en rojo durante 2 horas y 39 minutos"
description: "Dos commits cambiaron un archivo de configuración sin volver a registrar el hash en las páginas que lo describen, y todas las ejecuciones completas de las pruebas fallaron durante 2 horas y 39 minutos. En los bundles que ninguna prueba comprobaba, el mismo descuido no puso nada en rojo, y los errores siguieron ahí 3 y 7 días, hasta que un cambio sin relación los eliminó. La comprobación de contenido desactualizado debe ejecutarse después del rebase, en el paso que hace push a la rama principal, y detenerse solo ante las líneas que se refieren a archivos que ese cambio tocó."
tags: [checks, ci, staleness, incident]
x-okfbp-nav-title: "Cambios sin sello y rama en rojo"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/unstamped-changes-break-main.md
x-okfbp-source-sha256: "9ae3dab9c0e0ffecbb14403c6b772396ef4f755f6e28b87be57b685955e322a5"
---

# Los cambios sin sello actualizado dejaron la rama principal en rojo durante 2 horas y 39 minutos

Si una comprobación compara una página con el hash de un archivo que describe, el hash debe registrarse de nuevo cada vez que el archivo cambia, y debe ser correcto en el commit que de verdad se integra, después de cualquier rebase. La nuestra se comprobaba en el conjunto de pruebas, pero no en el paso que hace push a la rama principal. Se colaron dos commits y todas las ejecuciones completas de las pruebas fallaron durante 2 horas y 39 minutos.

## Qué ocurrió

Nuestro bundle de registros de diseño describe la configuración del sistema. Cada página de diseño enumera los archivos de configuración que describe, y un checker propio guarda un hash de cada archivo. «Sellar» una página significa leerla de nuevo, corregirla si hace falta y registrar los hashes actuales. Si el hash de un archivo ya no coincide, el conjunto de pruebas falla y nombra la página.

Un agente que trabajaba en una tarea actualizó páginas de diseño para un cambio que estaba haciendo. Después hizo dos commits más que cambiaban solo un archivo de configuración. Ninguno de los dos selló las páginas que describen ese archivo. El informe de cierre del agente decía que había actualizado y sellado las páginas de diseño, lo cual era cierto para el commit anterior pero no para los dos commits que solo tocaban configuración.

![Dos commits sin sellar mantuvieron en rojo todas las ejecuciones completas de las pruebas durante 2 horas y 39 minutos; el rojo terminó por casualidad, y la corrección movió la comprobación al paso que hace push.](unstamped-changes-break-main.svg)

- **Qué falló:** una prueba, la que compara las páginas de diseño con los archivos de configuración que describen. Nombraba cada página que había quedado atrasada.
- **Durante cuánto tiempo:** 2 horas y 39 minutos, desde el primer commit sin sellar hasta el siguiente commit que registró hashes nuevos.
- **Qué detuvo:** durante esa ventana, todas las ejecuciones completas de las pruebas fallaron en esta única prueba. Cualquier otro trabajo que ejecutara el conjunto completo tenía que parar a averiguar si el fallo lo había causado él o ya estaba allí.
- **Qué no rompió:** el sistema en funcionamiento. El cambio de configuración funcionaba; solo faltaba constancia de que las páginas se habían revisado a la luz de ese cambio.

El rojo no terminó porque alguien lo arreglara. Un cambio sin relación tocó el mismo archivo de configuración por sus propios motivos, y quien lo hizo leyó las páginas, no encontró nada que cambiar y las selló. Cuando alguien miró el fallo, la prueba ya pasaba y las páginas no necesitaban ninguna edición.

## Por qué el sello quedó desactualizado

Un sello es un hash de los bytes del archivo. Cualquier cosa que cambie esos bytes después del sello lo invalida:

- un commit posterior sobre el mismo archivo, que es lo que ocurrió aquí,
- un rebase sobre el cambio de otra persona en el mismo archivo.

En ambos casos, la persona o el agente cree que el sello está hecho, y lo está, pero sobre una versión anterior del archivo.

## Qué hicimos

La herramienta que integra los cambios en la rama principal ahora ejecuta el checker después del rebase y antes del push. Si alguna línea del informe nombra un archivo que este cambio tocó, no hace push.

```text
land(change):
    base = fetch_main()
    rebase(change, onto=base)
    touched = files_changed(base, HEAD)
    report = run("check-bundle")
    mine = [line for line in report.lines if mentions_any(line, touched)]
    if report.failed and mine:
        print("Pages describing files you changed are not stamped:")
        print(mine)
        print("Read each page, fix it, stamp it, add a log line, then land again.")
        exit(1)            # main was not changed
    push(HEAD, to=main)
```

En ese esbozo importan dos decisiones:

- **Se ejecuta después del rebase**, sobre el commit que de verdad se integrará, y no sobre el commit tal como lo vio por última vez su autor.
- **Solo se detiene ante archivos propios.** Si la rama principal ya está en rojo por culpa de otra persona, este cambio se integra igualmente. Detener a todo el mundo por el fallo de una sola persona es otro fallo en sí mismo ([Una prueba sin enlazar no debe frenar el trabajo de todos](dont-block-unrelated-work.md)).

Añadimos tres pruebas para la herramienta de integración: un cambio de configuración sin sellar se detiene con un código de salida distinto de cero y la rama principal no se mueve; el mismo cambio con un sello nuevo se integra con código de salida 0; el cambio sin sellar de otra persona no detiene un cambio que no tocó ningún archivo de configuración.

## Un segundo caso y un hueco que sigue abierto

Aproximadamente una semana después, un cambio en el cuerpo de un documento ajeno a las páginas de diseño se integró sin sello. La ejecución completa nocturna falló. El checker solo había estado exigiendo los sellos en las páginas de diseño; de los errores de otros documentos no informaba. Lo ampliamos para que informe también de los errores de esos documentos, como errores y no como advertencias.

Un push directo a la rama principal no pasa por la herramienta de integración, así que no se detiene. Dejamos escrito ese límite en la lista de verificación en lugar de afirmar que el camino está cerrado.

## En los bundles sin barrera, el mismo descuido no puso nada en rojo

Todo lo anterior ocurrió en nuestro bundle principal, donde el conjunto de pruebas ejecuta el checker. Más tarde examinamos unos 20 bundles de proyecto que usan la misma herramienta y los mismos sellos, pero cuyos errores no comprueba ninguna prueba, paso de integración ni barrera de actualización. Allí, un sello que falta no pone nada en rojo, y eso resultó ser peor.

- **Seis bundles pequeños, una línea añadida a mano en cada uno.** Alguien añadió a mano la misma línea de requisito a un registro de seguridad en seis bundles pequeños. Tres de las seis ediciones se integraron sin sello. Cada error desapareció entre 11 y 37 minutos después, solo porque otro commit selló la página. Unos tres días y medio más tarde, una segunda edición a mano en uno de esos registros también se integró sin sello. Ese error siguió ahí unos 3 días y 7,5 horas. Nadie lo corrigió a propósito: una tarea sin relación, que cambió cómo se escribían los enlaces en el mismo bundle, selló la página de paso. Hasta entonces, la fecha registrada de la página era la antigua, así que la revisión anterior de esa página seguía pareciendo válida.
- **Otro bundle pequeño, unos siete días y medio.** Una persona corrigió una nota a mano y no la selló. El error siguió ahí unos 7 días y 15 horas. Terminó cuando un cambio sin relación en los ajustes de comprobación del mismo bundle selló la nota.
- **Las herramientas sellaron; las personas se olvidaron.** En esos seis bundles, 28 commits cambiaron cuerpos de documentos en un solo bundle. De los 13 escritos por herramientas, como la que registra una comprobación de seguridad, ninguno dejó una página sin sellar. De los 15 escritos a mano, 4 sí.
- **Un paso de sellado aparte deja un hueco aunque nadie se olvide.** En otro bundle pequeño, una persona editó una nota a mano dos veces y la selló cada vez en un commit aparte, 36 segundos y 8 segundos después. Durante esos segundos, la rama principal contenía una versión cuyo cuerpo y cuyo hash no concordaban. Las herramientas que escriben páginas sellan en el mismo commit que la edición; las ediciones a mano no lo hicieron.

En el bundle principal, el descuido costó 2 horas y 39 minutos de ejecuciones en rojo y se resolvió el mismo día. Fuera de él, el mismo descuido no tuvo ningún costo visible, y los errores se quedaron durante días. En los dos sitios, el error terminó por casualidad, cuando alguien tocó las mismas páginas por otro motivo. Todavía no hemos cambiado nada en esos bundles. Para cerrar el hueco, el sello tendría que formar parte del mismo paso que la edición a mano, como ya ocurre con las herramientas, y algo tendría que leer los errores del checker en cada bundle ([Alguien tiene que leer el resultado](someone-must-read-the-result.md)).

## Cómo lo sabemos

Esto es `measured`: las horas que siguen salen de reproducir el historial de commits y ejecutar el checker en cada commit. No medimos cuánto tiempo perdió el resto del trabajo durante la ventana en rojo; solo sabemos que todas las ejecuciones completas fallaron en ella y que el resto del trabajo tuvo que parar a investigar.

Lo medimos reproduciendo la rama principal commit a commit durante todo el periodo en que se usó el esquema de hashes, unos 430 commits en 2,7 días, y recalculando en cada commit todos los hashes registrados, como hace la prueba. La ventana de este caso duró 2 horas y 39 minutos, y unos 17 commits llegaron a la rama principal mientras estaba en rojo. No fue la única: la rama principal estuvo en rojo 15 veces en esos 2,7 días. Once de ellas duraron menos de 20 segundos, porque un commit posterior del mismo push selló las páginas. Cuatro duraron un minuto o más: esta, y tres de 1,8; 5,6 y 10,5 minutos. Esta ocurrió antes de que existiera la comprobación de integración y las otras tres después; la comprobación no acabó con las ventanas en rojo, pero ninguna de las posteriores duró más de unos 11 minutos. El historial no muestra por qué camino llegaron esos tres cambios a la rama principal. Los registros de pruebas de aquel periodo ya no existen, así que no pudimos contar las ejecuciones completas fallidas. Los bundles de proyecto se contaron una vez. En seis bundles pequeños tomamos cada commit que cambió el cuerpo de un documento, recreamos el bundle en cada uno y ejecutamos el checker sobre él: 28 commits propios de un solo bundle más 6 compartidos. Sobre esos commits pasados ejecutamos la versión actual del checker, no la de aquel día. En el bundle con el error de siete días y medio, ejecutamos siete versiones del checker sobre la página, y todas informan del error. Los huecos de 36 y 8 segundos salen de las horas de los commits; no comprobamos si se ejecutó algún checker dentro de ellos. No hemos contado con qué frecuencia se leen estos bundles. Que «nadie lo corrigió a propósito» se deduce del asunto y del alcance del commit que eliminó cada error, no del registro del trabajo.

Volvimos a contar aproximadamente una semana después. Ejecutamos el checker actual sobre 23 de los 24 bundles de proyecto (uno no se pudo copiar junto con el repositorio que describe). Ninguno tenía una página sin sellar. Una edición de prueba en una página de una copia apareció en el informe, así que la comprobación sigue detectando el descuido. Después buscamos en el historial de los dos bundles que aún tenían errores en el primer recuento, ejecutando el checker en cada commit. Las dos duraciones de arriba salen de esa búsqueda: el último commit con el error y el primero sin él.

Para el enfoque general de detener con una máquina en lugar de con una lista de verificación, véase [Hacer cumplir con una comprobación, no solo con prosa](enforce-with-checks-not-prose.md).
