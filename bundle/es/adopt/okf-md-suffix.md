---
type: Practice
title: Un sufijo .okf.md solo ayuda mientras coincida con el frontmatter
description: Nombrar los conceptos x.okf.md es OKF válido y redujo a la mitad las llamadas a herramientas de un agente que no conocía la regla de concepto, pero los agentes se fiaron del nombre. Con dos nombres equivocados, las 6 ejecuciones dieron mal la lista, y ninguna herramienta de las que ejecutamos señaló los nombres. Conviene mantener .md sin más, salvo que también se compruebe que los nombres y el tipo coinciden.
tags: [adoption, naming, paths, checks]
x-okfbp-nav-title: "El sufijo .okf.md"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/okf-md-suffix.md
x-okfbp-source-sha256: "2f3514c24914fc468cfdc11d65ae7cdef756c08483afde1c9e663551f5924c37"
---

# Un sufijo .okf.md solo ayuda mientras coincida con el frontmatter

Nombrar los archivos de concepto `x.okf.md` en lugar de `x.md` es OKF válido, y permite que una herramienta o un agente liste los conceptos sin abrir los archivos. No sustituye a la lectura del frontmatter, y un agente cree al nombre antes que al archivo. Conviene usar el sufijo solo junto con una comprobación de que cada nombre coincide con su `type`.

## Qué ocurrió

La idea es atractiva. En un repositorio en el que la mayor parte del Markdown no es OKF, quien lee no puede distinguir un concepto de un README sin abrirlo. Un sufijo lo haría visible en un listado de archivos, en un glob y en una revisión de código.

Probamos la idea antes de usarla. Comprobamos qué herramientas aceptan el sufijo, hasta qué punto unas pruebas más baratas ya encuentran los conceptos en un repositorio real, qué cuesta un cambio de nombre y cómo se comportan los agentes de programación LLM con el sufijo y sin él. No lo adoptamos para este sitio, cuyo bundle mantiene `.md` sin más.

## Qué hacen con el sufijo la especificación y las herramientas

Un archivo es un concepto cuando su nombre termina en `.md`, no es `index.md` ni `log.md` y su frontmatter tiene un `type` no vacío ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). `x.okf.md` termina en `.md`, así que cumple la condición. En la especificación, el sufijo no añade ningún significado.

Lo que sí cambia es el ID. El ID de un concepto es su ruta sin el sufijo `.md` (OKF v0.3 §2), así que `tables/orders.okf.md` tiene el ID `tables/orders.okf`. Un sitio que construye las URL a partir de los ID publica `/tables/orders.okf/`.

