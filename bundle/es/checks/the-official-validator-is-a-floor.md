---
type: Practice
title: "Pasar el validador oficial es el punto de partida"
description: "El validador oficial encontró conformes los 14 bundles y nos señaló 11 errores de enlace reales, que corregimos. Los problemas que de verdad nos costaron tiempo vinieron de reglas que la especificación deja a cada equipo, y esas necesitan comprobaciones propias."
tags: [checks, validation, conformance]
x-okfbp-nav-title: "El validador oficial como mínimo"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/the-official-validator-is-a-floor.md
x-okfbp-source-sha256: "2d51b7b6add8eb4aaf4e249cc02aa0b815a998ac8fb4f64d941a13d0e83f9b1f"
---

# Pasar el validador oficial es el punto de partida

Conviene ejecutar el validador oficial, corregir lo que encuentre y mantenerlo en verde. Después, cabe esperar que los problemas reales vengan de donde el validador no mira: las reglas que el equipo añadió a las de la especificación. En nuestros bundles, el validador hizo su trabajo y encontró errores reales. Todos los incidentes que nos costaron tiempo estaban en nuestras propias reglas.

## Qué comprueba el validador oficial

El validador que se distribuye con el repositorio de la especificación comprueba la conformidad tal como la define la especificación, e informa de otros hallazgos como advertencias y notas informativas. La definición de conformidad es deliberadamente mínima. Un bundle es conforme cuando el frontmatter de cada archivo `.md` se analiza como un mapa de YAML y los archivos reservados `index.md` y `log.md` siguen sus secciones ([OKF v0.3 §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). En un concepto, solo `type` es obligatorio (§4.1).

Es así a propósito. La especificación deja la mayoría de las decisiones a cada equipo: qué tipos existen, qué claves además de `type` son obligatorias, qué debe decir una descripción, cuándo se considera que una página está desactualizada.

## Qué ejecutamos y qué encontró

Ejecutamos el validador oficial sobre los 14 bundles.

- **Errores: 0.** Los 14 bundles eran conformes.
- **Hallazgos que corregimos: 11.**
  - 10 valores de `superseded_by` escritos como rutas desde la raíz del repositorio, que no se resuelven dentro del bundle. La especificación los resuelve desde el directorio de la página o desde la raíz del bundle con una `/` inicial (§6, §6.2). Uno de ellos apuntaba además a un nombre de archivo que no existía.
  - 1 enlace que solo funcionaba dentro de la interfaz web de otro sistema, no dentro del bundle.

  También añadimos la regla de `superseded_by` a nuestro propio checker, para que el error se detenga antes de que lo vea el validador.
- **Hallazgos que mantuvimos a propósito: unos 3000.** Cada clase es una decisión que dejamos escrita:

| Hallazgo | Aprox. | Dónde | Por qué lo mantuvimos |
|---|---|---|---|
| entrada de `sources` sin `resource` | 1500 | una biblioteca de fichas de referencia | el `sources` de las fichas tiene su propia forma, que lee su propio script |
| clave sin el prefijo `x-` (informativo) | 1100 | unas 1000 en las mismas fichas y el resto en otro bundle | reescribir su frontmatter no compensaba el riesgo |
| archivo `.md` que no es un concepto | 340 | plantillas, salida generada | listado en una tabla de exclusiones con sus razones; la especificación pide a los validadores que avisen (§3.2) |
| nota al pie sin la entrada correspondiente en `sources` | 17 | páginas de guía | notas al pie de Markdown corrientes; usamos `sources` solo en las páginas de diseño |

Más adelante ejecutamos un segundo validador, mantenido por la comunidad, sobre seis de los bundles. Los seis eran conformes; sus únicas advertencias se referían a los mismos archivos generados que ya habíamos excluido a propósito. Comprueba algunas cosas que nuestro checker no mira (un `stale_after` vencido, marcas de tiempo sin desfase horario, `tags` separados por comas); no encontró nada de eso en los bundles donde lo ejecutamos.

No añadimos el validador oficial como segunda barrera en nuestra canalización. Con cero errores y su única clase de hallazgos reales ya cubierta por nuestro checker, habría añadido una dependencia de una biblioteca de YAML y un segundo checker que mantener, sin que le quedara nada por detectar. Si vuelve a encontrar problemas reales, lo añadiremos.

Si se ejecutan ambos, conviene mantenerlos como pasos separados, para que un fallo diga si se incumplió la especificación o las reglas propias:

```yaml
# .ci/docs.yml (illustrative)
docs-conformance:          # the specification's rules
  run: python3 -I vendor/okf/validate.py docs/ --json
  on: [pull_request]
docs-house-rules:          # the rules your team added
  run: ./tools/check-bundle docs/
  on: [pull_request, push_to_main]
```

## De dónde venían de verdad los problemas

Los incidentes que nos costaron tiempo estaban todos en reglas que la especificación no tiene:

- Las páginas que describían archivos de configuración quedaron sin sellar y la rama principal estuvo en rojo 2 horas y 39 minutos ([Los cambios sin sello actualizado dejaron la rama principal en rojo durante 2 horas y 39 minutos](unstamped-changes-break-main.md)).
- Una regla que exigía que cada prueba estuviera enlazada a un diseño detuvo trabajo que no tenía nada que ver ([Una prueba sin enlazar no debe frenar el trabajo de todos](dont-block-unrelated-work.md)).
- Nuestra herramienta que reescribe el frontmatter rompió cuatro formas de YAML escritas a mano. Solo una prueba de ida y vuelta sobre bundles reales lo dejó al descubierto; la conformidad de la entrada no dice nada sobre lo que una herramienta hará con ella ([Conservar lo que no se tocó](../extensions/preserve-what-you-did-not-touch.md)).
- Un `type` copiado de una plantilla se quedó como `Template` ([El tipo de la plantilla que se queda atrás](../frontmatter/template-type-left-behind.md)).

Ninguno de estos casos es un fallo de conformidad. Un validador de la especificación no puede conocer la regla de sellos propia, el vocabulario de tipos propio ni la política de enlaces propia.

## Qué cuesta y cuándo no se aplica

Ejecutar el validador oficial exige un entorno de Python con una biblioteca de YAML. La primera ejecución obliga a tomar decisiones: para cada clase de advertencia, corregirla o mantenerla, y escribir el motivo donde lo encuentre la persona siguiente.

Si el equipo no añade reglas más allá de la especificación, el validador es toda la comprobación, y con eso basta.

Las reglas propias solo garantizan un mínimo allí donde tienen algo que comprobar. En doce bundles de proyecto pequeños (de 4 a 11 documentos cada uno), el validador oficial encontró conformes todos los bundles, y cada una de nuestras 12 reglas propias tenía 0 documentos a los que aplicarse, porque los bundles solo contenían notas y registros de seguridad. En seis de ellos, las dos comprobaciones siguieron en verde durante 8 días sin confirmar nada ([Cero documentos comprobados no es un «correcto»](zero-subjects-is-not-a-pass.md)). En otro bundle pequeño, una página llevaba un `status` fuera de los tres valores de la especificación (OKF v0.3 §5.4), y nuestro propio checker no informó de nada al respecto en aquel momento; desde entonces emite una advertencia ante esos valores.

## Cómo lo sabemos

Lo medimos: una ejecución del validador oficial sobre 14 bundles, más una ejecución de un validador de la comunidad sobre seis de ellos. Los recuentos anteriores proceden de esas ejecuciones, redondeados. La lista de incidentes sale de nuestros propios registros del mismo periodo. Más tarde ejecutamos el validador oficial y nuestro propio checker una vez cada uno sobre los doce bundles de proyecto pequeños: todos conformes, y un informe de estado que mostraba cada una de las 12 reglas propias en 0 de 0. Los bundles de cada equipo producirán advertencias distintas; conviene ejecutar el validador sobre los propios antes de decidir qué mantener.
