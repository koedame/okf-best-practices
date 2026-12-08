---
type: Practice
title: Cuando se sustituye una decisión, conservar el registro antiguo y marcarlo
description: Eliminar o reescribir un registro de decisión antiguo hace perder el razonamiento que estaba vigente. Conservarlo, poner status en deprecated con superseded_by cuando se sustituye el registro entero, e indicar en una línea qué partes siguen vigentes cuando solo se sustituyen algunas.
tags: [decisions, status, lifecycle, people]
x-okfbp-nav-title: "Sustituir sin borrar"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/supersede-dont-delete.md
x-okfbp-source-sha256: "9802b00da772e324fe5e4ea1a4948486fbaab3351f499db0d6bf345ad70b3c04"
---

# Cuando se sustituye una decisión, conservar el registro antiguo y marcarlo

Una decisión nueva no borra la anterior. Las personas y los agentes seguirán encontrando el registro antiguo a través de enlaces, búsquedas y el historial, y necesitan saber de inmediato que ya no rige y dónde mirar en su lugar. Conservamos todos los registros de decisión sustituidos, los marcamos con el `status` y el `superseded_by` de la especificación y escribimos una línea que dice qué sigue vigente.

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

La misma idea vale para cualquier concepto, no solo para las decisiones. Al mover o eliminar un concepto, la especificación indica dejar un concepto obsoleto breve en la ruta antigua (OKF v0.3 §5.4), de modo que los enlaces que apuntan allí sigan llegando a un lugar que explica lo ocurrido.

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

Nivel de evidencia: `experienced`, con recuentos. Usamos las dos formas. Tenemos unos 220 registros de decisión: 14 están marcados con `status: deprecated`, 12 de ellos con un `superseded_by` que se resuelve a un archivo existente, y nunca se ha eliminado ninguno. Las cifras de citas de más arriba indican cuántas referencias habría roto una eliminación, no roturas que viéramos. Encontramos el error de ruta en `superseded_by` al ejecutar el validador oficial de la especificación sobre nuestros bundles: avisó en diez registros, y uno apuntaba a un archivo que no existía. No medimos si quien llega a un registro antiguo pasa después al nuevo. En otros casos las cifras pueden ser distintas.
