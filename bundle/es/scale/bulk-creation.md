---
type: Practice
title: Crear documentos en bloque sin recargar el bundle cada vez
description: Crear unos 1900 documentos llevó alrededor de una hora porque la herramienta recargaba y volvía a analizar todo el bundle después de cada uno. Añadir cada archivo nuevo a lo ya cargado y no volver a analizar el texto sin cambios lo dejó en 20 segundos.
tags: [scale, performance, tooling, migration]
x-okfbp-nav-title: "Creación de documentos en bloque"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/bulk-creation.md
x-okfbp-source-sha256: "800d71f6c67c8999c5419ae60f9ced655d96bd00ad54b63343f5897eacfe29fa"
---

# Crear documentos en bloque sin recargar el bundle cada vez

Si una herramienta recarga todo el bundle después de escribir cada documento nuevo, crear documentos en bloque se vuelve más lento con cada documento que añade. Nuestra herramienta de trazabilidad tardó alrededor de una hora en crear unos 1900 documentos. Cuando dejó de recargarlo, el mismo trabajo llevó 20 segundos.

Esto se midió en un solo bundle de prueba. La proporción importa más que los segundos.

## Qué ocurrió

Nuestra herramienta de trazabilidad puede crear muchos documentos a partir de un archivo de entrada, por ejemplo una lista de requisitos y los diseños que derivan de cada uno. La probamos en un bundle de prueba de unos 1900 documentos sobre unos 4800 archivos fuente. Crearlos llevó alrededor de una hora.

La causa estaba en tres lugares:

1. **El bundle se recargaba después de cada documento nuevo.** Recargar es la manera más sencilla de hacer visible un archivo nuevo para el paso siguiente. Con N documentos, son N recargas completas, y el trabajo total crece con el cuadrado de N.
2. **Cada recarga volvía a analizar el YAML de todos los documentos**, aunque solo hubiera cambiado un archivo. El análisis era la parte costosa de una recarga.
3. **Los patrones glob se volvían a compilar para cada archivo.** Los ajustes que seleccionan archivos fuente por patrón se convertían en expresiones regulares una vez por cada archivo comprobado, no una vez por ejecución.

## Qué hicimos

```text
# before
for spec in new_documents:
    path = create(spec)
    bundle.load()                  # reread and reparse every document

# after
for spec in new_documents:
    path = create(spec)
    bundle.add_file(path)          # parse the one new file, add it to what is loaded

# inside load(): reuse a parse result when the file text is unchanged
text = read(path)
cached = parsed.get(path)
if cached and cached.text == text:
    concept = cached.concept
else:
    concept = parse(text)
    parsed[path] = (text, concept)

# compile each glob pattern once, and remember which files it matched
```

Para que fuera seguro, seguimos tres reglas:

- **La clave de la caché es el texto del archivo, no su nombre ni su fecha de modificación.** Si el texto cambió, se produce un fallo de caché y el archivo se vuelve a analizar. No puede devolverse un resultado desactualizado.
- **La caché dura lo que dura un proceso.** No hay nada que invalidar entre ejecuciones ni nada en disco que pueda fallar.
- **Una prueba vigila el límite.** Una prueba de regresión crea y comprueba unos 300 documentos y falla si tarda más de 30 segundos. El límite es holgado a propósito, para que la prueba falle ante un regreso al comportamiento cuadrático y no por una máquina lenta.

## Resultados

| | Antes | Después |
|---|---|---|
| Crear unos 1900 documentos | alrededor de una hora | 20 segundos |
| Lint, status, health y build sobre el resultado | no se registró | cada uno en menos de 3 segundos |

## Qué cuesta y cuándo no hace falta

El cambio fue pequeño: unas pocas docenas de líneas en el cargador y en el comando por lotes, más la prueba. El costo es una caché que nunca debe devolver un resultado desactualizado, y por eso la clave es el texto completo.

No hace falta si los documentos se crean de pocos en pocos, o si la herramienta nunca recarga el bundle dentro de un bucle. Conviene buscar el patrón «escribir un archivo y luego recargarlo todo» en cualquier comando que cree o migre muchos archivos a la vez. Es fácil de escribir, porque recargar es la manera más sencilla de hacer visible el archivo nuevo, y no se nota hasta que el lote es grande.

El mismo patrón puede esconderse en un script de migración que convierte páginas existentes a OKF. Conviene comprobar que no reconstruye los índices ni recarga el bundle después de cada página. En una migración, además, alguien tiene que leer cada página y escribir su descripción, y eso no lo sustituye ninguna aceleración. Véase [migrar un directorio cada vez](../adopt/migrate-one-directory-at-a-time.md).

## La creación en bloque en nuestros bundles de proyecto

La creación en bloque no fue rara en los unos 20 bundles que mantenemos para proyectos aparte. Tres ejemplos:

| Bundle | Qué se creó | A qué velocidad |
|---|---|---|
| Un proyecto nuevo, escrito desde cero | 84 documentos en tres commits | 13 minutos después de crearse el bundle |
| Un proyecto nuevo, escrito antes que su código | unos 210 documentos | todos en los primeros 7 días, 84 de ellos en el primer commit en bloque |
| Un proyecto trasladado desde otros dos repositorios | unos 1000 documentos | una ejecución de un script de un solo uso, en una tarde |

En estos casos no medimos el tiempo de la herramienta, así que no dicen nada sobre la aceleración de esta página. Muestran dónde apareció el siguiente costo. En el primer caso, quien escribía no reconstruyó los índices ni las secciones generadas después de los commits en bloque. Una comprobación en la rama principal falló e impidió integrar un cambio sin relación hasta la reconstrucción, que tocó 83 documentos. En el tercer bundle, los índices y las secciones generadas se quedaron atrás dos veces más adelante y se pusieron al día en commits de 10 y 42 documentos. Quien escriba documentos en bloque, sea una persona, un agente o un comando, tiene que reconstruir los índices en el mismo cambio.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un bundle de prueba de unos 1900 documentos y unos 4800 archivos fuente. Medimos la creación por lotes antes y después del cambio, y lint, status, health y build después. La cifra de «alrededor de una hora» procede de la ejecución lenta; no la repetimos. La prueba de regresión forma parte del conjunto de pruebas de la herramienta. Los bundles de proyecto se contaron a partir de su historial en un momento dado: documentos por commit y por día; no se midió el tiempo de la herramienta. Para otra causa de lentitud con un tamaño parecido, véase [recalcular, no leer](recomputation-not-reading.md).
