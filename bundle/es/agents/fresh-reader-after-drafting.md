---
type: Practice
title: "Un agente LLM que revisó sus propios borradores encontró los 60 errores que sus notas habían metido, tantos como un lector que no los había escrito"
description: "En un bundle, nuestro checker no informó de ningún error mientras unos lectores que no lo habían escrito registraban 226 hallazgos, 32 sobre a qué apuntan los ID y sobre valores compartidos. Por eso entregamos el conjunto terminado a un lector aparte. En una prueba de 15 pares, el autor que revisaba en la misma sesión también encontró todos los errores sembrados, tantos como el lector ajeno."
tags: [agents, review, drafting, defects]
x-okfbp-nav-title: "Lector ajeno tras redactar"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/fresh-reader-after-drafting.md
x-okfbp-source-sha256: "ba392084a05ae43051e5f3120c9301ff9ab0ed2bfb5533da5d1f333eb8cd7a88"
---

# Un agente LLM que revisó sus propios borradores encontró los 60 errores que sus notas habían metido, tantos como un lector que no los había escrito

Al terminar de escribir un conjunto de documentos, conviene dárselo a un lector que no lo escribió y que no sabe por qué dice lo que dice. El checker no puede hacer esa lectura.

**Lo que medimos no mostró que el autor se quedara corto:** en una prueba de 15 pares, un agente que revisó sus propios borradores encontró tantos errores como un lector aparte. El título da el resultado de esa prueba. La razón para usar un lector aparte se apoya en el bundle descrito más abajo y en un razonamiento.

## Qué ocurrió

Un checker mira la estructura: que el frontmatter se analice, que los enlaces se resuelvan, que cada ID exista. No mira a qué apunta un ID. Una página puede citar el requisito 14 para una afirmación que el requisito 14 nunca hace, y el enlace es válido. Dos páginas pueden dar el mismo límite como 30 y como 300, y cada página es válida. Un checker sin hallazgos deja las dos cosas como están.

Esperábamos que el autor tampoco las encontrara, porque el autor lee un enlace y ve lo que quiso escribir. La guía de nuestra herramienta para una primera auditoría de código existente dice lo mismo sobre volver a leer dos extremos que uno mismo escribió: no se encuentra nada. Nuestra prueba no lo confirmó; véase más abajo. La guía recomienda preferir las pruebas que existen de verdad y están vinculadas, y dejar el resto a un lector que no haya visto el historial.

## Qué hicimos

Cuando un borrador está terminado, y antes de pasarlo a la implementación, iniciamos otra sesión u otro agente y le damos los documentos sin revisar y los puntos de revisión estándar de la herramienta. Los puntos indican qué leer: si un ID apunta a un documento que dice lo que afirma la página que lo cita, si un valor compartido entre páginas coincide y si un valor copiado coincide con su fuente.

Tres reglas mantienen independiente la lectura.

- **El autor no escribe la petición.** Una petición escrita por el autor lleva los supuestos del autor. El lector recibe los puntos estándar y los documentos, y nada más. En una prueba pequeña esta regla no cambió nada (véase abajo); la mantenemos porque no cuesta nada.
- **El lector lee los documentos, no la conversación.** Si la respuesta solo está en la cabeza del autor, es una laguna de los documentos.
- **Los hallazgos se tratan según su tipo.** El hallazgo que el agente puede corregir, lo corrige. El hallazgo que toca lo que quiere una persona va a una pregunta abierta. Véase [Qué devuelven los agentes a una persona](agents-hand-back-intent-documents.md).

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

## Qué mostró una prueba

Hicimos que un agente escribiera las páginas y después las revisara. El autor recibió los títulos de 24 requisitos y sus propias notas, y escribió 12 páginas de diseño sin abrir los requisitos. Las notas contenían seis creencias erróneas: tres valores que no coinciden con un requisito, dos citas del requisito equivocado y un recuento que difería entre dos páginas. Después, el autor revisó sus páginas en la misma sesión, frente a las páginas completas de los requisitos y los puntos de revisión estándar. Otra sesión recibió las mismas páginas de requisitos, los mismos borradores y los mismos puntos, y nada más. Ejecutamos 15 pares así, después de 12 pares que sirvieron para ajustar la dificultad y no se contaron.

