---
type: Pitfall
title: El visto bueno humano es autodeclarado, y quien escriba el comando lo deja registrado
description: Nuestra herramienta registra una revisión humana cuando el nombre tiene la forma correcta. No comprueba que el nombre sea el de una persona ni quién escribió el comando. Una comprobación opcional compara el autor del commit con una lista de correos, y está desactivada por defecto. Ninguno de nuestros bundles la activa.
tags: [trust, verification, actors, review]
x-okfbp-nav-title: "Visto bueno humano autodeclarado"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/human-claims-are-self-declared.md
x-okfbp-source-sha256: "8b73f1939e70b545094c6ce3bc062aa1d41736718a2a84ef98cece08549dd246"
---

# El visto bueno humano es autodeclarado, y quien escriba el comando lo deja registrado

Una línea `human:alex` en `verified` dice que alguien registró una revisión con ese nombre. No dice que Alex hiciera la revisión. Cualquier cosa que pueda ejecutar el comando puede escribirla, y una herramienta que la lea como prueba se equivocará. Conviene avisar desde el principio a quien lea el bundle de que el nivel es una afirmación.

## Qué ocurrió

Leímos cómo registra una revisión nuestra herramienta. El comando recibe el nombre de quien revisó y comprueba solo su forma: `human:<id>`, `team:<id>`, `process:<id>` o `<tool>/<version>`. No comprueba que un nombre `human:` pertenezca a una persona, ni quién ejecutó el comando. La propia guía de la herramienta dice que la revisión es autodeclarada por defecto y que eso basta mientras la práctica no esté en marcha.

Esto encaja con la especificación. Esta define los esquemas de actor y pide que el contenido que una persona escribió o confirmó use `human:` (OKF v0.3 §7). Califica los niveles de confianza de señales orientativas, no de control de acceso (OKF v0.3 §5.3). El formato registra una afirmación y no tiene nada con que contrastarla.

## Qué hicimos

Mantuvimos el comportamiento por defecto y añadimos una comprobación opcional para los bundles que necesiten más. Se indican los correos con los que hace commits cada persona y se activa la comprobación:

```yaml
identities:
  alex: [alex@example.com, alex@users.noreply.example.com]
checks:
  verify-author: error     # the default is "off"
```

Con la comprobación activada, el checker busca el commit que añadió por primera vez cada verificación `human:`, toma el correo del autor de ese commit y notifica la página cuando el correo no figura en la lista de la persona. Una revisión que aún no se ha confirmado en un commit no se compara.

Activarla cambia la forma de trabajar: una revisión debe registrarse en el commit de quien revisa. Si un agente ejecuta el comando y lo confirma con su propia identidad, el checker lo notifica.

**Lo que la comprobación no hace.** El correo del autor de un commit lo fija quien hace el commit, y no es una firma. La comprobación detecta a un agente que registra una revisión con el nombre de una persona en un commit propio, y el desliz de un id equivocado. No detiene a quien se lo proponga. Una prueba más sólida tiene que venir de fuera del formato, y no hemos probado ninguna.

## Qué cuesta y cuándo no conviene hacerlo

- **Configuración por persona.** Cada revisor necesita una lista de correos, que hay que mantener al día.
- **Una regla sobre quién hace el commit.** Las revisiones las deben confirmar sus autores. Los equipos que agrupan las revisiones en un solo commit verán avisos.
- **Puede hacer que el nivel parezca más sólido de lo que es.** Una comprobación superada dice que el correo coincidió, nada más.

En un equipo pequeño cuyos miembros hablan entre sí, conviene dejar la comprobación desactivada y decir que el nivel es autodeclarado. Conviene activarla cuando alguien ajeno al equipo vaya a fiarse del nivel.

## Cómo lo sabemos

Nivel de evidencia: `measured`. Ejecutamos el comando de revisión una vez con cada uno de 8 nombres, cada vez en un proyecto temporal nuevo en el que todos los commits venían del correo de un agente. Se aceptaron los 5 nombres con la forma `human:`, incluidos `human:ai-agent` y `human:12345`. El script de escaneo oficial calificó cada una de esas páginas como revisada por una persona, y el checker con la configuración por defecto no notificó ninguna. Se rechazaron los 3 nombres mal formados: `human:` sin id, un nombre sin prefijo y un nombre con un espacio. Se aceptó un nombre `team:`, y la página se quedó en «confirmado por una máquina».

Después activamos `verify-author: error` con una lista de correos para una persona. El checker notificó las 5 revisiones registradas en los commits del agente. Cuando el agente puso el correo de la persona en su propio commit, el checker no notificó nada y la página siguió revisada por una persona. Es una ejecución por caso en un proyecto sintético. No probamos las revisiones firmadas.

Cuando contamos por primera vez, unas 20 configuraciones de bundles no tenían `identities` ni `verify-author`, y las 25 verificaciones `human:` que encontramos, todas en un bundle, eran autodeclaradas. Un recuento posterior de 24 configuraciones siguió sin encontrar ningún bundle que active la comprobación, aunque ahora hay revisiones `human:` en varios bundles. No ejecutamos la comprobación sobre esas revisiones, así que no podemos decir cuántas coincidirían. No encontramos ningún caso de visto bueno equivocado o falso en el uso real, y no lo buscamos. Las cifras de otros equipos pueden ser distintas.

Véase [Registrar una confirmación humana solo cuando esa persona haya comprobado ese documento](../people/what-human-confirmation-means.md) para la regla que seguimos en su lugar, y [Un actor team nunca es una revisión humana](team-is-not-human.md) para los nombres que se quedan en «confirmado por una máquina».
