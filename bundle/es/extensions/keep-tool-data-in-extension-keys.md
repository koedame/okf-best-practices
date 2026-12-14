---
type: Practice
title: "Los valores de herramienta bajo claves simples que definió una versión posterior de la especificación provocaron una advertencia del validador 4 veces de 4, y bajo claves x-, 0 de 4; unos 620 bloques de frontmatter ajenos a OKF no tenían ninguna de esas claves"
description: Guardar los datos de una herramienta en claves x-<producer>- y usar las claves estándar solo para lo que significan en la especificación. Así cualquier consumidor de OKF puede leer las páginas, y ninguna versión futura de la especificación puede chocar con las claves propias. En copias, el significado de una versión posterior se impuso a las claves simples; en archivos reales de otras herramientas, todavía no hemos encontrado ninguna colisión así.
tags: [extensions, frontmatter, tools]
x-okfbp-nav-title: "Datos de herramienta bajo claves x-"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/keep-tool-data-in-extension-keys.md
x-okfbp-source-sha256: "17ca46df6b4874690ff642278636326f7577d0c2cbfcadcfc89a836051f82d69"
---

# Los valores de herramienta bajo claves simples que definió una versión posterior de la especificación provocaron una advertencia del validador 4 veces de 4, y bajo claves x-, 0 de 4; unos 620 bloques de frontmatter ajenos a OKF no tenían ninguna de esas claves

Si una herramienta escribe sus propios datos en el frontmatter, conviene ponerlos todos bajo claves `x-<producer>-`. Las claves estándar se usan solo con el significado que les da la especificación. Un consumidor que nunca haya oído hablar de la herramienta puede entonces leer todas las páginas, y las claves propias no pueden chocar con una versión futura de la especificación. Ese consejo se razona a partir de la especificación. Lo que medimos es qué hace un validador con una clave simple que definió una versión posterior, y con qué frecuencia aparecían claves así en archivos reales.

## Qué garantiza la especificación

Tres reglas hacen que esto sea seguro (todas de [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)):

- «Future OKF versions will not define keys that start with `x-`.» (Las versiones futuras de OKF no definirán claves que empiecen por `x-`.) Los productores DEBERÍAN nombrar sus propias claves `x-<producer>-<name>` (§4.1).
- Los consumidores NO DEBEN rechazar un concepto por una clave que no conozcan (§4.1, §11).
- Un productor que modifica un archivo existente DEBE conservar las claves que no conoce (§4.1).

Una clave sin `x-` no tiene la primera garantía. Si hoy se inventa `owner:` o `links:`, una versión posterior puede definir el mismo nombre con otro significado, y entonces las páginas dirán algo que no se pretendía.

## Qué hicimos

Nuestra herramienta de trazabilidad escribe mucho frontmatter: enlaces entre documentos con un tipo de relación, la huella digital de cada documento enlazado en el momento de su última comprobación, las rutas de código que describe un documento y la versión de la forma de documento de la herramienta. Su interfaz lista unas pocas decenas de claves, y todas empiezan por el prefijo de la herramienta. Aparte de eso, solo añade un comentario marcador en el cuerpo.

De las claves estándar, escribe solo cuatro, y solo con su significado en la especificación: `generated`, `verified`, `status` y `superseded_by` (§5.2, §5.4).

```yaml
---
type: Module
title: Export pipeline
description: Turns stored records into the nightly export files.
status: stable
generated:
  by: team:acme
x-acme-paths: [src/export/]
x-acme-relations:
  - type: implements
    target: REQ-0012
    checked_fingerprint: 9b2e41c07d5a3f18
x-acme-fingerprint: 4c7d0e9a12b3f655
x-acme-shape-version: "3"
---
```

Dividimos las claves de la herramienta en dos grupos y dejamos la división por escrito:

- **Claves que escribe una persona**: el tipo de relación, el destino, la ruta de código. Una persona las edita a mano.
- **Claves que escribe la herramienta**: las huellas digitales, la huella digital comprobada de cada destino, `generated`, `verified`. Nadie las edita a mano; la herramienta las reescribe cuando se confirma algo.

Esa división no está en la especificación. Existe para que un revisor pueda saber, a partir de un diff, si una persona cambió el significado o si una herramienta registró una comprobación.

## Un contraste en el mismo repositorio

