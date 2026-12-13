---
type: Practice
title: Cuando se sustituye una decisión, conservar el registro antiguo y marcarlo
description: Eliminar o reescribir un registro de decisión antiguo hace perder el razonamiento que estaba vigente. Conservarlo, poner status en deprecated con superseded_by cuando se sustituye el registro entero, e indicar en una línea qué partes siguen vigentes cuando solo se sustituyen algunas.
tags: [decisions, status, lifecycle, people]
x-okfbp-nav-title: "Sustituir sin borrar"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/supersede-dont-delete.md
x-okfbp-source-sha256: "d16e56a5ed98aa5e766baa715841602ca4aff5ec236cfc3e1b0da43317a50621"
---

# Cuando se sustituye una decisión, conservar el registro antiguo y marcarlo

Una decisión nueva no borra la anterior. Las personas y los agentes seguirán encontrando el registro antiguo a través de enlaces, búsquedas y el historial, y necesitan saber de inmediato que ya no rige y dónde mirar en su lugar. Conservamos todos los registros de decisión sustituidos, los marcamos con el `status` y el `superseded_by` de la especificación y escribimos una línea que dice qué sigue vigente.

Esta página se basa en mediciones. Dimos a lectores que eran modelos de lenguaje el mismo conjunto pequeño de registros de decisión en tres versiones. Cuando los registros antiguos se eliminaban o se reescribían, no se pudo responder ninguna de 12 preguntas sobre el razonamiento anterior. Cuando se conservaban, se pudieron responder las 12. Los lectores que llegaron a un registro antiguo por sí solo siguieron su decisión desfasada en 12 de 12 respuestas cuando no estaba marcado, y en ninguna cuando lo estaba.

## Qué ocurrió

Tenemos unos 220 registros de decisión. De ellos, 14 están marcados ahora como obsoletos, y otros 6 dicen en una línea que solo se sustituyó una parte de ellos. Dos casos ocurridos en unas pocas semanas ilustran las dos formas.

**Una sustitución parcial.** Un registro anterior contenía seis decisiones. La primera era «no pasar nuestros documentos a OKF». En menos de una semana, un registro nuevo revirtió esa única decisión, y las otras cinco, sobre cómo se detecta el contenido desactualizado, siguieron vigentes. Eliminar el registro anterior, o marcarlo entero como obsoleto, habría ocultado cinco decisiones vigentes.

**Una sustitución completa.** Un registro hacía que una comprobación bloqueara el final de una sesión de trabajo; unos días después lo sustituyó otro con el que la misma comprobación avisaba en lugar de bloquear (véase [usar las herramientas para mostrar los problemas antes de usarlas para bloquear el trabajo](visibility-over-enforcement.md)). Nada del registro antiguo seguía siendo aplicable.

## Qué hicimos

### Registro sustituido por completo: deprecated y superseded_by

La especificación da a `status` tres valores, `draft`, `stable` y `deprecated`, y `superseded_by` nombra una única ruta que sustituye a un concepto obsoleto (OKF v0.3 §5.4). Pusimos ambos en el registro antiguo y dejamos su cuerpo como estaba.

```yaml
---
type: Decision
title: "Block the end of a session until documents and code agree"
description: Replaced. The end-of-session check now notifies instead of blocking.
status: deprecated
superseded_by: 0058-warn-at-session-end.md
---
```

`superseded_by` es un campo de ruta. Una ruta sin `/` inicial se resuelve desde el directorio del archivo que la contiene; una con `/` inicial se resuelve desde la raíz del bundle (OKF v0.3 §6, §6.2). Conviene escribirla relativa al registro antiguo. Primero escribimos estas rutas desde la raíz del repositorio, que no es ninguna de las dos formas; el validador oficial avisó en diez de ellas, y una apuntaba a un archivo que no existía. Véase [superseded_by necesita rutas del bundle](../links/superseded-by-needs-bundle-paths.md).

### Registro sustituido en parte: indicar qué sigue vigente

`status` describe un concepto entero, así que no puede decir «la decisión 1 está sustituida, las decisiones 2 a 6 siguen vigentes». Por eso no marcamos el registro antiguo como obsoleto: escribimos una línea al principio de su sección de estado y actualizamos su `description` para que el índice también lo diga:

```markdown
## Status

Accepted. Decision 1 (do not move documents to OKF) is replaced by
[0047 Adopt OKF for documents](0047-adopt-the-format.md). Decisions 2 to 6 still stand.
```

El registro nuevo nombra, en su propia sección de estado, exactamente qué decisión anterior sustituye.

### Mover o eliminar un concepto

La misma idea vale para cualquier concepto, no solo para las decisiones. Al mover o eliminar un concepto, la especificación indica dejar un concepto obsoleto breve en la ruta antigua (OKF v0.3 §5.4), de modo que los enlaces que apuntan allí sigan llegando a un lugar que explica lo ocurrido. Una página breve es para cuando se mueve un concepto, porque el contenido sigue existiendo en la nueva ruta. Un concepto retirado conserva todo su cuerpo; véase [Retirar un concepto no es moverlo: conservar su definición y su historial](../agents/retiring-is-not-moving.md).