El nombre decide antes que el frontmatter. Un archivo cuyo nombre no termina en `.md` nunca es un concepto, diga lo que diga su frontmatter (OKF v0.3 §3.2). Una [incidencia en el repositorio de OKF](https://github.com/open-knowledge-format/open-knowledge-format/issues/42) informa de un conjunto de documentación de 830 archivos, 802 de ellos `.mdx`. El validador oficial dio por conforme un bundle cuya única página era `.mdx`, con cero conceptos.

Otra cosa que sopesar es una [propuesta en el mismo repositorio](https://github.com/open-knowledge-format/open-knowledge-format/issues/41) para empaquetar un bundle entero en un solo archivo, con la extensión `.okf`. Si se acepta, `x.okf.md` sería un concepto y `x.okf`, un bundle empaquetado.

## Qué hacemos

Mantenemos `.md` y encontramos los conceptos leyendo el frontmatter. Si se quiere el sufijo, por ejemplo en un bundle nuevo dentro de un repositorio lleno de otro Markdown, conviene añadir una comprobación que falle cuando un nombre y su frontmatter no coincidan:

```python
for f in markdown_files(bundle_root):          # skips dot-directories
    is_concept = (f.name not in ("index.md", "log.md")
                  and has_nonempty_type(read_frontmatter(f)))
    named_concept = f.name.endswith(".okf.md")
    if is_concept != named_concept:
        fail(f"{f}: name says concept={named_concept}, frontmatter says {is_concept}")
```

La comprobación también detecta `index.okf.md` y `log.okf.md`. No son nombres reservados, así que el sufijo convierte un archivo reservado en un archivo corriente sin tipo.

## Qué cuesta y cuándo no conviene hacerlo

- **Un cambio de nombre toca todos los enlaces.** En una copia del bundle de este sitio, unos 150 conceptos en inglés en cinco idiomas, cambiar los nombres supuso reescribir unos 3300 enlaces y unas 600 claves de traducción. Sin esa reescritura, nuestro checker dio unos 5300 errores.
- **Cambian los ID y las URL.** Cambiaron todas las URL de las páginas del sitio, unas 770. Las URL antiguas se rompen salvo que se añadan redirecciones. Mover un concepto también exige dejar un concepto obsoleto breve en la ruta antigua (OKF v0.3 §5.4), uno por cada página renombrada.
- **Se rompen las rutas de fuera del bundle.** Los scripts, las reglas y otros documentos que nombran un concepto por su ruta también necesitan el nombre nuevo. En uno de nuestros repositorios, los archivos de fuera de los bundles mencionaban rutas de conceptos unas 15 000 veces. Las herramientas que reescriben enlaces no tocan esas menciones.
- **Contar sigue obligando a abrir los archivos.** Contar los conceptos por `type` necesita el frontmatter, así que el sufijo ahorró en torno al 6 % de los bytes leídos y ningún tiempo medible.
- **Un nombre equivocado pasa en silencio.** Ninguna herramienta de las que ejecutamos compara el nombre con el `type`.

No conviene renombrar un bundle existente por esto. En un bundle limpio el sufijo no aporta nada: excluir `index.md` y `log.md` ya dio la lista exacta de conceptos de este sitio. Solo merece la pena considerarlo donde los conceptos convivan con muchos otros archivos Markdown y en cada cambio se ejecute una comprobación de nombre y tipo.

## Cómo lo sabemos

Nivel de evidencia: `measured` para todo lo anterior, sobre los repositorios de un equipo y sobre un repositorio inventado; en otros repositorios las cifras pueden ser distintas.

- **Aceptación.** El validador oficial, el escáner oficial de conceptos, nuestro checker y la compilación del sitio aceptaron los bundles renombrados con 0 errores nuevos y 0 conceptos perdidos. Todos los ID pasaron a terminar en `.okf`.
- **Pruebas más baratas.** En un repositorio con unos 7500 archivos Markdown bajo control de versiones, unos 4900 eran conceptos. Tomar un archivo por concepto cuando su bloque de frontmatter tiene una línea `type:`, sin analizar el YAML, falló en 1 archivo: uno con YAML no válido. Leer todo el frontmatter llevó unos 0,06 segundos con la caché caliente. Analizar el YAML llevó unos 6 segundos, con el sufijo y sin él.
- **Agentes.** Un agente de programación LLM escribió y ejecutó un script que listaba los conceptos de un repositorio inventado y los contaba por tipo. El repositorio tenía unos 40 archivos Markdown, 20 conceptos y 20 trampas. Hicimos 42 ejecuciones en 7 condiciones.

| Condición | Lista de conceptos exacta | Mediana de llamadas a herramientas |
|---|---|---|
| Con la regla de concepto, todo `.md` | 6 de 6 | 2 |
| Con la regla de concepto, `.okf.md` explicado | 6 de 6 | 2 |
| Con la regla de concepto, `.okf.md` sin explicar | 6 de 6 | 2 |
| Con la regla de concepto, dos nombres equivocados | 6 de 6 | 2 |
| Sin la regla, todo `.md` | 6 de 6 | 4,5 |
| Sin la regla, `.okf.md` explicado | 6 de 6 | 2 |
| Sin la regla, dos nombres equivocados | 0 de 6 | 4 |

Con la regla de concepto en el prompt, el sufijo no cambió nada. Sin ella, el sufijo redujo a la mitad las llamadas a herramientas, el tiempo y los tokens de entrada, pero no mejoró la exactitud. Cuando un concepto conservó `.md` y un archivo sin tipo se llamó `.okf.md`, todas las ejecuciones se fiaron de los nombres: las 6 omitieron el concepto y 1 listó además el archivo sin tipo. Añadimos las condiciones sin la regla después de las primeras 24 ejecuciones, y fijamos el umbral de aprobado antes de ejecutarlas.

- **Nombres equivocados en las herramientas.** Un archivo `.okf.md` sin tipo no cambió la salida del validador. Un concepto que se quedó en `.md` solo apareció a través de enlaces rotos, no por su nombre.

La migración sin cambiar nombres se trata en [Conservar los nombres y las ubicaciones de los archivos al migrar](keep-paths-stable.md). Por qué un `.md` sin tipo está permitido en un bundle se explica en [Las páginas migradas y las no migradas pueden compartir un bundle](mixed-bundles-are-valid.md).
