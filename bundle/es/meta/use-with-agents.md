---
type: Playbook
title: Usar esta guía desde un agente
description: Cómo conectar Claude Code, Codex, Gemini CLI, GitHub Copilot, Cursor, OpenCode, Windsurf, Claude Desktop o ChatGPT a esta guía mediante su endpoint MCP de solo lectura, cómo instalar su skill okf-best-practices y cómo leer la guía como llms.txt, como Markdown por página o como un archivo por idioma, con comandos que se pueden copiar.
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/use-with-agents.md
x-okfbp-source-sha256: "0d9a03d3efa0949017bc88ed3e456702b3160ac56ab9df74ee4a04cbfb5e572c"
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

Se añade al agente con el comando o el ajuste de la tabla. Ninguno necesita una clave ni un token.

| Agente | Comando o ajuste |
|---|---|
| Claude Code | `claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| Codex (CLI y extensión para IDE) | `codex mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| Gemini CLI | `gemini mcp add --scope user --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| GitHub Copilot CLI | `copilot mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| OpenCode | `opencode mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| GitHub Copilot en VS Code | Añadir la entrada `servers` de abajo a `.vscode/mcp.json` |
| Cursor | Añadir la entrada `mcpServers` de abajo a `~/.cursor/mcp.json` (todos los proyectos) o a `.cursor/mcp.json` (un proyecto) |
| Windsurf | Añadir la entrada `serverUrl` de abajo a `~/.codeium/windsurf/mcp_config.json` |
| Claude Desktop y claude.ai | Abrir Customize, después Connectors y después Add custom connector; introducir la URL y elegir No sign-in |
| ChatGPT | Abrir Plugins y después Add custom MCP server; introducir la URL y elegir No authentication. El plan y los ajustes del espacio de trabajo deciden si se puede añadir |

El servidor también está registrado en el MCP Registry oficial como `io.github.koedame/okf-best-practices`, para los clientes que buscan servidores allí.

Los comandos escriben las entradas siguientes en el archivo de ajustes del propio agente, así que también se puede pegar la entrada a mano. Gemini CLI escribe en el proyecto si no se indica `--scope user`, e ignora la entrada de un proyecto en una carpeta que no se ha marcado como de confianza.

Codex, `~/.codex/config.toml`:

```toml
[mcp_servers.okf-best-practices]
url = "https://okf-best-practices.koeda.me/mcp"
```

Gemini CLI, `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "url": "https://okf-best-practices.koeda.me/mcp",
      "type": "http"
    }
  }
}
```

GitHub Copilot en VS Code, `.vscode/mcp.json`. La clave de primer nivel es `servers`, no `mcpServers`:

```json
{
  "servers": {
    "okf-best-practices": {
      "type": "http",
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

Cursor, `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

Windsurf, `~/.codeium/windsurf/mcp_config.json`. Windsurf llama `serverUrl` a la clave de la dirección:

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "serverUrl": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

OpenCode, `opencode.jsonc` en un proyecto, o `~/.config/opencode/opencode.jsonc` para todos los proyectos:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "okf-best-practices": {
      "type": "remote",
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

Cualquier otro cliente que acepte un servidor remoto por su dirección necesita los mismos tres datos: la dirección, el transporte Streamable HTTP y que no hay autenticación. El nombre del archivo y la clave de la dirección cambian de un cliente a otro, así que conviene consultar su documentación.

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

Se elige la fila del agente. Todas las vías instalan el mismo directorio `skills/okf-best-practices/` de este repositorio.

| Agente | Instalación |
|---|---|
| Claude Code | `/plugin marketplace add koedame/okf-best-practices` y después `/plugin install koedame@okf-best-practices` |
| Codex (CLI y extensión para IDE) | `codex plugin marketplace add koedame/okf-best-practices` y después `codex plugin add okf-best-practices@koedame` |
| Gemini CLI | `gemini extensions install https://github.com/koedame/okf-best-practices` instala la skill y el servidor MCP a la vez |
| GitHub Copilot CLI | `copilot plugin marketplace add koedame/okf-best-practices` y después `copilot plugin install koedame@okf-best-practices` |
| Cualquier agente con la CLI de skills | `npx skills add koedame/okf-best-practices` y elegir los agentes |
| Claude Desktop y claude.ai | Comprimir el directorio `okf-best-practices` en un zip, abrir Customize, después Skills, y subir el zip |
| Cualquier otro agente | Copiar el directorio a mano, como se explica abajo |

Desde una terminal, la vía de Claude Code es `claude plugin marketplace add koedame/okf-best-practices` seguido de `claude plugin install koedame@okf-best-practices`.

Para instalarla a mano, se copia el directorio de la skill al lugar donde el agente busca las skills. El directorio `.agents/skills/` de un proyecto, o `~/.agents/skills/` para todos los proyectos, lo leen Codex, Gemini CLI, GitHub Copilot, Cursor, OpenCode y Windsurf. Claude Code lee `.claude/skills/` y `~/.claude/skills/`.

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.agents/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.agents/skills/
```

La skill funciona aunque se copie su directorio solo. Sus enlaces apuntan únicamente al interior del directorio o a páginas de esta guía por su dirección web.

Los mismos archivos están en este sitio, en `https://okf-best-practices.koeda.me/skills/okf-best-practices/`, empezando por `SKILL.md`.

Por MCP, un cliente que admita la extensión skills enumera la skill con `skills/list` y lee sus archivos como recursos, empezando por `skill://okf-best-practices/SKILL.md`. Conviene comprobar cada archivo con el resumen que figura en la lista antes de cargarlo.

## Comprobar un bundle

Ni el endpoint MCP ni la skill comprueban tu bundle, y la guía no incluye ningún verificador para instalar. El endpoint solo lee, así que tus archivos no salen de tu máquina. La skill contiene las reglas y los comandos que se pueden probar, no un programa. Lo que un bundle debe cumplir (sus valores de `type`, sus claves obligatorias) cambia de un proyecto a otro, así que cada proyecto o equipo construye su propio verificador pequeño.

El diseño y la especificación de ese verificador están en `references/checks.md` de la skill, en «Writing a checker of your own»: qué leer, la línea de salida, los códigos de salida y las pruebas. Como ejemplo que funciona, lee o copia y ajusta el directorio `tools/` del [repositorio de la guía](https://github.com/koedame/okf-best-practices). Está escrito en Node.js, atado a las reglas propias de esta guía, y no es una herramienta con soporte. Véase también [Hacer cumplir con una comprobación, no solo con prosa](../checks/enforce-with-checks-not-prose.md).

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
