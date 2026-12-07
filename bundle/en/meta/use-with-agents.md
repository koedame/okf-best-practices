---
type: Playbook
title: Use this guide from an agent
description: Connect an agent to this guide through its read-only MCP endpoint, install its okf-best-practices skill as a plugin or by hand, or read the guide as llms.txt, per-page Markdown or one archive per language, with configuration you can copy.
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
---

# Use this guide from an agent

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

In Claude Code:

```sh
claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp
```

Most other clients take an entry like this in their MCP configuration file. The file name and the top-level key depend
on the client; check its documentation.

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

As a Claude Code plugin, inside a session:

```text
/plugin marketplace add koedame/okf-best-practices
/plugin install koedame@okf-best-practices
```

or from a shell:

```sh
claude plugin marketplace add koedame/okf-best-practices
claude plugin install koedame@okf-best-practices
```

By hand, copy the skill directory to where your agent looks for skills. For Claude Code that is `.claude/skills/` in a
project or `~/.claude/skills/` for every project:

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.claude/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.claude/skills/
```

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
[Enforce the format with checks, not with a written rule](../checks/enforce-with-checks-not-prose.md).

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
