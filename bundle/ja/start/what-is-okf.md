---
type: Overview
title: OKF とは
description: Open Knowledge Format の短い紹介と、このガイドが扱う範囲。
tags: [okf, introduction]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "a8fd8bf6af834483610e21be557752974e51e3095c503b18fb887133b6d72afe"
---
# OKF とは

Open Knowledge Format (OKF) は、知識を Markdown ファイルのディレクトリとして配るための開かれた形式です。各ファイルは、そのページを説明する YAML の frontmatter で始まり、そのあとに普通の Markdown の本文が続きます。

こうしたファイルの集まりを bundle と呼びます。bundle の根には `index.md` があり、全体を紹介して中のページへリンクします。bundle はただのファイルなので、人はどのエディタでも読め、チームはバージョン管理に置け、ツールや AI エージェントも特別なソフトなしで読み込めます。

このガイドは、OKF の bundle を書き、保守するためのやり方を、実際に試した結果にもとづいて集めたものです。このガイド自体も OKF の bundle で、ここに書くやり方に自分で従っています。

仕様は [open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format) リポジトリで保守されています。このガイドは非公式で、仕様の保守者とは関係がありません。両者が食い違うときは仕様が優先されます。
