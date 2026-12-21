---
type: Policy
title: "OKF Best Practices privacy: what this website records"
description: "Privacy of the OKF Best Practices site: what it records about you, which is nothing of its own, and what the hosting provider handles when it serves a page."
x-okfbp-nav-title: "Privacy"
tags: [privacy, policy]
---
# OKF Best Practices privacy: what this website records

This website does not track you.

- **No analytics.** There is no analytics or advertising code, and no tracking pixel.
- **No cookies.** The pages set no cookies.
- **No requests to other sites.** Fonts, styles and scripts are served from this site. Reading a page does not contact any other server.
- **The theme choice stays in your browser.** If you switch between the light and dark theme, the choice is saved in your browser's local storage under the key `okfbp-theme`. It is never sent anywhere. Clearing your site data removes it.

## Hosting

The site is served by [Cloudflare](https://www.cloudflare.com/). To deliver a page, Cloudflare receives the request, including your IP address, the address of the page, and the browser information your browser sends. Cloudflare keeps access logs of these requests and handles them under the [Cloudflare privacy policy](https://www.cloudflare.com/privacypolicy/).

The MCP endpoint at `/mcp`, which programs can use to read the guide, is answered by a small program that also runs on Cloudflare. To limit how often one client can call it, it counts requests per IP address with Cloudflare's rate limiting; that count is held by Cloudflare, not by us. The endpoint does not store what you ask for.

## Links to other sites

Pages link to other sites, such as the OKF specification and the source repository on GitHub. Those sites have their own privacy policies, which apply once you follow a link.
