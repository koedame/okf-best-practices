---
type: Playbook
title: 在智能体中使用本指南
description: 通过只读的 MCP 端点把智能体连接到本指南，以插件形式或手动安装 okf-best-practices Skill，或者以 llms.txt、逐页 Markdown 或每种语言一个归档文件的形式阅读本指南，并附有可直接复制的配置。
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/use-with-agents.md
x-okfbp-source-sha256: "bd8f955d75fb904e0e44aa62e01b17e6a8c2dadc8e25a833bb4a22717fb3757a"
---

# 在智能体中使用本指南

智能体可以通过四种方式阅读本指南：作为 MCP 服务器、作为已安装的 Skill、作为纯 Markdown 文件，或者作为每种语言一个的归档文件。它们提供的文本都与网页相同。从上往下看，选第一个你的智能体支持的方式。

| 你想要 | 使用 |
|---|---|
| 让智能体在工作时随时查阅 | MCP 端点 |
| 让智能体在创建或修复 bundle 时按步骤操作 | Skill |
| 一次读一个文件或一个页面，无需任何设置 | `llms.txt` 和 `.md` 地址 |
| 离线使用整份指南，或放进你自己的搜索索引 | 你所用语言的归档文件 |

本指南是非官方的。[OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) 是具有规范效力的来源，两者不一致时以规范为准。

## 连接 MCP 端点

端点是 `https://okf-best-practices.koeda.me/mcp`。它使用 Streamable HTTP 传输，无需登录，不保留会话，只做读取。

在 Claude Code 中：

```sh
claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp
```

其他大多数客户端都在自己的 MCP 配置文件中接受这样的条目。文件名和顶层键因客户端而异，请查看客户端的文档。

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

服务器提供的内容：

| 名称 | 类别 | 作用 |
|---|---|---|
| `search` | 工具 | 按词语查找页面，可选用 `lang`、`type` 和 `tag` 过滤。返回标题、地址和一小段摘录。 |
| `get_page` | 工具 | 按路径 (`links/links-are-not-dependencies`) 或地址，以 Markdown 返回一个页面。 |
| `list_pages` | 工具 | 列出页面，可按 `lang`、`type`、`tag` 或章节过滤。 |
| 每个页面 | 资源 | 每个页面都是一个资源，其 URI 就是它的 `.md` 地址。 |
| `okf-best-practices` | Skill | 即下文介绍的 Skill，通过 MCP 的 skills 扩展提供，每个文件都附有 SHA-256 摘要。 |

服务器同时支持协议的 2026-07-28 修订版和 2025 年的各修订版，所以较旧的客户端也能连接。来自同一地址的请求有速率限制；请求过多的客户端会收到 HTTP 429，应等待一段时间后再重试。

不用客户端检查端点：

```sh
curl -s https://okf-best-practices.koeda.me/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## 安装 Skill

`okf-best-practices` Skill 告诉智能体如何创建、转换、修复和检查 OKF bundle：适用哪个版本的规则、要求哪些键、如何编写 index 和更新日志、检查什么，以及绝不能做什么。它采用 [Agent Skills](https://agentskills.io/) 格式，所以任何能读取这种格式的智能体都能使用。它涵盖 OKF v0.3。Skill 的文本采用 Apache-2.0 许可证。

作为 Claude Code 插件安装，在会话中输入：

```text
/plugin marketplace add koedame/okf-best-practices
/plugin install okf-best-practices@okf-best-practices
```

或者在 shell 中运行：

```sh
claude plugin marketplace add koedame/okf-best-practices
claude plugin install okf-best-practices@okf-best-practices
```

手动安装时，把 Skill 目录复制到你的智能体查找 Skill 的位置。对于 Claude Code，这个位置是项目中的 `.claude/skills/`，或者对所有项目生效的 `~/.claude/skills/`：

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.claude/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.claude/skills/
```

同样的文件也放在本站的 `https://okf-best-practices.koeda.me/skills/okf-best-practices/` 下，入口是 `SKILL.md`。

通过 MCP，支持 skills 扩展的客户端用 `skills/list` 列出这个 Skill，并以资源的形式读取它的文件，从 `skill://okf-best-practices/SKILL.md` 开始。加载每个文件之前，先用列表中的摘要校验它。

## 直接阅读 Markdown

- [`/llms.txt`](https://okf-best-practices.koeda.me/llms.txt) 列出每个英文页面，各附一行描述，并链接到每个页面的 Markdown 和每种语言的归档文件。
- 每个页面在同一地址上也有 Markdown 版本，只需把末尾的斜杠换成 `.md`。本页就是 `https://okf-best-practices.koeda.me/meta/use-with-agents.md`。
- 每个页面的 frontmatter 就是本 bundle 的 OKF frontmatter，所以智能体看到的 `type`、`description` 和 `tags` 与检查工具看到的相同。

```sh
curl -s https://okf-best-practices.koeda.me/links/links-are-not-dependencies.md
```

## 下载整份指南

每种语言都是 bundle 的一个 `.tar.gz` 归档文件，包含该语言的 `index.md`、`log.md`、页面和图：

| 语言 | 归档文件 |
|---|---|
| English | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz` |
| 日本語 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ja.tar.gz` |
| 简体中文 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-zh-hans.tar.gz` |
| Español | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-es.tar.gz` |
| 한국어 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ko.tar.gz` |

```sh
curl -sL https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz | tar xz
```

归档文件解压后得到 `okf-best-practices-en/`，这是一个 OKF v0.3 bundle，任何 OKF 工具都能读取。文本采用 CC BY 4.0：如果把它复制进你自己的索引，请保留署名。
