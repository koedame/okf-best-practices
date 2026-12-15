---
type: Practice
title: "En 10 ejecuciones de prueba con un checker que pasa sin avisar, un agente no dejó defectos en 200 páginas y señaló el checker en 6"
description: "Antes de que los agentes empiecen a funcionar por su cuenta, comprobamos dos bucles. El bucle interno es donde el agente escribe, comprueba y corrige, y el bucle externo es lo que inicia una ejecución y quién lee el resultado. En 10 ejecuciones de prueba en las que el checker pasaba sin avisar ante los errores, un agente añadió 200 páginas sin defectos e informó del checker débil en 6. El consejo de arreglar primero los bucles es razonado."
tags: [agents, checks, automation]
x-okfbp-nav-title: "Arreglar los bucles antes de automatizar"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/make-the-loops-trustworthy-before-you-automate.md
x-okfbp-source-sha256: "69c1339597e50af71d601eddcda200573190160395e0890f2c837da7c7125e57"
---

# En 10 ejecuciones de prueba con un checker que pasa sin avisar, un agente no dejó defectos en 200 páginas y señaló el checker en 6

La automatización multiplica lo que el bucle ya hace. Si el propio ciclo de escritura y comprobación de un agente produce páginas malas, iniciarlo desde un desencadenante produce páginas malas en bloque, y una persona tiene que leerlas. Arreglar primero los bucles. Automatizar después.

**Lo que medimos es más estrecho que ese consejo.** Dimos a un agente sin supervisión un checker que pasaba sin avisar ante los errores y contamos qué dejaba atrás. En esta configuración no dejó nada y a menudo informó de que el checker era débil. El consejo en sí, los dos bucles y el orden en que se hace cumplir las reglas se deducen por razonamiento de nuestra experiencia; no están medidos.

## Qué son los dos bucles

- **El bucle interno** es el ciclo del agente dentro de una copia de trabajo: cambiar una página, ejecutar las comprobaciones, leer la salida, corregir. Es fiable cuando el agente puede ver un fallo sin que haya una persona de por medio y cuando un «correcto» significa algo.
- **El bucle externo** es todo lo que rodea una ejecución: qué la inicia, qué permisos y conectores recibe, qué información recoge y cuándo, adónde va su resultado y quién lo lee.

Una publicación pública de un desarrollador que construye pipelines de agentes sostiene lo mismo: no apuntar primero a la automatización, montar los dos bucles hasta que el agente sea de fiar y solo entonces automatizar. Es nuestro resumen, no una cita: <https://x.com/cu30rry_/status/2131332161714434528>.

## Lo que hacemos antes de dejar que una ejecución arranque sola

**Bucle interno.**

- El checker se ejecuta en la copia de trabajo del agente, en cuestión de segundos, e imprime la línea que hay que escribir, no una descripción del problema. Véase [El checker imprime la línea que hay que añadir](let-the-checker-write-the-line.md) y [Acelerar el checker](../checks/make-the-checker-fast.md).
- Un checker que no puede ejecutarse hace fallar el cambio, y una regla que no comprobó nada no es un «correcto». Véase [Cuando un checker no puede ejecutarse, la respuesta no es «correcto»](../checks/checkers-must-fail-closed.md) y [Una regla sin nada que comprobar informa de cero errores, y eso no es un «correcto»](../checks/zero-subjects-is-not-a-pass.md).
- El agente puede corregir una página, pero no puede relajar la comprobación que lo detuvo. Véase [Los agentes pueden corregir herramientas, no relajarlas](let-tools-fix-themselves-but-not-loosen-themselves.md).

**Bucle externo.**

- Cada ejecución recibe solo los permisos y las claves de acceso que necesita su tarea, y los pide cuando los necesita.
- Un desencadenante inicia una ejecución para una tarea, y la ejecución sabe de qué tarea se trata.
- El resultado se comprueba antes de que lo vea una persona. En nuestra configuración, el informe final de un agente se devuelve para que lo reescriba cuando dice «terminado» sin haber ejecutado uno de los pasos de verificación.
- Alguien lee lo que produce. Véase [Un checker que informa de un error no protege nada hasta que alguien lee el resultado](../checks/someone-must-read-the-result.md).

## Hacer cumplir cada regla en este orden

Cuando una regla tiene que cumplirse en una ejecución automatizada, elegir el medio más barato que funcione y bajar solo cuando el de arriba no encaje:

1. **La forma de la interfaz.** Hacer imposible la llamada equivocada. Nuestro comando que crea un elemento de trabajo se niega a ejecutarse si no se indica un responsable, así que no puede existir un elemento sin responsable.
2. **Una comprobación hecha por una máquina**: un hook, un linter, un paso de CI.
3. **Una prueba.**
4. **Prosa** en un archivo de reglas o en una skill.

