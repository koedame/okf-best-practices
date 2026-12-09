---
type: Practice
title: "Comprobar las cadenas de ruta fuera del bundle, y no solo los enlaces de las páginas"
description: Los scripts, las reglas y los archivos de configuración apuntan a las páginas escribiendo su ruta como texto plano. Nuestro checker también busca esas cadenas, las comprueba contra los archivos que git rastrea y evita las falsas alarmas escribiendo los archivos de otros repositorios de otra forma. No medimos cuánto tarda.
tags: [checks, links, paths]
x-okfbp-nav-title: "Cadenas de ruta fuera del bundle"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/check-path-strings-outside-the-bundle.md
x-okfbp-source-sha256: "72e2a6af24197662d1a429e5ffe456ba046070434ea0377a2ad99579ff481474"
---

# Comprobar las cadenas de ruta fuera del bundle, y no solo los enlaces de las páginas

A una página no apuntan solo los enlaces de Markdown de otras páginas. Los scripts, las reglas de agentes, los archivos de configuración y los archivos de instrucciones nombran las páginas por su ruta, en texto plano. Una comprobación que lea únicamente los enlaces relativos dentro del bundle no ve nada de esto. Conviene añadir una segunda comprobación que encuentre las cadenas de ruta fuera del bundle y compruebe adónde apuntan.

## Qué ocurrió

Añadimos dos pruebas a nuestro checker en un mismo cambio. La primera comprueba adónde apuntan los enlaces relativos a `.md` en las páginas de los bundles escritos a mano. La segunda comprueba toda cadena con forma de ruta de página que se encuentre en el entorno del bundle: configuración, scripts, reglas y archivos de instrucciones.

La segunda prueba funciona así:

- **Busca las cadenas con un patrón construido a partir de los directorios de los propios bundles.** El patrón es el prefijo de ruta de cada bundle, seguido de una ruta que termina en `.md`.
- **Lee solo lo que se refiere a esta copia local.** Una cadena cuenta si su prefijo está vacío, es una ruta absoluta a la copia local, el nombre de la propia copia o `./`, y si no pasa por un directorio que contiene un clon de otro repositorio.
- **Se comprueba contra los archivos que rastrea git, no contra el disco.** Una página que existe solo en un clon ignorado, o solo en un archivo de trabajo, no cuenta.
- **Omite las plantillas.** Una cadena con `*`, `<` o `{` es un marcador de posición, no una ruta.
- **Cada excepción va en una tabla con su motivo.** La tabla omite archivos de origen enteros, como los datos de prueba que contienen rutas inventadas, y algunos nombres de destino, como los números de marcador de posición. Una entrada con el motivo vacío falla al cargar la configuración.
- **Imprime la línea que hay que corregir.** El mensaje nombra el archivo, la ruta y «not found as a tracked file».

```text
error broken-path-string
  scripts/report.sh: docs/guides/restore.md is not found as a tracked file
  settings/jobs.json: docs/rules/naming.md is not found as a tracked file
```

(Salida inventada; la forma es la misma que la nuestra.)

## Qué hicimos con las falsas alarmas

La primera ejecución encontró 6 lugares. Los corregimos en un commit, y leyendo el diff se ve qué eran. Cada corrección fue un cambio de redacción de una línea. Algunas cambiaron una frase que nombraba un archivo de un repositorio distinto, que el patrón leía como una ruta de este. Las demás sustituyeron por un marcador de posición una ruta de ejemplo que parecía real. En ese diff no encontramos ningún cambio que reparase un puntero a una página que no existía, aunque no comprobamos cómo contaba el mensaje del commit los hallazgos «reales».

Eso marcó nuestra regla: una frase que nombra un archivo de otro repositorio no empieza por el prefijo del bundle. Usa el nombre del repositorio en la frase, o la ruta bajo el directorio donde está su clon. Escrito así, se evita la falsa alarma y no hace falta una entrada en la tabla de excepciones.

Al renombrar un archivo, la comprobación enumera ahora las cadenas que hay que cambiar, y se cambian en el mismo commit.

## Qué costó y cuándo no conviene hacerlo

- **Una regla sobre cómo escribir las rutas.** Quienes escriben scripts y reglas tienen que seguir la convención para los archivos de otros repositorios, o añaden excepciones.
- **Una tabla de excepciones que mantener.** Cada entrada necesita un motivo, y conviene avisar de una entrada cuyo objeto ya no existe. Véase [Guardar en una tabla de exclusiones, con motivos, el Markdown que no admite frontmatter](../adopt/exclusions-need-reasons.md).
- **Solo encuentra rutas escritas enteras.** Una ruta armada con trozos en el código no coincide con el patrón, así que pasa.
- **Si nada fuera del bundle nombra las páginas, no hay nada que encontrar.** [Conservar los nombres y las ubicaciones de los archivos al migrar](../adopt/keep-paths-stable.md) describe cómo contar lo que apunta a las páginas.

## Cómo lo sabemos

Nivel de evidencia: `experienced`. La comprobación se añadió en un commit y encontró 6 lugares en su primera ejecución. Leímos el diff de las correcciones y encontramos cambios de redacción. No volvimos a ejecutar la comprobación al escribir esta página, así que no tenemos una medición de su tiempo ni un recuento posterior de hallazgos. El resto sale de leer el código, la configuración y la regla que describe la convención.
