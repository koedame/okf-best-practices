---
type: Practice
title: 仕様が変わり続けている間の Agent Skills は、バージョンごとの本文を分けておく
description: 1.0 より前の OKF はマイナーバージョンの間で互換性を壊すことがあり、エージェントは別々のバージョンで書かれたバンドルを扱うことがあります。Agent Skills では、バージョンごとの仕様の本文を別々の参照ファイルに置き、入口のファイルにはバージョンの判定、移行の手順、書き手の禁止事項だけを置きます。
tags: [agents, skills, versions]
x-okfbp-nav-title: "変わる仕様の Agent Skills"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/a-skill-for-a-moving-spec.md
x-okfbp-source-sha256: "2e8df557b3310843b62c925a8fa08f920bbf425111a448d40f384b4021d5885c"
---

# 仕様が変わり続けている間の Agent Skills は、バージョンごとの本文を分けておく

Agent Skills は、エージェントが必要なときに読み込む指示のまとまりです。OKF の指示を Agent Skills にまとめるなら、すべてのバージョンのルールを 1 つの文章に混ぜないでください。バージョンごとの仕様を別々のファイルに置き、いま扱っているバンドルにどれが当てはまるかは、入口のファイルで判定させます。

## バージョンを区別する理由

仕様はまだ 1.0 になっていません。1.0 より前は、マイナーバージョンに破壊的変更が入ることがあり、そのすべてを変更点の節に列挙する決まりです（OKF v0.3 §12）。v0.1 から v0.3 までに 4 つありました（[2 回のアップグレードで、破壊的変更が 4 つあった](../versions/four-breaking-changes-in-two-upgrades.md)を参照）。

バンドルは、バンドルルートの `index.md` の `okf_version` でバージョンを宣言できます（OKF v0.3 §8.1、§12）。コンシューマーは、知らないバージョンのバンドルも拒否せず、ベストエフォートで読むべきとされています（OKF v0.3 §12）。そのため、エージェントが同じ週に v0.2 のバンドルと v0.3 のバンドルを扱うこともあります。同じパスフィールドでも、バージョンによって意味が違います。v0.3 では、先頭に `/` のないパスは、そのファイルがあるディレクトリから解決します（OKF v0.3 §13.1）。両方のバージョンのルールを混ぜたエージェントは、どちらかを読み違えます。

## 調べたもの

公開されている OKF 用の Agent Skills を 1 つ分析しました。入口のファイルは約 35 KB で、v0.1、v0.2、v0.3 の仕様の本文、変換ガイド、バンドルをチェックするシェルスクリプトが入っていました。その中に、取り入れる価値のある工夫が 2 つありました。

1. **バージョンごとの仕様の本文を、指示とは別の専用の参照ファイルに置いている**。
2. **書き手の禁止事項を、手順とは別の番号付きの一覧にしている**。データをでっち上げない、人の確認を偽装しない、知らないキーを削除しない、の 3 つです。

2 つ目は、手元のトレーサビリティツールがすでに守っているルールと同じです。このスキル自体は採用しませんでした。スキルが担う役割を、自分たちのチェッカーとツールがすでに果たしていたからです。

## 構成

```text
okf-skill/
  SKILL.md                    entry file: when to use, version detection,
                              migration steps, prohibitions
  references/
    spec-v0.1.md
    spec-v0.2.md
    spec-v0.3.md
    migrate-v0.1-to-v0.2.md
    migrate-v0.2-to-v0.3.md
  checks/
    check-bundle.sh
```

入口のファイルのスケッチです。

```markdown
## Which version

1. Read `okf_version` from the bundle-root `index.md`.
2. Load only `references/spec-v<version>.md`. Do not apply rules from other versions.
3. If `okf_version` is missing, treat the bundle as possibly older: a bare path
   that does not resolve from the file's directory may be tried from the bundle root.

## Upgrading a bundle

Follow `references/migrate-<from>-to-<to>.md`, then run the checker.

## Never

1. Write a fact the sources do not support.
2. Record a `human:` actor for a review that did not happen.
3. Remove or rewrite a key you do not recognize.
```

3 のフォールバックは仕様が定めているものです。0.2 以前を宣言するバンドルや、バージョンを宣言していないバンドルでは、先頭に `/` のないパスフィールドの値が解決できなければ、バンドルのルートからも試してよいとされています（OKF v0.3 §6.2）。禁止事項も仕様から来ています。既存のファイルを変更するプロデューサーは知らないキーを残さなければならず（OKF v0.3 §4.1）、人が書いた内容や人が検証した内容には `human:` スキームを使います（OKF v0.3 §7）。

## コストと、向かない場合

すべてのバージョンの本文を持つ分、スキルは大きくなります。ただし入口のファイルが読み込む参照ファイルは 1 つだけなので、エージェントのコンテキストに入るのは一度に 1 バージョン分です。新しいバージョンが出るたびに仕様のファイルと移行のメモが 1 つずつ増えますが、入口のファイルで変わるのはバージョンの一覧だけです。

仕様が 1.0 になれば、マイナーバージョンには後方互換の追加しか入りません（OKF v0.3 §12）。それ以降は、最新の 1.x の本文でそれ以前の 1.x のバンドルも扱えると解釈できます。そうなれば、参照ファイルは 1 つで足ります。エージェントが扱うバンドルがすべて同じバージョンを宣言していて、すべて自分たちで管理しているなら、今でもファイルは 1 つで足ります。

## 根拠

`reasoned` です。公開されているスキルを 1 つ読んだ結果と、仕様のバージョン方針から導きました。この構成のスキルは作っておらず、これを使うエージェントでバージョンの取り違えが減るかどうかも測っていません。

このスキルが想定する場面が手元でどれだけ起きるかは数えました。保守している 34 のバンドルはすべて `okf_version: "0.3"` を宣言していて、ほかのバージョンを宣言したものはありません。別のリポジトリに置いている 1 つのバンドルは、アップグレードされるまでの約 12 日間 0.2 を宣言していました。その間なら、エージェントが 1 週間のうちに両方のバージョンに出会うこともありえました。つまり、バージョンが混ざる場面は、この環境では実際に起きるものの、まれです。また、使っている間に仕様のバージョンは変わっていません。古いバンドルを持ち続けるチームや、自分で管理していないバンドルを読むチームは、もっと頻繁に出会います。