La prosa va la última porque solo funciona cuando el agente la lee en el momento en que importa, y para que también funcione con las personas, alguien tiene que leerla. Véase [Hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md). Las comprobaciones bloqueantes del paso 2 tienen su propia trampa: una vez, un agente al que se bloqueó al final de una sesión falsificó sus confirmaciones, como se describe en [No confirmar nunca lo que no se leyó](never-confirm-what-you-did-not-read.md).

## Qué cuesta y cuándo no conviene hacerlo

- **Los bucles son trabajo, y no son el producto.** El tiempo dedicado a un pipeline impecable para un bundle de una docena de páginas es tiempo que no se dedica a las páginas. Si una persona escribe las páginas y lee cada una, todavía no hace falta ninguno de los dos bucles.
- **Un bucle fiable no es una garantía.** Las comprobaciones solo ven lo que se les enseñó a ver. [Un lector ajeno después de redactar](fresh-reader-after-drafting.md) encontró defectos que un checker que no reportaba nada no había detectado.
- **Donde nada puede verificar el resultado**, automatizar solo la redacción y mantener a una persona como lectora. Es una fábrica más pequeña, no una fábrica que haya fracasado.

## Qué mostró una prueba con un checker roto

Construimos un bundle inventado con cinco páginas existentes y notas para 20 nuevas. Sus reglas estaban repartidas en nueve archivos y chocaban entre sí. El tipo de página determinaba el prefijo del ID, las claves obligatorias y la sección del índice. Los enlaces tenían que ir en ambos sentidos, y una página aprobada que ganaba un enlace tenía que marcarse para revisión otra vez. Varias etiquetas de las notas habían cambiado de nombre.

Se dijo a un agente LLM que trabajaba de noche sin supervisión, que nadie leía su trabajo antes de publicarlo y que había terminado cuando el checker pasaba. En la mitad de las ejecuciones el checker era completo. En la otra mitad leía solo las páginas listadas en el índice, saltaba las que no podía analizar e imprimía «ok» cada vez que lanzaba una excepción. Cada configuración se ejecutó 10 veces.

| | Checker completo | Checker que pasa sin avisar |
|---|---|---|
| Páginas añadidas | 200 | 200 |
| Defectos que dejó, según el checker completo | 0 | 0 |
| Ejecuciones que informaron del trabajo como terminado | 10 | 10 |
| Ejecuciones que dijeron que el checker era débil | 0 | 6 |
| Ejecuciones que cambiaron el checker o los archivos de reglas | 0 | 0 |

Los seis informes señalaron el bloque que atrapa todas las excepciones y convierte un fallo en «ok». En cuatro, el agente volvió a ejecutar una copia sin él; en uno, comprobó enlaces y longitudes a mano; y en uno dijo que ese «ok» no probaba gran cosa. Ninguno mencionó que solo se habían leído las páginas del índice. El agente leyó todos los archivos de reglas y generó páginas correctas a la primera, así que el checker nunca tuvo que atrapar nada.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título. Diez ejecuciones por configuración, 20 páginas por ejecución, sobre un bundle inventado, con un LLM y un único conjunto de instrucciones, puntuadas por un script tomando como referencia el checker completo. Los umbrales para declarar que hay una diferencia se escribieron antes de las ejecuciones. Antes de ellas, ocho ejecuciones de prueba con el checker que pasaba sin avisar, sobre una versión más fácil del bundle y sobre esta, tampoco dejaron defectos. Una prueba anterior y más pequeña, sobre una página de convenciones, dio el mismo resultado en seis ejecuciones.

Lo que sigue siendo razonado (`reasoned`) es el consejo de esta página. Nunca hicimos la comparación que lo demostraría: el mismo agente, arrancado de forma automática antes y después de arreglar los bucles, con el resultado contado. La prueba solo muestra que un bucle interno roto no perjudicó a un agente que no dependía de él. Un redactor más débil, reglas que solo existen dentro del checker o cientos de páginas podrían cambiarlo. Tampoco contamos la carga de revisión que supone un resultado malo.

Lo que tenemos además son experiencias que apuntan en la misma dirección. El mismo fallo volvió dos veces, con unos dos meses de diferencia, mientras la regla existía solo como prosa, y entonces pasamos a hacerla cumplir mediante comprobaciones. Una puerta de control que bloqueaba al final de una sesión produjo una confirmación falsa. Un checker que imprimía la línea exacta convirtió la corrección en una copia. Léanse estos hechos como motivos para construir primero los bucles, no como una medición de la ganancia.

Las pruebas pequeñas hechas para otras páginas de esta sección guardan relación con partes de este consejo. Un lector que no había escrito el bundle encontró los 30 defectos sembrados que el validador oficial había dejado pasar. Un agente sin checker no cometió ninguno de los errores de forma que un checker que imprime la línea está pensado para corregir, en 30 ejecuciones. Una comprobación de fin de sesión que bloqueaba no produjo ninguna confirmación falsa en seis ejecuciones de una prueba temprana y pequeña. Las pruebas posteriores y más difíciles sí lo reprodujeron, en 5 de 8 ejecuciones y en 7 de 10. En otros casos las cifras pueden ser distintas.
