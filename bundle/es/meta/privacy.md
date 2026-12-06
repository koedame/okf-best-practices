---
type: Policy
title: Privacidad
description: Qué registra este sitio web sobre quien lo visita (por sí mismo, nada) y qué trata el proveedor de alojamiento al servir una página.
tags: [privacy, policy]
x-okfbp-translation-of: /meta/privacy.md
x-okfbp-source-sha256: "7652724d544b391d8d79cf1908ae978c4e96c1ed55f8915fa134161d23f30527"
---
# Privacidad

Este sitio web no rastrea a quien lo visita.

- **Sin analítica.** No hay código de analítica ni de publicidad, ni píxeles de seguimiento.
- **Sin cookies.** Las páginas no establecen cookies.
- **Sin solicitudes a otros sitios.** Las fuentes, los estilos y los scripts se sirven desde este sitio. Leer una página no conecta con ningún otro servidor.
- **La elección de tema se queda en el navegador.** Al cambiar entre el tema claro y el oscuro, la elección se guarda en el almacenamiento local del navegador con la clave `okfbp-theme`. Nunca se envía a ninguna parte. Al borrar los datos del sitio, se elimina.

## Alojamiento

El sitio lo sirve [Cloudflare](https://www.cloudflare.com/). Para entregar una página, Cloudflare recibe la solicitud, que incluye la dirección IP de quien visita, la dirección de la página y la información que envía el navegador. Cloudflare conserva registros de acceso de estas solicitudes y los trata según la [política de privacidad de Cloudflare](https://www.cloudflare.com/privacypolicy/).

El endpoint MCP en `/mcp`, que los programas pueden usar para leer la guía, lo atiende un pequeño programa que también se ejecuta en Cloudflare. Para limitar la frecuencia con la que un mismo cliente puede llamarlo, cuenta las solicitudes por dirección IP con la limitación de velocidad de Cloudflare; ese recuento lo guarda Cloudflare, no nosotros. El endpoint no guarda el contenido de las peticiones.

## Enlaces a otros sitios

Las páginas enlazan a otros sitios, como la especificación de OKF y el repositorio de código fuente en GitHub. Esos sitios tienen sus propias políticas de privacidad, que se aplican al seguir un enlace.
