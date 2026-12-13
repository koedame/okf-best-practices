---
type: Practice
title: "Comprobar las cadenas de ruta fuera del bundle, y no solo los enlaces de las páginas"
description: Los scripts, las reglas y los archivos de configuración apuntan a las páginas escribiendo su ruta como texto plano. Al renombrar 40 páginas en una copia, 59 de 112 referencias rotas eran cadenas de este tipo, que una comprobación solo de enlaces no ve. Nuestro checker las comprueba contra los archivos que git rastrea.
tags: [checks, links, paths]
x-okfbp-nav-title: "Cadenas de ruta fuera del bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/check-path-strings-outside-the-bundle.md
x-okfbp-source-sha256: "4977ee06c48a6381714203c8772125dacc556d90fda36fcc9fd69e3a71a0fa63"
---

# Comprobar las cadenas de ruta fuera del bundle, y no solo los enlaces de las páginas

A una página no apuntan solo los enlaces de Markdown de otras páginas. Los scripts, las reglas de agentes, los archivos de configuración y los archivos de instrucciones nombran las páginas por su ruta, en texto plano. Una comprobación que lea únicamente los enlaces relativos dentro del bundle no ve nada de esto. Conviene añadir una segunda comprobación que encuentre las cadenas de ruta fuera del bundle y compruebe adónde apuntan.

Esta página está medida. Renombramos páginas en una copia de nuestro repositorio y contamos qué referencias rotas vería una comprobación solo de enlaces, y reprodujimos la comprobación de rutas sobre instantáneas pasadas.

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

## Qué medimos

**Renombrar páginas en una copia.** Tomamos una copia desechable del repositorio, elegimos al azar 40 de las unas 620 páginas escritas a mano y las renombramos todas a la vez. Después ejecutamos nuestro checker tres veces y obtuvimos los mismos hallazgos cada vez. Antes de renombrarlas, no informaba de nada.

| Dónde estaba la referencia rota | Cantidad | La ve una comprobación solo de enlaces |
|---|---|---|
| Un enlace relativo en una página | 52 | sí |
| Una cadena de ruta en un archivo fuera del bundle: una regla, un hook, un archivo de configuración, un script | 35 | no |
| Una cadena de ruta en el texto de una página, no escrita como enlace | 24 | no |
| Una ruta relativa en un valor de `superseded_by` | 1 | depende de la comprobación |

Así que 59 de las 112 referencias rotas, el 53 %, eran cadenas de ruta. Cada página renombrada tenía al menos un enlace roto, porque todas figuran en un índice. Pero 16 de las 40 páginas, el 40 %, también se nombraban como texto plano en algún sitio, de 1 a 15 veces cada una. Para esas páginas, una comprobación solo de enlaces habría informado de algunas roturas y habría pasado por alto el resto.

**Reproducir la comprobación de rutas sobre el pasado.** Copiamos las reglas de coincidencia de la comprobación de rutas en un script corto, confirmamos que da los mismos hallazgos que el checker en una instantánea y lo ejecutamos sobre nueve instantáneas semanales de antes de que existiera la comprobación. Todas las instantáneas tenían entre 4 y 12 cadenas de ruta rotas. Después de que entrara la comprobación, la cifra bajó a 0 en dos días y se quedó ahí. Las 14 cadenas rotas distintas eran de tres tipos:

- 6 nombraban archivos que nunca existieron en este repositorio: frases sobre los archivos de otro repositorio y rutas de ejemplo.
- 7 nombraban una página que todavía no existía. Siete archivos apuntaron a ella durante unas cuatro semanas antes de que se escribiera.
- 1 era un script que siguió nombrando una página durante unas dos semanas después de que se borrara.

Ninguna de las 14 era un enlace, así que una comprobación solo de enlaces no habría informado de ninguna.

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

Nivel de evidencia: `measured`, en un repositorio. Renombramos 40 páginas elegidas al azar, aproximadamente una de cada dieciséis de las páginas escritas a mano, en una copia desechable, y ejecutamos el checker tres veces. 59 de las 112 referencias rotas, el 53 %, eran cadenas de ruta que una comprobación solo de enlaces no vería. También reprodujimos la comprobación de rutas, como un script que coincidía con el checker en una instantánea, sobre nueve instantáneas semanales de antes de que existiera la comprobación. Cada una contenía de 4 a 12 cadenas de ruta rotas.

La proporción depende de cómo se haga referencia a las páginas. En nuestro repositorio, las reglas y los archivos de instrucciones nombran páginas por su ruta a menudo, y dos páginas de entrada tenían cada una más de diez menciones así. Un repositorio cuyos scripts nunca nombren una página verá menos. Nuestro checker también omite algunos lugares a propósito, como los datos de prueba y los registros de decisión. En el repositorio entero, unos 350 archivos rastreados nombran alguna de las 40 rutas antiguas, sobre todo en otros bundles que esta comprobación no lee. Esa cifra cuenta menciones en lugares fuera del alcance de la comprobación, no roturas.

La primera ejecución de la comprobación encontró 6 lugares, y leímos el diff de las correcciones: cada una era un cambio de redacción de una línea. La reproducción muestra que al mismo tiempo existía una rotura real, el script que seguía nombrando una página borrada, y que se corrigió dos días después. No hemos medido cuánto tarda la comprobación, ni hemos contado cuántas veces una cadena de ruta rota confundió a un lector o a un agente.
