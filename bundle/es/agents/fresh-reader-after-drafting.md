---
type: Practice
title: Después de redactar, hacer que un lector que no escribió los documentos lea el conjunto entero
description: Un checker sin hallazgos no dice que un ID apunte a la página que debe, ni que dos páginas coincidan en un valor. Entregamos el conjunto terminado a otro agente, sin ninguna petición escrita por el autor. En un bundle de unos 210 documentos, esos lectores encontraron 24 de los 25 defectos registrados.
tags: [agents, review, drafting, defects]
x-okfbp-nav-title: "Lector ajeno tras redactar"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/fresh-reader-after-drafting.md
x-okfbp-source-sha256: "69612ee7a9cbe299093d70951242e8e4879e880502119a344f467d0003c74512"
---

# Después de redactar, hacer que un lector que no escribió los documentos lea el conjunto entero

Al terminar de escribir un conjunto de documentos, conviene dárselo a un lector que no lo escribió y que no sabe por qué dice lo que dice. El checker no puede hacer esa lectura, y quien lo escribió tampoco.

## Qué pasó

Un checker mira la estructura: que el frontmatter se analice, que los enlaces se resuelvan, que cada ID exista. No mira a qué apunta un ID. Una página puede citar el requisito 14 para una afirmación que el requisito 14 nunca hace, y el enlace es válido. Dos páginas pueden dar el mismo límite como 30 y como 300, y cada página es válida. Un checker sin hallazgos deja las dos cosas como están.

Tampoco las encuentra el autor. El autor lee un enlace y ve lo que quiso escribir. La guía de nuestra herramienta para una primera auditoría de código existente dice lo mismo sobre volver a leer dos extremos que uno mismo escribió: no se encuentra nada. Recomienda preferir las pruebas que existen de verdad y están vinculadas, y dejar el resto a un lector que no haya visto el historial.

## Qué hicimos

Cuando un borrador está terminado, y antes de pasarlo a la implementación, iniciamos otra sesión u otro agente y le damos los documentos sin revisar y los puntos de revisión estándar de la herramienta. Los puntos indican qué leer: si un ID apunta a un documento que dice lo que afirma la página que lo cita, si un valor compartido entre páginas coincide y si un valor copiado coincide con su fuente.

Tres reglas mantienen independiente la lectura.

- **El autor no escribe la petición.** Una petición escrita por el autor lleva los supuestos del autor. El lector recibe los puntos estándar y los documentos, y nada más.
- **El lector lee los documentos, no la conversación.** Si la respuesta solo está en la cabeza del autor, es una laguna de los documentos.
- **Los hallazgos se tratan según su tipo.** El hallazgo que el agente puede corregir, lo corrige. El hallazgo que toca lo que quiere una persona va a una pregunta abierta. Véase [Hacer que los agentes devuelvan a una persona las necesidades, los requisitos y los criterios de aceptación](agents-hand-back-intent-documents.md).

Cada defecto encontrado se registra dos veces: en el registro de revisión y como página de defecto con su resultado, corregido o aceptado, para que un lector posterior vea en qué quedó.

```yaml
x-acme-resolution:
  state: fixed             # or: accepted
  found:
    by: "agent/independent-review"
    at: "<date>"
    severity: low          # low or medium in this bundle
```

El informe indica hasta dónde llegó el lector. Un lector que leyó la mitad de los documentos lo dice, y no dice que los leyó todos.

## Qué cuesta y cuándo no conviene hacerlo

- **Una lectura ocupa una sesión entera.** Compara muchos pares de documentos. Conviene hacerla una vez terminado el borrador, no después de cada edición.
- **Los hallazgos pueden ser erróneos.** Cada uno exige una decisión: corregirlo, plantearlo o aceptarlo.
- **Un conjunto pequeño no lo necesita.** Para unas pocas páginas escritas hoy, leerlas mañana puede bastar.

## Cómo lo sabemos

Es `experienced`. En un bundle de unos 210 documentos hay 25 defectos registrados con quién los encontró. Un agente lector que no había escrito los documentos encontró 21 en un día. Un segundo agente lector encontró 3 más unos días después. Una persona encontró 1. De los 25, 18 se corrigieron y 7 se aceptaron, y 15 son de gravedad baja y 10 de gravedad media. Ninguno es más grave.

No registramos lo que informaba el checker antes de cada lectura, así que no podemos afirmar que no tuviera hallazgos y que los lectores aun así encontraran defectos. No tenemos ningún recuento de los defectos que un lector pasó por alto, ni una comparación con el mismo conjunto leído por su autor. Las cifras de otros equipos pueden ser distintas.
