---
type: Pitfall
title: Una prueba superada puede no tocar la propiedad que debe proteger
description: Más de 600 pruebas automatizadas pasaban mientras las etiquetas de una imagen generada eran ilegibles y las marcas se solapaban, porque las pruebas comprobaban que los elementos existían. Cuando más tarde rompimos 8 propiedades visibles, una a una, unas 1200 pruebas siguieron pasando en 6 de ellas. Conviene medir la propiedad en sí y romper la corrección una vez para ver que una prueba falla.
tags: [checks, visual-properties, test-quality]
x-okfbp-nav-title: "Prueba superada que no mide la propiedad"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/a-passing-test-may-not-touch-the-property.md
x-okfbp-source-sha256: "461187325a0b472873a305b9c85a1b6596325d6b49c4917e3ee99c83a32231ae"
---

# Una prueba superada puede no tocar la propiedad que debe proteger

Cuando el resultado esperado es algo que ve una persona, como «legible» o «no se solapa», una prueba que solo comprueba que un elemento existe puede pasar siempre y no proteger nada. Conviene medir la propiedad en sí. Después, romper la corrección una vez y ver cómo falla la prueba.

Nos ocurrió dos veces. Más tarde lo medimos. Rompimos ocho propiedades visibles de los dibujos del mismo proyecto, una a una, y dejamos en su sitio todos los elementos y atributos. En seis de las ocho, las unas 1200 pruebas siguieron pasando todas.

## Qué ocurrió

**Una ejecución de pruebas en verde junto a una imagen ilegible.** En un proyecto que dibuja imágenes, un requisito decía que las etiquetas debían ser legibles y que las marcas no debían solaparse. Más de 600 pruebas automatizadas pasaban. Cuando alguien abrió una imagen, una etiqueta no se podía leer y una marca quedaba encima de la etiqueta de una flecha. Las pruebas miraban si los elementos existían y cuáles eran sus atributos. En nuestra herramienta de trazabilidad, el requisito mostraba «tiene resultados de pruebas automatizadas: superadas», lo que parecía evidencia. La cifra de 600 procede del propio texto del requisito, y no la volvimos a contar.

**Una corrección que ninguna prueba protegía.** Un defecto del mismo proyecto: una etiqueta entre comillas simples rompía una curva, de modo que las etiquetas posteriores apuntaban a la curva equivocada. Un revisor lo encontró antes de la publicación y la corrección se integró. Más tarde quitamos a propósito una rama de la corrección y ejecutamos las pruebas. Falló 1 de las 19 pruebas del archivo correspondiente y pasaron 18. Después de volver a poner la rama, pasaron las 19. Lo registramos en el bundle como una mutación «killed» y lo enlazamos al defecto. Si ninguna prueba está ligada a la corrección de un defecto, la herramienta informa del defecto como no protegido.

Esa comprobación se hizo una vez, a mano, para un defecto. El bundle registraba entonces 25 defectos, y solo ese tiene constancia de que se revirtió la corrección.

## Qué hicimos

- **La herramienta pregunta cómo se comprobó una propiedad visual.** Supongamos que un resultado esperado nombra una propiedad que se ve, como legible, solapado o cortado, y que hay una prueba automatizada ligada a él. Entonces el diseño de pruebas debe decir cómo se comprobó: `measured` (un valor, como la posición de un recuadro o una relación de contraste), `image` (una comparación de imágenes) o `presence` (un elemento existe). Si falta la declaración, o dice `presence`, la herramienta imprime un hallazgo de nivel informativo.
- **Medir en lugar de buscar el elemento.** Comparar los recuadros de las dos marcas y comprobar con una aserción que no se intersecan. Calcular la relación de contraste de la etiqueta con su fondo y exigir un mínimo. O comparar una representación con una imagen de referencia.
- **Romper la corrección una vez.** Quitar o invertir lo único que protege la propiedad, por ejemplo haciendo transparentes todos los elementos que se solapan o poniendo a 0 el ancho de un elemento. Ejecutar las pruebas. Si siguen pasando, no probaban la propiedad.
- **Hacer lo mismo con cada defecto que se corrige.** Revertir la corrección, comprobar que una prueba falla, volver a poner la corrección y guardar el resultado junto al defecto.

El registro de una comprobación así, en un bundle, puede ser pequeño:

```yaml
# defects/DEF-0006.md (an example)
x-acme-mutation:
  - name: revert fix for DEF-0006
    result: killed          # a test failed without the fix
    tests-failing: 1        # of 19 in the file
```

Si en lugar de eso se ejecuta una herramienta de pruebas de mutación sobre todo el proyecto, esta da a cada requisito una puntuación: los cambios eliminados divididos entre los eliminados más los supervivientes. Nuestra herramienta de trazabilidad puede informar de un hallazgo cuando la puntuación de un requisito queda por debajo de un mínimo declarado para él. No lo hemos ejecutado a escala.

## Qué medimos

Tomamos un commit del proyecto que dibuja imágenes. Cada cambio editaba una línea de su hoja de estilos. Rompía algo que ve una persona y dejaba los elementos, las clases y los atributos como estaban. Después de cada cambio ejecutamos las pruebas unitarias (unas 400) y las pruebas de extremo a extremo en un navegador (unas 800).

| Qué rompió el cambio | Pruebas que fallaron |
|---|---|
| Desaparece la línea resaltada | ninguna |
| Una etiqueta toma el color de su recuadro | ninguna |
| Se quita el contorno que hay detrás del texto de una nota | ninguna |
| Desaparece la punta de flecha | ninguna |
| El relleno de una barra de progreso toma el color del fondo | ninguna |
| La etiqueta del paso actual toma el color de su botón | 1 |
| El texto de una insignia toma el color de la insignia | ninguna |
| Desaparece el contorno de una parte resaltada | 2 |

Sin ningún cambio, pasaron todas las pruebas. Las tres pruebas que fallaron calculan un contraste y comprueban con una aserción que el texto o la línea se puede leer. No falló ninguna de las pruebas que buscan elementos. El tercer cambio es débil, porque el texto sigue viéndose donde no lo cruza ninguna línea. Sin él, cinco de siete cambios siguieron pasando. Ejecutamos las pruebas de navegador en un solo navegador y con una sola versión de la biblioteca de diagramas, y elegimos los ocho cambios a mano.

## Qué cuesta y cuándo no conviene hacerlo

- **Medir cuesta trabajo.** Una prueba de posición de recuadros necesita una representación real y una forma de leerla. Conviene hacerlo para las propiedades que una persona va a notar de verdad, no para cada elemento.
- **Revertir una corrección a mano no escala.** Es una ejecución por defecto. Lo hicimos para un defecto de 25.
- **No afirmamos nada sobre las puntuaciones de mutación.** No decimos que una puntuación alta signifique pocos defectos, y no tenemos ninguna cifra de qué puntuación basta.

## Cómo lo sabemos

Nivel de evidencia: `measured`, para un proyecto en un commit. Seis de ocho cambios que rompían una propiedad visible pasaron todas las pruebas. Los dos que fallaron los detectaron pruebas que miden el contraste. Los dos casos de arriba están descritos en los propios registros del bundle, en un requisito y en un defecto. No hemos contado cuántas de nuestras otras pruebas comprueban solo la presencia, y no tenemos ninguna puntuación de mutación del proyecto en conjunto. Ocho cambios elegidos a mano en un proyecto no dicen cuánto se da esto en otros sitios.
