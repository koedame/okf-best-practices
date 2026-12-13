---
type: Playbook
title: エージェントからこのガイドを使う
description: Claude Code、Codex、Gemini CLI、GitHub Copilot、Cursor、OpenCode、Windsurf、Claude Desktop、ChatGPT を、読み取り専用の MCP エンドポイントでこのガイドにつなぐ方法、okf-best-practices スキルのインストール、llms.txt・ページごとの Markdown・言語ごとのアーカイブでの読み込みについて、コピーして使えるコマンドとあわせて説明します。
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/use-with-agents.md
x-okfbp-source-sha256: "0d9a03d3efa0949017bc88ed3e456702b3160ac56ab9df74ee4a04cbfb5e572c"
---

# エージェントからこのガイドを使う

エージェントがこのガイドを読む方法は 4 つあります。MCP サーバー、インストールしたスキル、プレーンな Markdown ファイル、言語ごとのアーカイブです。どれで読んでも、Web ページと同じテキストが得られます。上から順に見て、エージェントが対応している最初のものを選んでください。

| やりたいこと | 使うもの |
|---|---|
| 作業の途中でエージェントに調べさせる | MCP エンドポイント |
| バンドルを作る・直すときに、エージェントに手順を守らせる | スキル |
| 準備なしで、ページを 1 ファイルずつ読む | `llms.txt` と `.md` のアドレス |
| ガイド全体をオフラインで、または自分の検索インデックスで使う | 自分の言語のアーカイブ |

このガイドは非公式です。正式な定めは [OKF の仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)にあり、両者が食い違うときは仕様が優先されます。

## MCP エンドポイントにつなぐ

エンドポイントは `https://okf-best-practices.koeda.me/mcp` です。トランスポートは Streamable HTTP です。サインインは要らず、セッションを持たない読み取り専用のエンドポイントです。

エージェントには、次の表のコマンドか設定で追加します。どれにもキーやトークンは要りません。

| エージェント | コマンドまたは設定 |
|---|---|
| Claude Code | `claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| Codex（CLI と IDE 拡張） | `codex mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| Gemini CLI | `gemini mcp add --scope user --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| GitHub Copilot CLI | `copilot mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| OpenCode | `opencode mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| VS Code の GitHub Copilot | 下の `servers` のエントリを `.vscode/mcp.json` に追加します |
| Cursor | 下の `mcpServers` のエントリを `~/.cursor/mcp.json`（すべてのプロジェクト）または `.cursor/mcp.json`（1 つのプロジェクト）に追加します |
| Windsurf | 下の `serverUrl` のエントリを `~/.codeium/windsurf/mcp_config.json` に追加します |
| Claude Desktop と claude.ai | Customize、Connectors、Add custom connector の順に開き、URL を入力して No sign-in を選びます |
| ChatGPT | Plugins、Add custom MCP server の順に開き、URL を入力して No authentication を選びます。追加できるかどうかは、プランとワークスペースの設定で決まります |

このサーバーは、公式の MCP Registry にも `io.github.koedame/okf-best-practices` として登録されています。MCP Registry からサーバーを探すクライアントは、そこから見つけられます。

コマンドは、次のエントリをエージェント自身の設定ファイルに書き込みます。エントリを自分で貼り付けても同じです。Gemini CLI は `--scope user` を付けないとプロジェクトに書き込み、信頼していないフォルダーではプロジェクトのエントリを無視します。

Codex の `~/.codex/config.toml` です。

```toml
[mcp_servers.okf-best-practices]
url = "https://okf-best-practices.koeda.me/mcp"
```

Gemini CLI の `~/.gemini/settings.json` です。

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

VS Code の GitHub Copilot の `.vscode/mcp.json` です。最上位のキーは `mcpServers` ではなく `servers` です。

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

Cursor の `~/.cursor/mcp.json` です。

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "url": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

Windsurf の `~/.codeium/windsurf/mcp_config.json` です。Windsurf ではアドレスのキーが `serverUrl` です。

```json
{
  "mcpServers": {
    "okf-best-practices": {
      "serverUrl": "https://okf-best-practices.koeda.me/mcp"
    }
  }
}
```

OpenCode の `opencode.jsonc` です。プロジェクトに置くか、すべてのプロジェクトで使うなら `~/.config/opencode/opencode.jsonc` に置きます。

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

アドレスでリモートサーバーを受け取るクライアントなら、ほかのクライアントでも必要な情報は同じ 3 つです。アドレス、Streamable HTTP のトランスポート、認証なし、です。ファイル名とアドレスのキーはクライアントによって違うので、そのクライアントのドキュメントを確認してください。

| 名前 | 種類 | 何をするか |
|---|---|---|
| `search` | ツール | 語句でページを検索します。`lang`、`type`、`tag` で絞り込むこともできます。タイトル、アドレス、短い抜粋を返します。 |
| `get_page` | ツール | パス（`links/links-are-not-dependencies`）かアドレスで指定した 1 ページを、Markdown で返します。 |
| `list_pages` | ツール | `lang`、`type`、`tag`、節で絞り込んで、ページを一覧にします。 |
| すべてのページ | リソース | 各ページを、`.md` のアドレスを URI とするリソースとして提供します。 |
| `okf-best-practices` | スキル | 下で説明するスキルです。MCP の skills 拡張を通じて、ファイルごとの SHA-256 ダイジェストつきで提供します。 |

サーバーはプロトコルの 2026-07-28 リビジョンと 2025 年のリビジョンの両方に対応しているので、古いクライアントもつながります。1 つのアドレスからのリクエストにはレート制限があり、送りすぎたクライアントには HTTP 429 が返ります。その場合は、待ってから再試行してください。

クライアントなしでエンドポイントを確かめるには、次のようにします。

```sh
curl -s https://okf-best-practices.koeda.me/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## スキルをインストールする

