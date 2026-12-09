---
type: Practice
title: Sospechar de una página confirmada por última vez después del último cambio del código que describe
description: Un diseño escrito después del código no puede servir para comprobar el código, y un detector de contenido desactualizado no lo ve porque nada está desfasado. Conviene comparar la última confirmación de la página con el último cambio de su código, informar con la gravedad más baja y dejar que el autor la silencie con un motivo que caduca cuando la página se vuelve a confirmar.
tags: [staleness, after-the-fact, code, stamps]
x-okfbp-nav-title: "Documentos escritos después del código"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/spot-docs-written-after-the-code.md
x-okfbp-source-sha256: "f9bab416a79df79a2bd42c4bead1d9a654ad7ac77c3f7c4e860425de92106d28"
---

# Sospechar de una página confirmada por última vez después del último cambio del código que describe

Si una página de diseño se confirmó por última vez después de que cambiara el código que cubre, puede que se escribiera para ajustarse al código. Es lo contrario del contenido desactualizado, y es fácil pasarlo por alto. Lo señalamos con discreción y dejamos la decisión a una persona.

## Qué ocurrió

Una página de diseño debería servir de referencia para comprobar el código. Si el código entra primero y la página se escribe después para ajustarse a él, la página repite lo que hace el código. Ya no puede revelar que el código hace algo que el diseño nunca previó.

Los detectores de contenido desactualizado buscan la dirección contraria: una fuente que cambió después de la página. Una página escrita después de su código no tiene nada desfasado, así que pasa. Véase [El contenido desactualizado se puede detectar con el historial, sin hashes en el frontmatter](staleness-from-history.md).

## Qué hicimos

Cada página lleva un sello que registra cuándo se generó por última vez. La herramienta compara esa hora con el último commit del código que cubre la página.

```text
for each page P with a stamp and a list of code files:
    last_code = latest commit time over P's code files
    if P.stamp.time > last_code:
        report info  "written after the code" P
```

- **Es informativo.** El hallazgo aparece solo en el listado detallado y nunca bloquea. No quisimos detener el trabajo por una sospecha.
- **Una página sin código propio usa el código de las páginas de las que deriva.**
- **Algunas páginas quedan exentas:** los diseños de pruebas, las páginas marcadas como derivadas del código, las propuestas, las páginas obsoletas y las páginas cuyo código todavía no se ha confirmado con un commit.
- **El autor que lo hizo a propósito lo indica.** La página lleva un motivo y la hora del sello para el que se escribió.

```yaml
x-acme-after-code:
  reason: The code was a spike; this page is the design we are keeping.
  generated: "2027-01-10T10:00:00+09:00"
```

El motivo pertenece a un solo sello. Cuando la página vuelve a sellarse, `generated` ya no coincide y el hallazgo reaparece. Así el motivo es una afirmación sobre esta versión de la página y no se convierte en una exención permanente.

Cuando aparece el hallazgo, se lee la página como un diseño. Si el código hace algo que la página no dice, se corrige el código. Si el orden era intencionado, se escribe el motivo.

## Qué cuesta y cuándo no conviene hacerlo

- **Falsas sospechas.** Si el sello se mueve cuando alguien vuelve a confirmar una página, también puede adelantarse al código por motivos inocentes. Nuestra comprobación no distingue unos casos de otros.
- **No ve la intención.** La comparación solo determina el orden de dos marcas de tiempo y nada más.
- **Solo cubre el código.** Escribir los diseños de pruebas antes de la implementación es una regla que mantenemos como procedimiento; ninguna comprobación la hace cumplir.

## Cómo lo sabemos

Es `reasoned`. Decidimos esta regla. Ejecutamos la comprobación una vez en un bundle de unos 360 conceptos, y señaló una página. No verificamos si esa página se había escrito de verdad después de su código, así que no sabemos cuán precisa es la comprobación ni cuántos casos se le escapan. No tenemos pruebas de que las páginas escritas a posteriori produzcan peores diseños o más defectos.

Véase también [Declarar en cada página qué lado se corrige cuando no coincide con lo que describe](../trust/declare-which-side-gets-fixed.md).
