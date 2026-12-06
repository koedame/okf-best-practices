---
type: Practice
title: 仕様が変わり続けている間の Agent Skills は、バージョンごとの本文を分けておく
description: 1.0 より前の OKF は、マイナーバージョンの間で互換性を壊すことがあり、エージェントは異なるバージョンで書かれたバンドルに出会いえます。Agent Skills は、バージョンごとの仕様の本文を別々の参照ファイルに置き、入口のファイルには、バージョンの検出、移行の手順、書き手の禁止事項だけを置きます。
tags: [agents, skills, versions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/a-skill-for-a-moving-spec.md
x-okfbp-source-sha256: "2a7c74de460d9d216a23737065b9e66c9a9536cc4482e1b1e408c030f70918e4"
---

# 仕様が変わり続けている間の Agent Skills は、バージョンごとの本文を分けておく

OKF の指示を、エージェントが必要なときに読み込む指示のまとまりである Agent Skills としてパッケージするなら、すべてのバージョンのルールを 1 つの文章にまとめないでください。バージョンごとの仕様を別々のファイルに置き、エージェントの目の前のバンドルにどれが当てはまるかは、入口のファイルに決めさせます。

## バージョンが重要な理由

仕様は 1.0 に達していません。1.0 より前は、マイナーバージョンに破壊的変更が含まれることがあり、その 1 つ 1 つを変更点の節に列挙しなければなりません（OKF v0.3 §12）。v0.1 から v0.3 までの間には 4 つありました（[2 回のアップグレードで 4 つの破壊的変更](../versions/four-breaking-changes-in-two-upgrades.md)を参照）。

バンドルは、バンドルルートの `index.md` の `okf_version` でバージョンを宣言できます（OKF v0.3 §8.1、§12）。コンシューマーは、未知のバージョンのバンドルを、拒否せずに、ベストエフォートで読むべきです（OKF v0.3 §12）。そのため、エージェントは同じ週に v0.2 のバンドルと v0.3 のバンドルに出会うことがあります。同じパスフィールドが、それぞれで違う意味を持ちます。v0.3 では、先頭に `/` のないパスは、そのファイル自身のディレクトリから解決されます（OKF v0.3 §13.1）。両方のバージョンのルールを混ぜるエージェントは、どちらかを読み違えます。

## 調べたもの

公開されている OKF 用の Agent Skills を 1 つ分析しました。入口のファイルは約 35 KB で、v0.1、v0.2、v0.3 の仕様の本文、変換ガイド、バンドルを検査するシェルスクリプトが入っていました。その中に、取り入れる価値のある選択が 2 つありました。

1. **バージョンごとの仕様の本文が、指示とは別の、専用の参照ファイルにある。**
2. **書き手の禁止事項が、手順とは別の、番号付きの一覧になっている。** データをでっち上げない、人の確認を偽装しない、知らないキーを削除しない、というものです。

2 つ目は、私たちのトレーサビリティツールがすでに守っているルールと同じです。このスキルは採用しませんでした。私たち自身のチェッカーとツールが、そのスキルのやっていることをすでにカバーしていたからです。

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

3 のフォールバックは、仕様自身のものです。0.2 以前を宣言するバンドル、またはバージョンを宣言しないバンドルでは、先頭に `/` のないパスフィールドの値が解決できなければ、バンドルのルートからも試してよいとされています（OKF v0.3 §6.2）。禁止事項も仕様に由来します。既存のファイルを変更するプロデューサーは、未知のキーを保持しなければならず（OKF v0.3 §4.1）、人が書いた、または検証した内容には `human:` スキームを使います（OKF v0.3 §7）。

## コストと、やらないほうがよい場合

すべてのバージョンの本文を持つと、スキルは大きくなります。入口のファイルが読み込む参照ファイルは 1 つだけなので、エージェントのコンテキストに入るのは、一度に 1 つのバージョンです。新しいバージョンが出るたびに、仕様のファイルと移行のメモが 1 つ増え、入口のファイルで変わるのはバージョンの一覧だけです。

仕様が 1.0 に達すれば、マイナーバージョンには後方互換の追加だけが入ります（OKF v0.3 §12）。それ以降は、最新の 1.x の本文が、それ以前の 1.x で書かれたバンドルもカバーすると読みます。そうなれば、参照ファイルは 1 つで足ります。エージェントが触るバンドルがすべて同じバージョンを宣言していて、そのすべてを自分たちで管理しているなら、今日でもファイルは 1 つで足ります。

## どう確かめたか

これは `reasoned` です。公開されているスキルを 1 つ読んだことと、仕様のバージョン方針から導いたものです。このスキルは作っておらず、使うエージェントがバージョンの間違いを減らすかどうかも測っていません。