`okf-best-practices` スキルには、エージェントが OKF のバンドルを作成・変換・修正・チェックするときの手順を書いてあります。具体的には、どのバージョンのルールが当てはまるか、どのキーを必須にするか、インデックスとログをどう書くか、何をチェックするか、何をしてはいけないかです。[Agent Skills](https://agentskills.io/) の形式を使っているので、この形式を読めるエージェントならどれでも使えます。対象は OKF v0.3 です。スキルのテキストは Apache-2.0 で公開しています。

エージェントに合う行を選んでください。どの方法でも、このリポジトリの `skills/okf-best-practices/` を同じようにインストールします。

| エージェント | インストール方法 |
|---|---|
| Claude Code | `/plugin marketplace add koedame/okf-best-practices` に続けて `/plugin install koedame@okf-best-practices` |
| Codex（CLI と IDE 拡張） | `codex plugin marketplace add koedame/okf-best-practices` に続けて `codex plugin add okf-best-practices@koedame` |
| Gemini CLI | `gemini extensions install https://github.com/koedame/okf-best-practices` で、スキルと MCP サーバーをまとめてインストールします |
| GitHub Copilot CLI | `copilot plugin marketplace add koedame/okf-best-practices` に続けて `copilot plugin install koedame@okf-best-practices` |
| スキル CLI を使えるエージェント | `npx skills add koedame/okf-best-practices` を実行し、対象のエージェントを選びます |
| Claude Desktop と claude.ai | `okf-best-practices` ディレクトリを zip にまとめ、Customize、Skills の順に開いて zip をアップロードします |
| 上のどれでもないエージェント | 次のとおり、手作業でディレクトリをコピーします |

Claude Code の方法をシェルから実行するなら、`claude plugin marketplace add koedame/okf-best-practices` に続けて `claude plugin install koedame@okf-best-practices` です。

手作業で入れるなら、スキルのディレクトリを、エージェントがスキルを探す場所にコピーします。プロジェクトの `.agents/skills/`、またはすべてのプロジェクトで使う `~/.agents/skills/` を、Codex、Gemini CLI、GitHub Copilot、Cursor、OpenCode、Windsurf が読みます。Claude Code が読むのは、代わりに `.claude/skills/` と `~/.claude/skills/` です。

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.agents/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.agents/skills/
```

スキルは、ディレクトリだけをコピーしても動きます。リンクは、ディレクトリの中か、このガイドのページの Web アドレスだけを指します。

同じファイルはこのサイトの `https://okf-best-practices.koeda.me/skills/okf-best-practices/` にも置いてあり、入口は `SKILL.md` です。

MCP では、skills 拡張に対応したクライアントが `skills/list` でスキルを一覧にし、`skill://okf-best-practices/SKILL.md` から順に、スキルのファイルをリソースとして読みます。読み込む前に、各ファイルを一覧にあるダイジェストと照合してください。

## バンドルをチェックする

MCP エンドポイントもスキルも、あなたのバンドルをチェックしません。このガイドには、インストールして使うチェッカーもありません。エンドポイントは読み取り専用なので、あなたのファイルがあなたのマシンの外へ出ることはありません。スキルが持っているのはルールと試すコマンドで、プログラムではありません。バンドルが満たすべきこと（`type` の値、必須キー）はプロジェクトごとに違うので、プロジェクトやチームごとに、そのバンドル向けの小さなチェッカーを作ってください。

チェッカーの設計と仕様は、スキルの `references/checks.md` の「Writing a checker of your own」にあります。何を読むか、出力の 1 行、終了コード、テストを書いてあります。動く例が要るときは、[このガイドのリポジトリ](https://github.com/koedame/okf-best-practices)の `tools/` を読むか、複製して調整してください。Node.js で書かれていて、このガイド固有のルールに結びついており、サポートされたツールではありません。あわせて[形式は、文章のルールだけでなくチェックでも守らせる](../checks/enforce-with-checks-not-prose.md)も読んでください。

## Markdown を直接読む

- [`/llms.txt`](https://okf-best-practices.koeda.me/llms.txt) には、英語のすべてのページが 1 行の説明つきで並び、各ページの Markdown と各言語のアーカイブへのリンクがあります。
- どのページも、末尾のスラッシュを `.md` に替えた同じアドレスで、Markdown としても読めます。このページなら `https://okf-best-practices.koeda.me/meta/use-with-agents.md` です。
- 各ページの frontmatter は、このバンドルの OKF の frontmatter そのものです。そのため、エージェントにはチェッカーと同じ `type`、`description`、`tags` が見えます。

```sh
curl -s https://okf-best-practices.koeda.me/links/links-are-not-dependencies.md
```

## ガイド全体をダウンロードする

言語ごとに、バンドルを 1 つにまとめた `.tar.gz` のアーカイブがあります。中身はその言語の `index.md`、`log.md`、ページ、図です。

| 言語 | アーカイブ |
|---|---|
| English | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz` |
| 日本語 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ja.tar.gz` |
| 简体中文 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-zh-hans.tar.gz` |
| Español | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-es.tar.gz` |
| 한국어 | `https://okf-best-practices.koeda.me/bundle/okf-best-practices-ko.tar.gz` |

```sh
curl -sL https://okf-best-practices.koeda.me/bundle/okf-best-practices-en.tar.gz | tar xz
```

アーカイブを展開すると `okf-best-practices-en/` ができます。これは OKF v0.3 のバンドルで、どの OKF ツールでも読めます。テキストは CC BY 4.0 です。自分のインデックスにコピーするときは、クレジット表記を残してください。