No todas nuestras páginas siguen esta regla. Una biblioteca de unas 1000 fichas de referencia usa claves simples como `id` y `name`, escritas antes de que adoptáramos OKF y leídas por un script propio. El validador oficial notifica un hallazgo informativo por ficha, unos 1000 en total, que abarcan unos 7300 usos de claves simples. Las dejamos, porque reescribir el frontmatter de las fichas no valía el riesgo para el script que las lee ([Añadir las claves de OKF sobre el frontmatter que ya existe](../frontmatter/add-keys-without-breaking-existing-ones.md)). Son OKF válido, pero también son justo las claves con las que podría chocar una versión futura.

## Qué cuesta y cuándo no conviene hacerlo

- Las claves se alargan. `x-acme-relations` es menos agradable de teclear que `relations`.
- Las herramientas genéricas ven las claves propias pero no las entienden. Un visor que dibuje el grafo del bundle no dibujará una arista a partir de `x-acme-relations`. Si una relación importa a lectores que no ejecutan la herramienta, conviene ponerla también en el cuerpo como un enlace corriente; véase [Las herramientas genéricas ignoran las claves de extensión](../limits/generic-tools-ignore-your-extensions.md).
- Sigue haciendo falta elegir bien el nombre del productor; véase [Renombrar un prefijo de extensión obliga a reescribir todas las páginas y todas las herramientas](choose-your-prefix-early.md).

Si una clave estándar ya significa lo que se quiere, conviene usarla en lugar de inventar una extensión. No se debe escribir `x-acme-deprecated: true` cuando existe `status: deprecated` (§5.4).

Si ya hay frontmatter con claves simples que leen otros scripts, no hace falta renombrarlas para adoptar OKF. Conviene dejarlas y usar `x-` para todo lo nuevo.

## Cómo lo sabemos

Nivel de evidencia: `measured` para la afirmación del título. Los recuentos de colisiones y las ejecuciones del validador que se describen a continuación son lo que da el título. El consejo en sí es un argumento a partir de la especificación: diseñamos nuestra herramienta así desde el principio, así que no tenemos un «antes» con el que comparar. El número de claves sale de la lista de nuestra interfaz.

Las cifras de las fichas de referencia están medidas: ejecutamos una vez el validador oficial sobre todos los bundles que mantenemos. Los bundles que escribe nuestra herramienta, unas 3400 páginas, no produjeron ningún hallazgo por claves simples. Las fichas produjeron un hallazgo cada una, unos 1000, por unos 7300 usos de 8 nombres de clave simples. Ninguno de esos nombres es una clave de primer nivel que la especificación defina hoy, aunque uno, `id`, ya se usa dentro de las entradas de `sources` (OKF v0.3 §5.1). Eso muestra el estado de nuestros bundles, no la afirmación central, que trata de lo que puede hacer una versión futura.

También reprodujimos el historial de la especificación sobre nuestros archivos. Dos subidas de versión añadieron 12 claves de primer nivel, como `status`, `generated`, `verified` y `sources`. Tomamos unos 400 bloques de frontmatter que no son páginas OKF: archivos de dependencias de terceros y archivos que escribimos sin una herramienta de OKF, como definiciones de agentes y páginas del sitio. Ninguno usaba una clave simple con alguno de esos 12 nombres. Tampoco ninguno de los unos 40 nombres de clave que usa nuestra herramienta, una vez quitado su prefijo. Así que, en nuestros archivos, la colisión de la que protege la regla todavía no se habría producido. Después ampliamos la reproducción a todos los archivos Markdown que los paquetes de software de otras personas habían dejado en una máquina: unos 2700 archivos, unos 220 de ellos con frontmatter. Ninguno usaba tampoco una clave simple con alguno de los 12 nombres. Esos bloques son sobre todo plantillas de incidencias, páginas de manual y definiciones de agentes, una mezcla poco variada.

Lo que haría una colisión lo comprobamos en copias, con una ejecución cada vez. Pusimos cuatro valores de herramienta bajo claves simples que la especificación definió más tarde, como `status: checked` y `verified: true`. El validador oficial leyó cada uno con el significado que le da la especificación y advirtió que un consumidor lo ignoraría o trataría la página como no vigente: 4 de 4. Los mismos cuatro valores bajo claves `x-` no provocaron ninguna advertencia, ni tampoco una quinta clave cuyo nombre no define la especificación: 0 de 5. Eran valores inventados por nosotros, no colisiones que hubieran ocurrido. Así que el mecanismo es real, y en los archivos que pudimos contar no se ha activado. Esos archivos son una muestra estrecha. Para medir con qué frecuencia ocurre, contaríamos las claves simples con esos 12 nombres en el frontmatter de unos 1000 sitios de documentación públicos y registros de decisión, donde `status` y `sources` son habituales, y comprobaríamos que el validador las interpreta mal.
