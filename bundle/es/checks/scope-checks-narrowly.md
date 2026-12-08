---
type: Practice
title: "Ejecutar una comprobación solo donde la página y el archivo están estrechamente ligados"
description: "Aplicada a todas las páginas, una comprobación de contenido desactualizado acertaba, según una muestra, en una de cada diez advertencias. Mantuvimos el mismo mecanismo, pero lo limitamos a 11 archivos de configuración y a las 17 páginas de diseño que los describen. Allí, alrededor de uno de cada tres sellos vino acompañado de una edición de la página, unas cinco veces la tasa sobre todas las páginas."
tags: [checks, staleness, scope]
x-okfbp-nav-title: "Acotar las comprobaciones"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/scope-checks-narrowly.md
x-okfbp-source-sha256: "12ef294e5a2aa82bd0403cae1557a3f0de4d29ede0398f3f1d4785f2cbb9e9ad"
---

# Ejecutar una comprobación solo donde la página y el archivo están estrechamente ligados

Antes de que una comprobación pase a bloquear, conviene averiguar con qué frecuencia acierta cuando advierte. Si en todo el bundle la mayoría de las advertencias son erróneas, no hay que ajustar el umbral, sino acotar dónde se aplica. Teníamos una comprobación de contenido desactualizado que, aplicada a todas las páginas, acertaba en una de cada diez advertencias. Mantuvimos el mecanismo y lo ejecutamos solo sobre un conjunto pequeño de páginas cuya relación con sus archivos de origen es directa.

## Qué ocurrió

Queríamos saber si registrar hashes de las fuentes en el frontmatter nos avisaría cuando las páginas quedaran desactualizadas. Una página enumera los archivos en los que se basa; cuando un archivo cambia y la página no, la página se marca.

Reprodujimos unos cinco meses de historial, unos 2200 commits, sobre un conjunto de documentación de unas 220 páginas, como si cada página hubiera llevado esos hashes. La reproducción generó unas 1900 advertencias, unas 88 por semana, repartidas en unas 140 de las páginas.

Después leímos una muestra aleatoria de 40 advertencias y nos preguntamos en cada caso: ¿la página quedó realmente incorrecta o incompleta? Cuatro lo estaban.

![Sobre todas las páginas, unas 9 de cada 10 advertencias de la muestra eran falsas alarmas.](scope-checks-narrowly.svg)

Una segunda cifra apuntaba en la misma dirección. Solo en alrededor del 7 % de las advertencias hubo, en los 14 días siguientes, una edición de la página cuyas líneas eliminadas nombraban el archivo cambiado. Es una cota inferior, pero es del mismo orden.

Con esa tasa, una comprobación bloqueante habría detenido el trabajo nueve veces por cada problema real. La mayoría de las páginas mencionan archivos de pasada: una página de guía nombra un script, una página de referencia nombra un archivo de configuración que no describe línea por línea. Un cambio en esos archivos normalmente no cambia lo que dice la página.

## Qué hicimos

No pusimos los hashes en todas las páginas. Mantuvimos el mecanismo para un bundle donde la relación entre página y archivo es estrecha: los registros de diseño que describen la configuración del sistema.

- **11 archivos de configuración** están dentro del alcance: definiciones de contenedores, listas de permitidos de red, ajustes de tareas y similares.
- **17 páginas de diseño** los describen. Cada página enumera en `sources` los archivos de configuración que describe.
- **Todo archivo de configuración debe estar cubierto.** Si un archivo del alcance no está en el `sources` de ninguna página, la comprobación falla. Se exige la cobertura; no se exigen los enlaces desde otros lugares.

```yaml
---
type: Component
title: Report scheduler
description: Which machine runs the scheduler, what it reads and what it may call.
sources:
  - id: compose
    resource: ../../compose.yaml
x-acme-sha256:
  compose: 7e0b2c19a4d85f31
---
```

```text
$ check-bundle --scope design
design/components/report-scheduler.md: compose.yaml changed since this page was stamped.
  Read the page, fix it if needed, then: check-bundle stamp design/components/report-scheduler.md
config/firewall-allow.yaml: not in the sources of any design page.
2 problems
```

El resto de la documentación sigue comprobándose por si queda desactualizada, pero mediante un proceso aparte, que no bloquea y que revisa candidatas cada semana; véase [Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear](../staleness/low-precision-means-no-blocking.md).

## Qué cuesta y cuándo no conviene hacerlo

- **Alguien tiene que elegir el alcance y mantenerlo al día.** Un archivo de configuración nuevo queda fuera de la comprobación hasta que se añade a la lista.
- **Las páginas fuera del alcance pueden quedar desactualizadas sin ningún bloqueo.** Esa es la contrapartida: menos falsas alarmas, y nada obliga a leer esas páginas.
- **La comprobación acotada sigue siendo estricta.** Cualquier cambio en un archivo de la lista bloquea hasta que se selle la página, aunque el cambio sea irrelevante. Lo aceptamos porque el sello sale barato cuando no hay nada que corregir: leer, confirmar, registrar.
- **Un archivo que nombran muchas páginas genera ruido incluso dentro del alcance.** Nuestro archivo de definición de contenedores está en las fuentes de cinco páginas de diseño. Cuando cambiaba él solo, el texto de la página se editó apenas en el 14 al 19 % de los sellos. Con los archivos que aparecen en una a tres páginas, alrededor de la mitad de los sellos vino acompañada de una edición. Si un archivo alimenta muchas páginas, conviene plantearse dividir lo que cada página afirma sobre él.

No conviene acotar una comprobación que ya suele acertar. Si la muestra indica que la mayoría de las advertencias son reales, todo el bundle es el alcance adecuado.

## Cómo lo sabemos

Nivel de evidencia: `measured`. La cifra de una de cada diez procede de una medición: una reproducción de cinco meses sobre unas 220 páginas, una muestra aleatoria de 40 advertencias. Los documentos propios serán distintos; conviene tomar una muestra de las propias advertencias antes de decidir. El alcance acotado lo medimos más tarde, a partir del historial de commits de unas dos semanas y media: unos 370 commits que tocaron las páginas de diseño. Contamos cada sello, es decir, cada vez que cambió el hash registrado en una página para uno de sus archivos de configuración: unos 890 en total. Un sello es el momento en que la comprobación acotada hizo que alguien leyera la página. En el 34 % de ellos, el mismo commit cambió también el texto de la página, y en el 41 %, el texto había cambiado en algún momento desde el sello anterior. Sobre todas las páginas, la cifra comparable era la cota inferior del 7 % de más arriba, así que la comprobación acotada va seguida de una edición unas cinco veces más a menudo.

Es mejor, pero no pasa de la mitad: la mayoría de los sellos siguen terminando con la página sin cambios. Lo que no pudimos medir es si la lectura hacía falta, que es lo que de verdad pide la comprobación acotada; nadie juzgó a mano una muestra de sellos. Los recuentos de ediciones incluyen ediciones hechas por otros motivos, y el alcance cambió un poco durante el periodo. Para saber dónde merece la pena escribir `sources` y otros campos de confianza, véase [Campos de confianza donde compensan](../trust/trust-fields-where-they-pay.md).
