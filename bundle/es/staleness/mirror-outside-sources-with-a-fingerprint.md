---
type: Practice
title: Reflejar una fuente externa con su huella digital y dejar que el checker avise cuando la fuente cambió
description: Tres de nuestros 23 bundles contienen 18 espejos de fuentes que no controlan. Cada espejo guarda la huella digital de la fuente tal como estaba al leerla, el checker la compara en cada ejecución y una fuente modificada aparece como una advertencia en el espejo, que se regenera y nunca se edita a mano.
tags: [staleness, fingerprints, external-sources, mirrors]
x-okfbp-nav-title: "Espejos de fuentes externas"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/mirror-outside-sources-with-a-fingerprint.md
x-okfbp-source-sha256: "c91233dacd654b3b4ca5e8987201cb7b20300da92d24d866e879d85cdc5d88c9"
---

# Reflejar una fuente externa con su huella digital y dejar que el checker avise cuando la fuente cambió

Cuando una página depende de algo que no se escribe en el propio proyecto, como un README, una licencia, una página de términos o una respuesta de API grabada, conviene añadir al bundle un espejo de esa fuente. Un espejo es una página que nombra la fuente y guarda su huella digital en el momento en que se leyó. Un checker compara en cada ejecución la huella guardada con la fuente. Si difieren, la razón la tiene la fuente y el espejo está desactualizado: se regenera el espejo, nunca se edita, y las páginas que dependen de él vuelven a revisión.

## Qué pasó

Mantenemos 23 bundles. Tres de ellos contienen espejos de fuentes externas, 18 en total: 8 en un bundle, 7 en otro y 3 en el tercero. Todas las fuentes son archivos de un repositorio: un README, una licencia, unos términos de uso, una guía de contribución, guías de usuario y respuestas de API grabadas que se usan como datos de prueba. Un espejo es una página de `type: External Reference`.

Quince de los 18 espejos no contienen texto de la fuente. El archivo fuente está en disco junto al bundle, así que el espejo es un puntero y una huella digital. Los otros tres incluyen además un resumen breve de la fuente.

El checker nos avisó dos veces de que una fuente había cambiado. La primera vez señaló dos espejos, uno de un conjunto de guías de usuario y otro de los README de unos packages. La segunda señaló un espejo, el de un archivo de licencia y política. En cada caso leímos el texto nuevo, regeneramos el espejo y guardamos la huella digital nueva. El cambio en cada espejo fue de dos líneas: la huella digital guardada y la marca de versión de la herramienta.

Sin un espejo, nada en el bundle habría indicado que la fuente había cambiado. Las páginas escritas a partir de la fuente habrían seguido pareciendo actuales.

## Qué hicimos

Cada espejo declara que su fuente es externa, apunta a ella y guarda su huella digital.

```yaml
---
type: External Reference
title: User guides in the public repository
description: Watches four guides in the public repository. The text is not copied here.
x-acme-origin: mirrored
sources:
  - id: configuration
    resource: https://git.example.com/acme/app/blob/main/docs/configuration.md
    x-acme-path: docs/configuration.md
    x-acme-seen: "sha256:b2ba3576a9214270"
  - id: migration
    resource: https://git.example.com/acme/app/tree/main/docs/migration
    x-acme-path: docs/migration
    x-acme-seen: "sha256:40131262acf657e7"
---
```

`sources` y su campo `resource` forman parte de la especificación (OKF v0.3 §5.1). La ruta, la huella digital y la declaración `x-acme-origin` son claves de extensión (OKF v0.3 §4.1). El checker hace esto en cada ejecución:

```text
for each source in page.sources:
    if source.path does not exist:
        report("source gone", page, source)
    current = fingerprint(read(source.path))     # CRLF converted to LF first
    if current != source.seen:
        report("source changed", page, source)
```

Cuatro costumbres mantienen esto en funcionamiento.

- **El espejo se genera.** Cuando una fuente cambia, se lee el cambio, se regenera el espejo y se guarda la huella digital nueva. No se retoca el espejo para que coincida. La declaración de origen indica qué lado tiene la razón; véase [Declarar en cada página qué lado se corrige cuando no coincide con lo que describe](../trust/declare-which-side-gets-fixed.md).
- **Una ruta puede nombrar una carpeta o un patrón.** Entonces añadir un archivo, borrar uno y modificar uno cuentan como cambio.
- **El hash se calcula después de convertir los finales de línea.** Así la misma versión extraída en dos sistemas operativos da la misma huella digital.
- **Las páginas que dependen de un espejo reciben una solicitud de nueva revisión cuando este cambia.** Enlazan al espejo como a cualquier otra página ascendente, de modo que un espejo actualizado inicia la revisión y no la da por terminada.

