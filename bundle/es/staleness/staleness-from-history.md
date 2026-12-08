---
type: Practice
title: "El contenido desactualizado se puede detectar con el historial, sin hashes en el frontmatter"
description: "Al reproducir unos cinco meses de commits, un detector que usaba solo el historial del control de versiones y las rutas de archivo escritas en cada página señaló el 54,2 % de las correcciones reales, y el 89,1 % una vez apartadas las páginas editadas en el mismo commit que su dependencia. Conviene guardar hashes en el frontmatter solo cuando una página debe comprobarse lejos de su historial."
tags: [staleness, history, sources]
x-okfbp-nav-title: "Desactualizado según el historial"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/staleness-from-history.md
x-okfbp-source-sha256: "7623a0e013fd8adf826c37d44d2e197d61a5bf45978e8bfe3bd4ddb51d7db4f0"
---

# El contenido desactualizado se puede detectar con el historial, sin hashes en el frontmatter

Una página queda desactualizada cuando cambia algo de lo que describe. Se puede detectar a partir del historial del control de versiones y de las rutas escritas en el cuerpo de la página, sin añadir al frontmatter un hash de cada fuente. En nuestra reproducción, el historial encontró los mismos candidatos que habría encontrado un hash.

## Qué ocurrió

Queríamos adoptar una práctica que habíamos visto en equipos que mantienen wikis con LLM: darle a cada página un hash de los archivos en los que se basa, y marcar la página como desactualizada, sin consultar a un modelo, cuando un hash deja de coincidir. Para nuestra documentación eso significaba añadir una lista `sources` con un hash a unas 220 guías y reglas operativas, la mayoría de las cuales describen scripts y archivos de configuración.

Antes de tocar todas las páginas, nos hicimos una pregunta más acotada. El hash registraría el contenido de cada fuente en el momento en que se escribió la página por última vez. El control de versiones ya guarda ese momento. ¿Se puede calcular lo mismo a partir del historial?

## Qué hicimos

El detector no lee ningún frontmatter. Para cada página, toma como referencia el último commit que editó la página, y trata como dependencia cada ruta escrita en el cuerpo que exista en el repositorio. Las menciones a otras páginas no son dependencias (véase [Los enlaces no son dependencias](../links/links-are-not-dependencies.md)).

```text
for each page P:
    base = last commit that edited P
    deps = paths written in the body of P that exist in the repository,
           excluding other pages
    for each dependency D in deps:
        if content(D, now) != content(D, base):
            warn(P, D)     # the warning stays open until P is edited again
```

Una advertencia tiene este aspecto:

```text
stale  guides/deploy-release.md
       depends on tools/release.sh, changed 3 commits after the page was last edited
```

Si más adelante hace falta una página que se pueda verificar por sí sola, fuera del repositorio, se puede añadir entonces el hash. La especificación exige `resource` en cada entrada de `sources` (OKF v0.3 §5.1) y permite a los productores añadir claves propias con el nombre `x-<producer>-<name>` (OKF v0.3 §4.1):

```yaml
sources:
  - id: release-script
    resource: ../tools/release.sh
    x-acme-sha256: "9f2c71d0b4e85a13"
```

## Qué costó y cuándo no conviene hacerlo

El detector no tocó ninguna página. No había nada que añadir, ni nada que quitar si cambiábamos de opinión.

Tiene límites que conviene conocer antes de copiarlo:

- **Solo cuentan las rutas completas.** Una página que nombra un archivo solo por su nombre base no depende de él. En nuestra reproducción, por esta razón se pasaron por alto unas 120 correcciones reales.
- **Los archivos con mucha actividad mantienen una página en la lista.** Una página que menciona un archivo que cambia cada día se señala tras cada cambio. Véase [Registrar las páginas que se revisaron y se dejaron sin cambios](record-checked-and-unchanged.md).
- **Una página no se puede comprobar por sí sola.** Sin un hash en la página, hace falta el historial del repositorio para saber si está atrasada. Si se intercambian páginas con otro equipo o con otra herramienta, conviene añadir el hash.
- **La recuperación (recall) no es precisión.** La mayoría de las advertencias no señalaban una página que necesitara corrección. Véase [Una advertencia de contenido desactualizado que acierta una de cada diez veces no debe bloquear](low-precision-means-no-blocking.md).

No conviene usar este enfoque si las páginas no están en el control de versiones junto con lo que describen, o si las páginas viajan sin su historial.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un repositorio y con un equipo pequeño.

Reprodujimos unos 150 días de historial, unos 2200 commits. Las respuestas correctas eran pares de una página D y una dependencia S en los que se cumplía todo lo siguiente:

1. S era un script, un archivo de configuración u otro código, y D ya mencionaba a S antes del cambio.
2. En los 14 días posteriores al commit que cambió S, D se editó en un commit aparte.
3. Una línea eliminada en esa edición de D contenía el nombre de S.

Había unos 1400 pares de ese tipo. La recuperación es la proporción de pares para los que el detector tenía una advertencia abierta sobre D en el momento en que cambió S. Fue del 54,2 %.

Muchos de los fallos eran páginas editadas en el mismo commit que el cambio de S. Esa edición mueve la referencia al contenido nuevo de S, así que el historial por sí solo no puede predecir la corrección posterior. A estos pares los llamamos reinicios de la referencia. Sin ellos quedaron unos 850 pares, y sobre esos la recuperación fue del 89,1 %.

![El historial por sí solo señaló el 54,2 % de las correcciones reales, y el 89,1 % una vez apartadas las ediciones de página en el mismo commit; seguir los enlaces entre páginas añadió solo 2,6 puntos.](staleness-recall.svg)

Una variante que también seguía los enlaces entre páginas llegó al 56,8 %, una mejora de 2,6 puntos, pero generaba unas 14 veces más advertencias, así que la descartamos.

Lo que los números no dicen:

- Las respuestas correctas son una aproximación. Una corrección que cambió una página sin eliminar una línea que nombrara la dependencia no se cuenta, y una edición hecha por otro motivo puede contarse como corrección.
- Las páginas eran guías operativas que nombran archivos por su ruta. Las páginas que describen código en prosa, sin rutas, no dan al detector nada con lo que trabajar.
- Fue una sola ejecución sobre un solo conjunto de documentos. La recuperación de cada caso dependerá de cómo se refieran las páginas a lo que describen.
