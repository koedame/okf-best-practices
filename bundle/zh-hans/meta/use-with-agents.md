---
type: Playbook
title: 在智能体中使用本指南
description: 让智能体读取本指南的几种方式：连接只读的 MCP 端点；以插件形式或手动安装 okf-best-practices Skill；或者直接读取 llms.txt、各页面的 Markdown、各语言的归档文件。附有可直接复制的配置。
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/use-with-agents.md
x-okfbp-source-sha256: "3b086435696c8990e9183b21b917a1c497886eae73235235bb64a49bbeaef97c"
---

# 在智能体中使用本指南

智能体可以通过四种方式读取本指南：MCP 服务器、安装好的 Skill、纯 Markdown 文件，以及按语言打包的归档文件。四种方式提供的文本都与网页相同。按表中的顺序，选你的智能体支持的第一种即可。

| 你想要 | 使用 |
|---|---|
| 让智能体在工作中随时查阅 | MCP 端点 |
| 让智能体在创建或修复 bundle 时按步骤操作 | Skill |
| 不做任何设置，按文件或按页面读取 | `llms.txt` 和 `.md` 地址 |
| 离线使用整份指南，或者放进自己的搜索索引 | 对应语言的归档文件 |

本指南是非官方的。具有规范效力的是 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)，两者不一致时以规范为准。

## 连接 MCP 端点

端点地址是 `https://okf-best-practices.koeda.me/mcp`，使用 Streamable HTTP 传输，无需登录，不保持会话，只读。

在 Claude Code 中：

```sh
claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp
```

其他大多数客户端都可以在各自的 MCP 配置文件中写入下面这样的条目。文件名和顶层键因客户端而异，请查阅客户端的文档。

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

服务器提供以下内容：

| 名称 | 类别 | 作用 |
|---|---|---|
| `search` | 工具 | 按关键词查找页面，可以用 `lang`、`type` 和 `tag` 过滤。返回标题、地址和一小段摘录。 |
| `get_page` | 工具 | 指定路径 (`links/links-are-not-dependencies`) 或地址，以 Markdown 格式返回该页面。 |
| `list_pages` | 工具 | 列出页面，可按 `lang`、`type`、`tag` 或章节过滤。 |
| 各个页面 | 资源 | 每个页面都是一个资源，URI 就是页面的 `.md` 地址。 |
| `okf-best-practices` | Skill | 下文介绍的 Skill，通过 MCP 的 skills 扩展提供，每个文件都附有 SHA-256 摘要。 |

服务器同时支持协议的 2026-07-28 修订版和 2025 年的各个修订版，较旧的客户端也能连接。来自同一地址的请求有速率限制：客户端请求过多会收到 HTTP 429，应等一会儿再重试。

不借助客户端，直接检查端点：

```sh
curl -s https://okf-best-practices.koeda.me/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## 安装 Skill

`okf-best-practices` Skill 告诉智能体如何创建、转换、修复和检查 OKF bundle：适用哪个版本的规则、哪些键是必需的、index 和更新日志怎么写、要检查什么，以及哪些事绝不能做。Skill 采用 [Agent Skills](https://agentskills.io/) 格式，能读取这种格式的智能体都可以使用。内容对应 OKF v0.3，文本采用 Apache-2.0 许可证。

以 Claude Code 插件的形式安装时，在会话中输入：

```text
/plugin marketplace add koedame/okf-best-practices
/plugin install koedame@okf-best-practices
```

也可以在 shell 中运行：

```sh
claude plugin marketplace add koedame/okf-best-practices
claude plugin install koedame@okf-best-practices
```

手动安装时，把 Skill 目录复制到智能体查找 Skill 的位置。Claude Code 的位置是项目中的 `.claude/skills/`，或者对所有项目生效的 `~/.claude/skills/`：

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.claude/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.claude/skills/
```

本站的 `https://okf-best-practices.koeda.me/skills/okf-best-practices/` 下也有同样的文件，入口是 `SKILL.md`。

通过 MCP 使用时，支持 skills 扩展的客户端用 `skills/list` 列出这个 Skill，再以资源的形式从 `skill://okf-best-practices/SKILL.md` 开始读取各个文件。加载每个文件前，先用列表中的摘要校验。

## 检查 bundle

MCP 端点和 skill 都不会检查你的 bundle，本指南也没有可安装的检查工具。端点只读，所以你的文件不会离开你的机器。skill 里放的是规则和可以试的命令，不是程序。bundle 必须满足什么（`type` 的取值、必填键）因项目而异，所以请由各个项目或团队自己写一个适合自己 bundle 的小型检查工具。

这类检查工具的设计和规范写在 skill 的 `references/checks.md` 中，位于 “Writing a checker of your own” 一节：读什么、输出的一行长什么样、退出码和测试。需要可运行的示例时，请阅读或复制并修改[本指南仓库](https://github.com/koedame/okf-best-practices)的 `tools/` 目录。它用 Node.js 编写，绑定了本指南自己的规则，不是受支持的工具。另见[用检查工具约束格式，不靠书面规则](../checks/enforce-with-checks-not-prose.md)。

## 直接阅读 Markdown

- [`/llms.txt`](https://okf-best-practices.koeda.me/llms.txt) 列出所有英文页面，每页附一行描述，并链接到各页面的 Markdown 和各语言的归档文件。
- 每个页面都有 Markdown 版本，把页面地址末尾的斜杠换成 `.md` 即可。例如本页是 `https://okf-best-practices.koeda.me/meta/use-with-agents.md`。
- 页面的 frontmatter 就是本 bundle 的 OKF frontmatter，因此智能体看到的 `type`、`description` 和 `tags` 与检查工具看到的完全相同。

```sh
curl -s https://okf-best-practices.koeda.me/links/links-are-not-dependencies.md
```

## 下载整份指南

每种语言的 bundle 都打包成一个 `.tar.gz` 归档文件，其中包含该语言的 `index.md`、`log.md`、所有页面和图：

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

解压后得到 `okf-best-practices-en/`，这是一个 OKF v0.3 bundle，任何 OKF 工具都能读取。文本采用 CC BY 4.0 许可：复制到自己的索引中时，请保留署名。
