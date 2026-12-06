---
type: Playbook
title: エージェントからこのガイドを使う
description: 読み取り専用の MCP エンドポイントでエージェントをこのガイドにつなぐ、okf-best-practices スキルをプラグインか手作業でインストールする、ガイドを llms.txt、ページごとの Markdown、言語ごとのアーカイブとして読む、の各方法を、コピーして使える設定とともに説明します。
tags: [meta, agents, mcp, skills]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/use-with-agents.md
x-okfbp-source-sha256: "bd8f955d75fb904e0e44aa62e01b17e6a8c2dadc8e25a833bb4a22717fb3757a"
---

# エージェントからこのガイドを使う

エージェントがこのガイドを読む方法は 4 つあります。MCP サーバー、インストールしたスキル、プレーンな Markdown ファイル、言語ごとのアーカイブです。どれも Web ページと同じテキストを返します。上から順に見て、エージェントが対応している最初のものを選んでください。

| やりたいこと | 使うもの |
|---|---|
| 作業の途中でエージェントに調べさせる | MCP エンドポイント |
| バンドルを作る・直すときに、エージェントに手順を守らせる | スキル |
| 準備なしで、1 ファイルずつ、1 ページずつ読む | `llms.txt` と `.md` のアドレス |
| ガイド全体をオフラインで、または自分の検索インデックスで使う | 自分の言語のアーカイブ |

このガイドは非公式です。規範となるのは [OKF の仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)で、両者が食い違うときは仕様が優先されます。

## MCP エンドポイントにつなぐ

エンドポイントは `https://okf-best-practices.koeda.me/mcp` です。Streamable HTTP トランスポートを使い、サインインは不要で、セッションを保持せず、読み取りだけを行います。

Claude Code では次のとおりです。

```sh
claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp
```

ほかの多くのクライアントでは、MCP の設定ファイルにこのようなエントリーを書きます。ファイル名と最上位のキーはクライアントによって違うので、そのクライアントのドキュメントを確認してください。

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

サーバーが提供するものは次のとおりです。

| 名前 | 種類 | 何をするか |
|---|---|---|
| `search` | ツール | 語でページを探します。`lang`、`type`、`tag` で絞り込むこともできます。タイトル、アドレス、短い抜粋を返します。 |
| `get_page` | ツール | パス（`links/links-are-not-dependencies`）かアドレスで指定した 1 ページを、Markdown で返します。 |
| `list_pages` | ツール | `lang`、`type`、`tag`、節で絞り込んで、ページを一覧にします。 |
| すべてのページ | リソース | 各ページが、`.md` のアドレスを URI とするリソースです。 |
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

`okf-best-practices` スキルは、OKF のバンドルを作成・変換・修正・チェックする方法をエージェントに伝えます。どのバージョンのルールが当てはまるか、どのキーを必須にするか、インデックスとログをどう書くか、何をチェックするか、何を決してしてはいけないか、です。[Agent Skills](https://agentskills.io/) の形式を使っているので、この形式を読めるエージェントならどれでも使えます。対象は OKF v0.3 です。スキルのテキストは Apache-2.0 ライセンスです。

Claude Code のプラグインとして入れるなら、セッションの中で次のように入力します。

```text
/plugin marketplace add koedame/okf-best-practices
/plugin install okf-best-practices@okf-best-practices
```

シェルからなら、次のとおりです。

```sh
claude plugin marketplace add koedame/okf-best-practices
claude plugin install okf-best-practices@okf-best-practices
```

手作業で入れるなら、スキルのディレクトリを、エージェントがスキルを探す場所にコピーします。Claude Code では、プロジェクトの `.claude/skills/`、またはすべてのプロジェクトで使う `~/.claude/skills/` です。

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.claude/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.claude/skills/
```

同じファイルはこのサイトの `https://okf-best-practices.koeda.me/skills/okf-best-practices/` にもあり、`SKILL.md` から始まります。

MCP では、skills 拡張に対応したクライアントが `skills/list` でスキルを一覧にし、`skill://okf-best-practices/SKILL.md` から順に、スキルのファイルをリソースとして読みます。読み込む前に、各ファイルを一覧にあるダイジェストと照合してください。

## Markdown を直接読む

- [`/llms.txt`](https://okf-best-practices.koeda.me/llms.txt) は、英語のすべてのページを 1 行の説明つきで一覧にし、各ページの Markdown と各言語のアーカイブにリンクしています。
- どのページも、末尾のスラッシュを `.md` に替えた同じアドレスで、Markdown としても読めます。このページなら `https://okf-best-practices.koeda.me/meta/use-with-agents.md` です。
- 各ページの frontmatter は、このバンドルの OKF の frontmatter そのものです。そのため、エージェントにはチェッカーと同じ `type`、`description`、`tags` が見えます。

```sh
curl -s https://okf-best-practices.koeda.me/links/links-are-not-dependencies.md
```

## ガイド全体をダウンロードする

各言語は、バンドルを 1 つにまとめた `.tar.gz` のアーカイブで、その言語の `index.md`、`log.md`、ページ、図が入っています。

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
