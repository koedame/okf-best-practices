---
type: Practice
title: Anotar como decisión, con un motivo, una fecha y un nombre, el defecto o daño que se decide no corregir
description: "Un defecto o daño que se deja sin corregir necesita un registro de por qué, cuándo y quién lo decidió. Usamos una línea: accepted, motivo, fecha, quién. Un checker avisa de un registro al que le falta el motivo o la fecha, pero no el nombre: los 7 defectos aceptados de nuestro bundle más grande tienen las dos cosas, y ninguno nombra a una persona."
tags: [people, defects, decisions, release]
x-okfbp-nav-title: "Los riesgos aceptados son decisiones"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/accepted-risks-are-decisions.md
x-okfbp-source-sha256: "9bab199b7cd0eed7f346e53b3db3d3b0915869abef66431579d2ee8107693970"
---

# Anotar como decisión, con un motivo, una fecha y un nombre, el defecto o daño que se decide no corregir

No todos los defectos se corrigen. Cuando se deja uno sin corregir a propósito, conviene registrarlo como una decisión: por qué se dejó, qué día y quién lo decidió. Un defecto que solo queda abierto no se distingue de uno que nadie ha visto.

## Qué pasó

Nuestra herramienta guarda los defectos y los daños como páginas. Un defecto tiene un resultado: corregido o aceptado. Un daño es una forma en que el producto puede perjudicar a alguien o a algo, que se encuentra con un análisis de peligros o de amenazas, y tiene un resultado parecido. Un defecto sin corregir se ve igual que uno que nadie ha atendido, así que quien lo lea después no puede distinguir una decisión deliberada de un descuido.

## Qué hicimos

**Una línea para el resultado.** Un defecto que no se corrige lleva `accepted: <motivo> (<fecha>, <quién>)`. Un daño lleva las mismas tres partes después de `accepted:`. Un checker avisa cuando falta el motivo o la fecha, una vez para los defectos y otra para los daños.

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

- **El nombre no se comprueba.** El checker considera completo un registro que tiene un motivo y una fecha. No mira el nombre. En nuestro bundle más grande, los 7 defectos aceptados tienen motivo y fecha. El nombre de cada uno es el de un agente, o una descripción como «decidido en la primera publicación pública». Ninguno nombra a una persona con un actor `human:`.
- **Aceptar es rápido, así que puede servir para evitar corregir.** El registro hace visible la decisión; no la hace correcta.
- **Un registro más por defecto.** Si nunca se deja un defecto abierto, el formato no hace falta.

En un bundle de otro proyecto, 3 de los 8 daños registrados están aceptados, cada uno con su motivo, por ejemplo mantener una credencial de larga duración hasta que el servicio admita una de corta duración, y comprobarlo con una periodicidad fija. No hemos resuelto la falta del nombre. Si importa, conviene configurar el checker para que lo exija.

## Cómo lo sabemos

Es `experienced`. En el bundle más grande, de unos 210 documentos, 7 de 25 defectos están aceptados: 4 el día de su primera publicación pública y 3 unos días después. El recuento sale de una búsqueda del estado accepted y de la lectura de cada registro. En el segundo bundle se aceptaron 3 de 8 daños, que leímos directamente. No medimos si registrar la decisión cambia cuántos defectos se corrigen, ni la calidad del producto. Las cifras de otros equipos pueden ser distintas.

Véanse también [Dar a cada registro de decisión una sección con lo que no se verificó](write-down-what-you-did-not-verify.md), que aplica la misma idea a las decisiones en general, y [Usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo](visibility-over-enforcement.md), para saber por qué las advertencias no bloquean.
