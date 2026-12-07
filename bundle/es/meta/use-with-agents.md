---
type: Playbook
title: Usar esta guía desde un agente
description: Conectar un agente a esta guía a través de su endpoint MCP de solo lectura, instalar su skill okf-best-practices como plugin o a mano, o leer la guía como llms.txt, como Markdown por página o como un archivo comprimido por idioma, con una configuración que se puede copiar.
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/use-with-agents.md
x-okfbp-source-sha256: "3b086435696c8990e9183b21b917a1c497886eae73235235bb64a49bbeaef97c"
---

# Usar esta guía desde un agente

Un agente puede leer esta guía de cuatro maneras: como servidor MCP, como skill instalada, como archivos Markdown sin más o como un archivo comprimido por idioma. Todas sirven el mismo texto que las páginas web. Conviene elegir la primera de la lista que admita el agente.

| Para | Usar |
|---|---|
| Que el agente consulte la guía mientras trabaja | El endpoint MCP |
| Que el agente siga unos pasos al crear o corregir un bundle | La skill |
| Un archivo o una página cada vez, sin configurar nada | `llms.txt` y las direcciones `.md` |
| La guía completa sin conexión, o en un índice de búsqueda propio | El archivo comprimido del idioma correspondiente |

La guía no es oficial. La [especificación de OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) es la fuente normativa y, cuando las dos no coinciden, prevalece la especificación.

## Conectarse al endpoint MCP

El endpoint es `https://okf-best-practices.koeda.me/mcp`. Usa el transporte Streamable HTTP, no requiere iniciar sesión, no mantiene estado de sesión y es de solo lectura.

En Claude Code:

```sh
claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp
```

La mayoría de los demás clientes admiten una entrada como esta en su archivo de configuración de MCP. El nombre del archivo y la clave de primer nivel dependen del cliente; conviene consultar su documentación.

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "type": "http",
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

Lo que ofrece el servidor:

| Nombre | Tipo | Qué hace |
|---|---|---|
| `search` | herramienta | Busca páginas por palabras, con filtros opcionales `lang`, `type` y `tag`. Devuelve títulos, direcciones y un extracto breve. |
| `get_page` | herramienta | Devuelve una página en Markdown, a partir de su ruta (`links/links-are-not-dependencies`) o de su dirección. |
| `list_pages` | herramienta | Enumera páginas, filtradas por `lang`, `type`, `tag` o sección. |
| cada página | recurso | Cada página es un recurso cuyo URI es su dirección `.md`. |
| `okf-best-practices` | skill | La skill descrita más abajo, ofrecida mediante la extensión skills de MCP con un resumen SHA-256 de cada archivo. |

El servidor admite tanto la revisión 2026-07-28 del protocolo como las revisiones de 2025, así que también se conectan los clientes más antiguos. Las solicitudes desde una misma dirección tienen un límite de frecuencia; un cliente que envía demasiadas recibe HTTP 429 y debe esperar antes de volver a intentarlo.

Para comprobar el endpoint sin un cliente:

```sh
curl -s https://okf-best-practices.koeda.me/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Instalar la skill

La skill `okf-best-practices` indica a un agente cómo crear, convertir, corregir y comprobar un bundle de OKF: qué reglas de versión se aplican, qué claves exigir, cómo escribir el índice y el registro de cambios, qué comprobar y qué no hacer nunca. Usa el formato [Agent Skills](https://agentskills.io/), así que cualquier agente que lea ese formato puede usarla. Cubre OKF v0.3. El texto de la skill está bajo la licencia Apache-2.0.

Como plugin de Claude Code, dentro de una sesión:

```text
/plugin marketplace add koedame/okf-best-practices
/plugin install koedame@okf-best-practices
```

o desde un shell:

```sh
claude plugin marketplace add koedame/okf-best-practices
claude plugin install koedame@okf-best-practices
```

Para instalarla a mano, se copia el directorio de la skill al lugar donde el agente busca las skills. En Claude Code es `.claude/skills/` dentro de un proyecto, o `~/.claude/skills/` para todos los proyectos:

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.claude/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.claude/skills/
```

Los mismos archivos están en este sitio, en `https://okf-best-practices.koeda.me/skills/okf-best-practices/`, empezando por `SKILL.md`.

Por MCP, un cliente que admita la extensión skills enumera la skill con `skills/list` y lee sus archivos como recursos, empezando por `skill://okf-best-practices/SKILL.md`. Conviene comprobar cada archivo con el resumen que figura en la lista antes de cargarlo.

## Comprobar un bundle

Ni el endpoint MCP ni la skill comprueban tu bundle, y la guía no incluye ningún verificador para instalar. El endpoint solo lee, así que tus archivos no salen de tu máquina. La skill contiene las reglas y los comandos que se pueden probar, no un programa. Lo que un bundle debe cumplir (sus valores de `type`, sus claves obligatorias) cambia de un proyecto a otro, así que cada proyecto o equipo construye su propio verificador pequeño.

El diseño y la especificación de ese verificador están en `references/checks.md` de la skill, en «Writing a checker of your own»: qué leer, la línea de salida, los códigos de salida y las pruebas. Como ejemplo que funciona, lee o copia y ajusta el directorio `tools/` del [repositorio de la guía](https://github.com/koedame/okf-best-practices). Está escrito en Node.js, atado a las reglas propias de esta guía, y no es una herramienta con soporte. Véase también [Hacer cumplir el formato con comprobaciones, no con una regla escrita](../checks/enforce-with-checks-not-prose.md).

## Leer el Markdown directamente

- [`/llms.txt`](https://okf-best-practices.koeda.me/llms.txt) enumera todas las páginas en inglés con una descripción de una línea, y enlaza el Markdown de cada página y el archivo comprimido de cada idioma.
- Cada página está también en Markdown en la misma dirección, con `.md` en lugar de la barra final. Esta página es `https://okf-best-practices.koeda.me/meta/use-with-agents.md`.
- El frontmatter de cada página es el frontmatter de OKF de este bundle, así que un agente ve los mismos `type`, `description` y `tags` que ve un checker.

```sh
curl -s https://okf-best-practices.koeda.me/links/links-are-not-dependencies.md
```

## Descargar la guía completa

Cada idioma es un archivo comprimido `.tar.gz` del bundle, con su `index.md`, su `log.md`, sus páginas y sus figuras:

| Idioma | Archivo comprimido |
|---|---|
| English | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz` |
| 日本語 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ja.tar.gz` |
| 简体中文 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-zh-hans.tar.gz` |
| Español | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-es.tar.gz` |
| 한국어 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ko.tar.gz` |

```sh
curl -sL https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz | tar xz
```

El archivo comprimido se extrae en `okf-best-practices-en/`, un bundle de OKF v0.3 que se puede leer con cualquier herramienta de OKF. El texto está bajo CC BY 4.0: hay que conservar la atribución si se copia en un índice propio.
