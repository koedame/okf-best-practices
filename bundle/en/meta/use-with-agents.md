---
type: Playbook
title: "OKF with agents: use this guide from an agent"
description: "How to use the OKF guide from an AI agent. Connect Claude Code, Codex, Gemini CLI, GitHub Copilot, Cursor, OpenCode, Windsurf, Claude Desktop or ChatGPT through its read-only MCP endpoint, install its okf-best-practices skill, or read it as llms.txt, per-page Markdown or one archive per language, with commands you can copy."
x-okfbp-nav-title: "Use this guide from an agent"
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
---

# OKF with agents: use this guide from an agent

An agent can read this guide in four ways: as an MCP server, as an installed skill, as plain Markdown files, or as one
archive per language. All of them serve the same text as the web pages. Pick the first one your agent supports.

| You want | Use |
|---|---|
| The agent to look things up while it works | The MCP endpoint |
| The agent to follow steps when it builds or fixes a bundle | The skill |
| One file or one page at a time, with no setup | `llms.txt` and the `.md` addresses |
| The whole guide offline, or in your own search index | The archive for your language |

The guide is unofficial. The [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)
is the normative source, and where the two disagree, the specification wins.

## Connect to the MCP endpoint

The endpoint is `https://okf-best-practices.koeda.me/mcp`. It uses the Streamable HTTP transport, needs no sign-in,
keeps no session and only reads.

Add it to your agent with the command or setting in the table. None of them needs a key or a token.

| Agent | Command or setting |
|---|---|
| Claude Code | `claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| Codex (CLI and IDE extension) | `codex mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| Gemini CLI | `gemini mcp add --scope user --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| GitHub Copilot CLI | `copilot mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| OpenCode | `opencode mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| GitHub Copilot in VS Code | Add the `servers` entry below to `.vscode/mcp.json` |
| Cursor | Add the `mcpServers` entry below to `~/.cursor/mcp.json` (every project) or `.cursor/mcp.json` (one project) |
| Windsurf | Add the `serverUrl` entry below to `~/.codeium/windsurf/mcp_config.json` |
| Claude Desktop and claude.ai | Open Customize, then Connectors, then Add custom connector. Enter the URL and choose No sign-in. |
| ChatGPT | Open Plugins, then Add custom MCP server. Enter the URL and choose No authentication. Your plan and workspace settings decide whether you can add one. |

The server is also listed in the official MCP Registry as `io.github.koedame/okf-best-practices`, for clients that look servers up there.

The commands write the entries below into the agent's own settings file, so you can also paste an entry yourself.
Gemini CLI writes to the project unless you pass `--scope user`. In a folder you have not trusted, it connects to no MCP
server, not even one added for your user.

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

GitHub Copilot in VS Code, `.vscode/mcp.json`. The top-level key is `servers`, not `mcpServers`:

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

Windsurf, `~/.codeium/windsurf/mcp_config.json`. Windsurf calls the address `serverUrl`:

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "serverUrl": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

OpenCode, `opencode.jsonc` in a project or `~/.config/opencode/opencode.jsonc` for every project:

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

Any other client that takes a remote server by address needs the same three facts: the address, the Streamable HTTP
transport and no authentication. The file name and the key for the address differ between clients, so check its
documentation.

What the server offers:

| Name | Kind | What it does |
|---|---|---|
| `search` | tool | Finds pages by words, with optional `lang`, `type` and `tag` filters. Returns titles, addresses and a short excerpt. |
| `get_page` | tool | Returns one page as Markdown, by its path (`links/links-are-not-dependencies`) or its address. |
| `list_pages` | tool | Lists pages, filtered by `lang`, `type`, `tag` or section. |
| every page | resource | Each page is a resource whose URI is its `.md` address. |
| `okf-best-practices` | skill | The skill below, offered through the MCP skills extension with a SHA-256 digest for every file. |

The server speaks both the 2026-07-28 revision of the protocol and the 2025 revisions, so older clients connect too.
Requests from one address are rate-limited; a client that sends too many gets HTTP 429 and should wait before trying
again.

To check the endpoint without a client:

```sh
curl -s https://okf-best-practices.koeda.me/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Install the skill