## Cuando la fuente no es un archivo legible

Las 18 fuentes que tenemos eran archivos de un repositorio. Para una fuente que no lo es hay tres caminos, en el orden en que los probaríamos.

1. **Guardar como archivo lo que se descargó y apuntar al archivo.** El checker compara el texto guardado con la huella digital almacenada, y una descarga programada actualiza el texto guardado.
2. **Obtener la huella digital fuera del checker.** Sirven un número de versión, una fecha de última actualización o un hash del cuerpo, siempre que el mismo valor esté disponible cada vez. Se entrega al checker una tabla que asocia la dirección de cada fuente con su huella digital actual. Una fuente sin huella digital se notifica como no seguida, de modo que nada queda sin vigilar sin un aviso.
3. **Fijar una fecha de revisión.** Para una fuente que no se puede descargar ni obtener su huella digital, como un archivo de diseño tras un inicio de sesión, `stale_after` (OKF v0.3 §5) hace que la página pida una revisión cuando pasa la fecha.

## Cuánto de la fuente conservar

Un espejo puede guardar tres cantidades de la fuente. La huella digital sola es lo habitual, y 15 de nuestros 18 espejos son de ese tipo. Junto con la ruta, basta para decir «esto cambió». Conviene añadir un resumen breve cuando los lectores necesitan los puntos principales sin abrir la fuente. Una copia completa del texto es para el caso en que no se puede acceder a la fuente durante una comprobación y se puede redistribuir el texto.

Conservar una copia mientras el original sigue existiendo va en contra de lo que recomienda la página [Mientras los originales sigan en su sitio, apuntar a los registros citados por número en lugar de copiarlos](../adopt/dont-copy-what-is-already-cited.md). Las dos situaciones se distinguen por quién más usa el identificador. Un registro de decisión que otros documentos citan por su número debe seguir siendo el único registro con ese número, o dos cosas comparten un mismo ID. Un espejo tiene un ID propio en el bundle y nunca toma el número de la fuente. Además, un espejo que conserva texto puede decir lo que el original decía cuando se leyó, algo que un puntero no puede hacer una vez que el original ha cambiado.

Conviene conservar texto de la fuente, y no solo su huella digital, cuando:

- no se puede descargar el original en cada comprobación,
- el original exige iniciar sesión,
- personas o agentes leen el bundle sin conexión,
- el original cambia sin aviso y hace falta saber qué versión se leyó.

## Qué costó y cuándo no conviene hacerlo

- **Una página por fuente y una actualización cada vez que cambia.** Ambas son pequeñas, pero no desaparecen.
- **Un hash sin normalizar señala cada byte.** Una fuente con marcas de tiempo o secciones generadas seguirá señalando cambios sin importancia. Conviene calcular la huella digital de las partes que importan; véase [Calcular la huella digital sobre el contenido normalizado, no sobre el archivo en bruto](../extensions/fingerprint-normalized-content.md).
- **Texto que no se puede conservar.** Hay que comprobar si se puede almacenar, y en un bundle público publicar, una copia del texto de otra persona. Si no se puede, se conservan la huella digital y un resumen propio.
- **Una fuente del mismo repositorio, bajo el mismo historial,** se puede seguir solo con el historial; véase [El contenido desactualizado se puede detectar con el historial, sin hashes en el frontmatter](staleness-from-history.md). 15 de nuestros 18 espejos apuntan a un repositorio distinto del que contiene el bundle, donde el historial del propio bundle no muestra el cambio.
- **Un espejo que el checker no puede leer no está al día.** Si la fuente falta o no se puede leer, hay que notificarlo. Véase [Cuando un checker no puede ejecutarse, la respuesta no es «correcto»](../checks/checkers-must-fail-closed.md).

## Cómo lo sabemos

Esto es `experienced`. Los recuentos salen de buscar en los 23 bundles las páginas que se declaran espejos. Las dos actualizaciones ocurrieron en un mismo bundle, y el historial de los cambios confirma las diferencias de dos líneas. No contamos cuántos de los 18 espejos dieron una alarma que no requería ninguna acción, y no sabemos con qué frecuencia cambian las fuentes.

Las 18 fuentes son archivos de un repositorio que el checker lee directamente. Todavía no lo hemos probado con una página web descargada, así que esta página no afirma nada sobre cómo se comporta en ese caso.