Los registros de pruebas siguen la misma idea. En un proyecto con un dispositivo físico, una corrección pretendía que el dispositivo fuera más fácil de encontrar en la red, y la prueba de antes y después en el dispositivo no mostró ninguna mejora. La ejecución quedó registrada como fallida y se conservó; se anotó la causa, se retiró la corrección y la ejecución superada de la versión siguiente se registró junto a la fallida. Quien lea los registros de pruebas ve qué se intentó, por qué falló y qué lo sustituyó. Véase [Registrar quién preparó, ejecutó y juzgó cada prueba en un dispositivo físico](../trust/record-who-judged-a-physical-test.md).

## Por qué no eliminar

- **El razonamiento sigue siendo legible.** El registro antiguo dice qué se sabía y qué se suponía cuando se decidió. Si además enumera lo que no se verificó, quien lo lee puede ver qué supuesto falló después (véase [dar a cada registro de decisión una sección con lo que no se verificó](write-down-what-you-did-not-verify.md)).
- **Los enlaces siguen funcionando.** Otras páginas, mensajes de commit e incidencias citan el registro antiguo por su número. Nuestros 14 registros obsoletos se citan por su número en unos 100 archivos más y en 27 mensajes de commit. Eliminarlos habría dejado todas esas referencias apuntando a algo que ya no existe.
- **Quien lee puede filtrar.** Un valor de estado que un consumidor no conoce no se trata como estable, y `deprecated` saca un concepto del conocimiento vigente (OKF v0.3 §5.4). Los agentes que respetan `status` omiten el registro antiguo salvo que se les pregunte por el historial.

## Qué cuesta y cuándo no conviene hacerlo

- **Más archivos.** Los registros sustituidos se acumulan en el índice. Sus descripciones deberían empezar por «Replaced» (sustituido) para que quien hojea el índice los pase por alto.
- **Las sustituciones parciales exigen cuidado.** La nota de una línea es fácil de olvidar y imposible de verificar para un checker. Conviene revisarla como parte de la decisión nueva.
- **Es fácil saltarse el marcado.** Algunos de nuestros registros retirados por completo solo lo dicen en su sección de estado y no tienen la clave `status`, así que una herramienta que filtra por `status` sigue tratándolos como vigentes. Fuera de los registros de decisión lo hicimos peor: desde que adoptamos el formato eliminamos unos diez conceptos más, como documentos de diseño de máquinas retiradas y sus pruebas, sin dejar una página obsoleta en la ruta antigua.
- **No sirve para borradores.** Un registro que nunca se aceptó puede eliminarse o reescribirse; nadie dependía de él.

## Cómo lo sabemos

Nivel de evidencia: `measured`, en un experimento con lectores, con recuentos de nuestros propios registros.

**El experimento con lectores.** Escribimos un conjunto pequeño de diez registros de decisión para una aplicación imaginaria de inspección de campo. Un registro elegía una base de datos y más tarde se sustituyó entero. Otro tomaba cuatro decisiones, y un registro posterior sustituyó solo la primera. Los dos registros nuevos decían qué sustituían, pero no repetían los motivos antiguos. Hicimos tres versiones del conjunto:

- **conservado y marcado:** el registro sustituido tenía `status: deprecated` y `superseded_by`; el registro sustituido en parte tenía la nota de una línea;
- **conservado sin marcar:** los dos registros antiguos se dejaron como estaban;
- **eliminado:** el registro sustituido se quitó, y la decisión sustituida se recortó del otro registro.

Un modelo de lenguaje respondió preguntas sobre cada versión, seis veces por versión. Las respuestas se puntuaron con claves fijas, escritas antes de las ejecuciones.

| Versión | Motivos anteriores encontrados (de 12) | Decisiones vigentes acertadas (de 12) | Solo el registro antiguo: se siguió la decisión desfasada (de 12) |
|---|---|---|---|
| Conservado y marcado | 12 | 12 | 0 |
| Conservado sin marcar | 12 | 12 | 12 |
| Eliminado | 0 (siempre «no consta») | 12 | 0 (nada que leer) |

Eliminar hizo perder los motivos cada vez; ningún lector se inventó uno. Reescribir rompió además una referencia: el registro nuevo seguía diciendo que sustituía la «decisión 1» del antiguo, que después del recorte apuntaba a otra decisión. En cinco de seis ejecuciones el lector ya no supo decir si esa otra decisión seguía vigente. Marcar solo importó para un lector que llegó al registro antiguo sin el resto. Un lector que leyó todo el conjunto encontró la sustitución a partir del registro nuevo, estuviera marcado el antiguo o no.

Es un solo conjunto pequeño y sintético, un solo modelo y seis ejecuciones por versión. No hicimos la prueba con lectores humanos.

**Nuestros propios registros.** Tenemos unos 220 registros de decisión: 14 están marcados con `status: deprecated`, 12 de ellos con un `superseded_by` que se resuelve a un archivo existente, y nunca se ha eliminado ninguno. Nuestros 14 registros obsoletos se citan por número en unos 100 archivos más y en 27 mensajes de commit; esas son las referencias que habría roto una eliminación, no roturas que viéramos. Encontramos el error de ruta en `superseded_by` al ejecutar el validador oficial de la especificación sobre nuestros bundles: avisó en diez registros, y uno apuntaba a un archivo que no existía. En otros casos las cifras pueden ser distintas.
