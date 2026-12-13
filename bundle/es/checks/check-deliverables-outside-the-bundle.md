---
type: Practice
title: Leer también los entregables fuera del bundle y decir lo que no se pudo leer
description: "Las presentaciones, informes y hojas de cálculo hechos a partir de un bundle llevan IDs y números que se desactualizan o se filtran. Conviene declarar cada uno como página, leer su texto, comprobar sus IDs y cifras contra el bundle e informar de un archivo ilegible como no comprobado. Lo construimos, pero no lo hemos usado en un bundle real."
tags: [checks, deliverables, figures, coverage]
x-okfbp-nav-title: "Comprobar entregables fuera del bundle"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/check-deliverables-outside-the-bundle.md
x-okfbp-source-sha256: "4553d73837d97a099e0d001a6308044fc6de1aa8e70c1fb18dd5d32f9a6c1c57"
---

# Leer también los entregables fuera del bundle y decir lo que no se pudo leer

Un bundle pasa sus comprobaciones, y la presentación hecha a partir de él sigue citando un ID retirado, muestra a un cliente un ID interno o da un número que el bundle ya no contiene. Un checker que se detiene en el borde del bundle no puede ver esto. Conviene declarar cada entregable como página, dejar que el checker lea su texto y hacer que diga qué archivos no pudo leer.

Es un diseño que construimos, no un resultado. No tenemos ningún caso de uso, así que todo lo que sigue trata de cómo funciona, no de lo bien que funciona.

## La laguna

Un entregable es un archivo que el bundle produce o describe pero no contiene: una presentación, un informe, una hoja de cálculo de resultados, un documento para un cliente. Su texto menciona IDs de requisitos y cita números. El bundle puede cambiar después de hacerse el archivo, y el archivo no lo advierte.

De ahí se siguen dos tipos de error. Un ID del texto puede apuntar a una página que ya no existe o que es obsoleta. Un documento para clientes puede mostrar un ID interno que no significa nada para ellos. Y una cifra del texto, como «99,9 % de disponibilidad», puede diferir del valor que el bundle contiene ahora.

## Qué construimos

Una página indica a quién va dirigido el entregable y qué archivos abarca.

```yaml
---
type: Report
title: Quarterly availability report
x-acme-audience: customer          # internal | customer
x-acme-code:
  - deliverables/report.docx
x-acme-figures:
  - text: "99.9%"
    value: metrics.availability     # which value in the bundle this number is
---
```

Para cada archivo declarado en un formato legible (HTML, Markdown, texto, CSV, XLSX, DOCX, PPTX), el checker lee el cuerpo y lo compara con el bundle.

- **Un ID que el bundle no tiene, o que ha retirado,** se informa.
- **Un ID interno en un documento para clientes** se informa. Para clientes, el ID se escribe con palabras.
- **Un archivo que el checker no puede leer,** como un PDF, se informa como no leído. Lo mismo ocurre con una página cuyos archivos están todos en formatos ilegibles. El informe dice «no comprobado», y no «correcto».
- **Una cifra se empareja con un valor declarado.** Se admite el redondeo: 99,87 coincide con `99.9%`. Los valores 100 % y 0 solo coinciden si son exactos, así que 99,96 escrito como 100 % es una discrepancia, porque de otro modo el redondeo ocultaría una carencia.
- **Un número que no se puede comparar** se informa como no comprobado.
- **Un número sin declaración** se cuenta, y solo se muestran el recuento y los cinco primeros. Nada adivina a qué valor del bundle se refiere un número sin explicar, porque una coincidencia de valores daría falsas coincidencias.

Cada entregable se liga a las páginas en las que se apoya su texto, con los mismos enlaces en un solo sentido que se usan en otros lugares (véase [Escribir cada relación una sola vez, de descendente a ascendente, y calcular la inversa](../links/write-links-in-one-direction.md)). Así, un cambio en esas páginas puede devolver el entregable para que se lea de nuevo.

## Qué cuesta y cuándo no conviene hacerlo

- **Una declaración por cada cifra.** Alguien debe decir a qué valor del bundle corresponde cada número citado. Eso lleva más trabajo del que ahorra la comprobación en un informe de una sola vez.
- **Cobertura parcial.** Los formatos que el checker no puede leer quedan sin comprobar, y una línea breve de «no comprobado» es fácil de ignorar.
- **Ruido de los números sin declarar.** Un entregable largo puede contener cientos de números que nadie declaró, y el informe solo muestra un recuento y los cinco primeros.
- **Omitirlo si los entregables se hacen a mano una sola vez.** Si nada se produce dos veces, basta leerlo a ojo.

La regla de fondo es la de [Cuando un checker no puede ejecutarse, la respuesta no es «correcto»](checkers-must-fail-closed.md): un archivo que el checker no pudo leer no debe parecer un archivo que estaba bien.

## Cómo lo sabemos

Esto es `reasoned`. Lo añadimos en dos pasos y escribimos pruebas para cada uno: 28 para la comprobación del texto y 33 para la comprobación de cifras, incluidos los casos que impiden que 100 % y 0 pasen por redondeo.

No lo hemos visto usado. Revisamos unos 25 bundles de proyecto, y ninguna de sus páginas declara un público o una lista de cifras. Por eso ningún entregable real se ha comprobado de este modo. No sabemos cuántos errores encontraría, si la regla de redondeo ayuda a los clientes a leer bien las cifras, ni cuánto esfuerzo llevan las declaraciones.

También lo ejecutamos una vez sobre un bundle pequeño inventado. Pusimos los mismos cinco errores en un informe guardado en ocho formatos: un ID que el bundle no tiene, un ID retirado, un ID interno en un informe para clientes, una cifra equivocada y 99,96 escrito como 100 %. En los seis formatos legibles, el checker informó de los 30 errores. Con los mismos archivos presentes pero sin declaración, no informó de ninguno. El PDF se marcó como no leído. Lo mismo ocurrió con la hoja de cálculo, porque a la máquina le faltaba la biblioteca que abre hojas de cálculo. Ninguno de los dos pareció un resultado correcto. Esto demuestra que el checker funciona tal como se construyó. No demuestra con qué frecuencia fallan los entregables reales, así que la página sigue en `reasoned`.