The `okf-best-practices` skill tells an agent how to create, convert, fix and check an OKF bundle: which version
rules apply, which keys to require, how to write the index and the log, what to check, and what never to do. It uses
the [Agent Skills](https://agentskills.io/) format, so any agent that reads that format can use it. It covers OKF
v0.3. The skill's text is under the Apache-2.0 license.

Pick the row for your agent. Every route installs the same `skills/okf-best-practices/` directory from this repository.

| Agent | Install |
|---|---|
| Claude Code | `/plugin marketplace add koedame/okf-best-practices`, then `/plugin install koedame@okf-best-practices` |
| Codex (CLI and IDE extension) | `codex plugin marketplace add koedame/okf-best-practices`, then `codex plugin add okf-best-practices@koedame` |
| Gemini CLI | `gemini extensions install https://github.com/koedame/okf-best-practices` installs the skill and the MCP server together |
| GitHub Copilot CLI | `copilot plugin marketplace add koedame/okf-best-practices`, then `copilot plugin install koedame@okf-best-practices` |
| Any agent that has the skills CLI | `npx skills add koedame/okf-best-practices` and choose your agents |
| Claude Desktop and claude.ai | Zip the `okf-best-practices` directory, open Customize, then Skills, and upload the zip |
| Everything else | Copy the directory by hand, as below |

From a shell, the Claude Code route is `claude plugin marketplace add koedame/okf-best-practices` followed by
`claude plugin install koedame@okf-best-practices`.

By hand, copy the skill directory to where your agent looks for skills. The directory `.agents/skills/` in a project, or
`~/.agents/skills/` for every project, is read by Codex, Gemini CLI, GitHub Copilot, Cursor, OpenCode and Windsurf. Claude
Code reads `.claude/skills/` and `~/.claude/skills/` instead.

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.agents/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.agents/skills/
```

The skill works when its directory is copied on its own. Its links point only inside the directory or to pages of this
guide at their web address.

The same files are on this site, under `https://okf-best-practices.koeda.me/skills/okf-best-practices/`, starting
with `SKILL.md`.

Over MCP, a client that supports the skills extension lists the skill with `skills/list` and reads its files as
resources, starting at `skill://okf-best-practices/SKILL.md`. Verify each file against the digest in the listing
before you load it.

## Check a bundle

Neither the MCP endpoint nor the skill checks your bundle, and the guide ships no checker to install. The endpoint only
reads, so your files never leave your machine. The skill holds the rules and the commands to try, not a program.
What a bundle must satisfy (its `type` values, its required keys) differs from project to project, so each project or
team builds a small checker of its own.

The design and the specification of such a checker are in the skill's `references/checks.md`, under "Writing a checker
of your own": what to read, the output line, the exit codes, and the tests. For a worked example, read or copy and
adjust the `tools/` directory of the [guide's repository](https://github.com/koedame/okf-best-practices). It is
written in Node.js and tied to this guide's own rules, and it is not a supported tool. See also
[A check, not only a prose rule](../checks/enforce-with-checks-not-prose.md).

## Read the Markdown directly

- [`/llms.txt`](https://okf-best-practices.koeda.me/llms.txt) lists every English page with a one-line description,
  and links each page's Markdown and each language's archive.
- Every page is also Markdown at the same address with `.md` instead of the trailing slash. This page is
  `https://okf-best-practices.koeda.me/meta/use-with-agents.md`.
- Each page's frontmatter is the OKF frontmatter of this bundle, so an agent sees the same `type`, `description` and
  `tags` a checker sees.

```sh
curl -s https://okf-best-practices.koeda.me/links/links-are-not-dependencies.md
```

## Download the whole guide

Each language is one `.tar.gz` archive of the bundle, with its `index.md`, `log.md`, pages and figures:

| Language | Archive |
|---|---|
| English | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz` |
| 日本語 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ja.tar.gz` |
| 简体中文 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-zh-hans.tar.gz` |
| Español | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-es.tar.gz` |
| 한국어 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ko.tar.gz` |

```sh
curl -sL https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz | tar xz
```

The archive unpacks to `okf-best-practices-en/`, an OKF v0.3 bundle you can read with any OKF tool. The text is under
CC BY 4.0: keep the attribution if you copy it into your own index.
