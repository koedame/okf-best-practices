---
type: Practice
title: "Los 20 defectos y daños aceptados que encontramos tenían motivo, fecha y nombre; ninguno nombraba a una persona, y 5 de los 9 defectos eran documentos corregidos"
description: "Un defecto o daño que se deja sin corregir necesita un registro de por qué, cuándo y quién lo decidió. Usamos una línea: accepted, motivo, fecha, quién. En nuestros bundles y en nuestro repositorio principal, los 20 defectos y daños aceptados llevan las tres partes, pero ningún nombre es el de una persona, y 5 de los 9 defectos aceptados registran un documento corregido, no un defecto que se dejó sin corregir."
tags: [people, defects, decisions, release]
x-okfbp-nav-title: "Los riesgos aceptados son decisiones"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/accepted-risks-are-decisions.md
x-okfbp-source-sha256: "1118b408fffaeb94f53b3a4eafd71a1481009abf5473178284cd6d8391c74018"
---

# Los 20 defectos y daños aceptados que encontramos tenían motivo, fecha y nombre; ninguno nombraba a una persona, y 5 de los 9 defectos eran documentos corregidos

No todos los defectos se corrigen. Cuando se deja uno sin corregir a propósito, conviene registrarlo como una decisión: por qué se dejó, qué día y quién lo decidió. Un defecto que solo queda abierto no se distingue de uno que nadie ha visto.

Medimos cómo se lleva ese registro en la práctica: contamos una vez todos los defectos y daños aceptados que tenemos. Si registrar la decisión lleva a elegir mejor es experiencia y razonamiento nuestros, sin medir.

## Qué medimos

Leímos todos los registros de defectos y daños de nuestros bundles de proyecto, que son unos 20, y de los análisis de daños de nuestro repositorio principal.

| Registro | Dónde | Total | Aceptados | Con motivo, fecha y nombre | El nombre es el de una persona |
|---|---|---|---|---|---|
| Defectos | un bundle, de unos 210 documentos | 27 | 9 | 9 | 0 |
| Daños | dos bundles | 44 | 3 | 3 | 0 |
| Daños | tres análisis de nuestro repositorio principal | 34 | 8 | 8 | 0 |
| Todos | | 105 | 20 | 20 | 0 |

Los nombres son el de un modelo, el del equipo o una descripción como «decidido en la primera publicación pública». Los 11 daños aceptados llevan todos el nombre del equipo. De los 9 defectos aceptados, 4 se aceptaron el día de la primera publicación pública del bundle. Los otros 5 se aceptaron más tarde, y cada uno registra que se corrigió un documento para que coincidiera con el código.

También rompimos la línea en una copia de un bundle. Sin el motivo, sin la fecha o sin el nombre, el checker avisó cada vez; con un nombre que no es el de una persona, no dijo nada.

## Qué ocurrió

Nuestra herramienta guarda los defectos y los daños como páginas. Un defecto tiene un resultado: corregido o aceptado. Un daño es una forma en que el producto puede perjudicar a alguien o a algo, que se encuentra con un análisis de peligros o de amenazas, y tiene un resultado parecido. Un defecto sin corregir se ve igual que uno que nadie ha atendido, así que quien lo lea después no puede distinguir una decisión deliberada de un descuido.

## Qué hicimos (experiencia, sin medir)

**Una línea para el resultado.** Un defecto que no se corrige lleva `accepted: <motivo> (<fecha>, <quién>)`. Un daño lleva las mismas tres partes después de `accepted:`. Un checker avisa cuando falta el motivo, la fecha o el nombre, una vez para los defectos y otra para los daños. No comprueba que el nombre sea el de una persona.

```yaml
x-acme-resolution:
  state: accepted
  accepted: "The error appears only for inputs beyond the documented size, and the limit is by design (<date>, <who decided>)"
  found: { by: "agent/independent-review", at: "<date>", severity: low }
```

**La gravedad según la consecuencia, no según el humor del autor.** La fijamos por lo que se rompió:

| Gravedad | Qué se rompió |
|---|---|
| critical | Se perdieron datos, o hubo una exposición de seguridad o legal |
| high | El uso principal no funciona y no hay solución alternativa |
| medium | Hay una solución alternativa |
| low | El aspecto o la redacción |

Cuando un defecto no indica gravedad, toma la del requisito al que afecta.

**Solo cuatro cosas impiden una publicación.** Un requisito sin verificar, un defecto abierto con la gravedad que bloquea o una superior, un indicador por debajo de su umbral y cualquier otro error. Las advertencias y los valores de referencia no la impiden.

**Las advertencias que no se corrigieron no son riesgos aceptados.** Una advertencia que no bloquea no se marca ni como corregida ni como aceptada. El informe de estado enumera esas advertencias por separado, como candidatas a los límites conocidos de una publicación. Una decisión de diseño que enumera algo como no comprobado también recibe una advertencia, salvo que diga que se comprobó, o por qué no se hizo y cuándo volver a mirarlo.

## Qué costó y dónde se quedó corto

- **Del nombre solo se comprueba que esté.** El checker avisa cuando falta el nombre, pero cualquier texto vale: «decidido en la publicación» cuenta como nombre. Ninguno de los 20 registros aceptados nombra a una persona con un actor `human:`.
- **El estado se usa para otras cosas.** De los 9 defectos aceptados, solo 4 son defectos que se dejaron sin corregir. Los otros 5 registran que el documento se corrigió para que coincidiera con el código, lo que se parece más a una corrección que a un riesgo aceptado. Quien cuente los riesgos aceptados contará de más.
- **Aceptar es rápido, así que puede servir para evitar corregir.** El registro hace visible la decisión; no la hace correcta.
- **Un registro más por defecto.** Si nunca se deja un defecto abierto, el formato no hace falta.

En un bundle de otro proyecto, 3 de los 8 daños registrados están aceptados, cada uno con su motivo, por ejemplo mantener una credencial de larga duración hasta que el servicio admita una de corta duración, y comprobarlo con una periodicidad fija. No exigimos que el nombre sea el de una persona. Si importa, conviene configurar el checker para que exija un actor `human:`.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título: todos los registros de defectos y daños de nuestros bundles de proyecto y de los análisis de daños de nuestro repositorio principal, contados una vez con un script y leyendo cada línea aceptada. Son los registros de un equipo, la mayoría escritos con un agente LLM. No medimos si registrar la decisión cambia cuántos defectos se corrigen, ni la calidad del producto. En otros casos las cifras pueden ser distintas.

Véanse también [Anotar lo que no se verificó](write-down-what-you-did-not-verify.md), que aplica la misma idea a las decisiones en general, y [Mostrar antes que bloquear](visibility-over-enforcement.md), para saber por qué las advertencias no bloquean.