| Revisor | Errores encontrados en los borradores (de 60) | Pares en los que encontró más |
|---|---|---|
| El autor, en la misma sesión | 60 | 0 |
| Un lector que no los había escrito | 60 | 0 |

Las dos citas erróneas nunca llegaron a los borradores. Al ver los títulos de los requisitos, el autor citó el requisito correcto en los 30 casos y añadió una nota sobre la discrepancia. Los cuatro errores de valor llegaron a los borradores en todos los pares, y los dos revisores los encontraron todos. El autor planteó además otros 29 puntos y el lector, 18, casi todos pequeñas diferencias entre una página y la redacción de un requisito; esos no los puntuamos.

Así que, con esta configuración, la revisión del propio autor fue tan buena como la de un lector ajeno. La configuración era pequeña, la revisión se hizo justo después de redactar y los dos revisores tenían delante las páginas de los requisitos. El bundle de arriba tenía unos 140 documentos escritos a lo largo de muchas sesiones, y allí nadie comparó a los lectores con la revisión del propio autor.

## Cómo lo sabemos

Medido (`measured`), para la afirmación del título: 15 pares, puntuados por un script frente a una clave escrita antes de las ejecuciones, y revisados a ojo en tres pares. El consejo de usar un lector aparte sigue siendo experiencia y razonamiento, y otras dos partes se midieron antes.

**Lo que dijo el checker y lo que encontraron los lectores.** Volvimos al estado de un bundle, entonces de unos 140 documentos, justo antes de que unos lectores que no lo habían escrito leyeran el conjunto entero. Nuestro checker, ejecutado sobre ese estado, informó de 0 errores. Sus 69 advertencias trataban de pruebas aún no automatizadas y del desfase respecto al código o a las pruebas. Ninguna trataba de a qué apunta un ID ni de si los valores coinciden. Después, dos agentes lectores leyeron 95 de los documentos, unos 870 pares de documentos en total, y registraron 226 hallazgos sobre 64 documentos. 32 trataban de un ID que apuntaba a la página equivocada, de un valor compartido entre páginas o de un valor copiado. Ese mismo día se corrigieron 131 de los hallazgos sobre diseño y diseño de pruebas, y 28 hallazgos de una segunda lectura. Los registros no dicen cuántos hallazgos eran erróneos.

**Una prueba pequeña con defectos sembrados.** Escribimos un bundle de 16 archivos con seis defectos sembrados: tres ID que apuntaban a una página que no dice lo que afirma la página que la cita, y tres valores que no coincidían entre páginas. El validador oficial informó de 0 errores y 0 advertencias. Dimos el bundle a un agente lector cinco veces solo con los puntos de revisión estándar, y cinco veces con una petición en la voz del autor que repetía los supuestos erróneos del autor. En ambos casos encontró los 30 defectos sembrados. Así que, en esta prueba, el checker pasó por alto todos los defectos y un lector los encontró todos. La petición del autor no ocultó ninguno.

Una búsqueda puede encontrar algunos desacuerdos entre valores antes que un lector, si lee el cuerpo de las páginas y muestra la línea que coincidió. Aun así, pasa por alto un valor escrito con otras palabras. Véase [Buscar un valor en conflicto solo en el frontmatter pasa por alto los valores indicados en el cuerpo de las páginas](frontmatter-search-misses-conflicts-in-bodies.md).

En la prueba anterior, la petición solo decía venir del autor; la prueba de arriba comparó a un lector con el agente que escribió las páginas. Usó un solo modelo de agente con un nivel de razonamiento bajo y un conjunto sintético pequeño. No tenemos ningún recuento de los defectos que los lectores pasaron por alto en bundles reales. Una versión anterior de esta página citaba 25 defectos registrados como encontrados por lectores; eran defectos del producto de una revisión previa a una versión, no hallazgos de la lectura de documentos, así que ya no los usamos aquí. Las cifras de otros equipos pueden ser distintas.
