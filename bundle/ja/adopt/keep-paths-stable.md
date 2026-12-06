---
type: Practice
title: "移行してもファイル名と場所は変えない"
description: "コンセプトの ID はパスそのもので、ほかのファイルもすでにパスでページを参照しています。移行では frontmatter とインデックスの 1 行を足すだけにして、ファイルの移動や名前の変更はしないでください。"
tags: [adoption, migration, paths]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "50afd55f06e10c65b4dd9b5c7cf2b248602d9f3a267fb3357149fc3f9aa82491"
---

# 移行してもファイル名と場所は変えない

ページの移行では、frontmatter とインデックスの 1 行を足すだけにします。同じ作業でページを移動したり、名前を変えたりしないでください。ほかのファイルはすでにパスでページを参照しており、OKF でもコンセプトの ID はバンドル内のパスです（[OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）。

## 起きたこと

約 360 ページを移行する前に、どこからそれらのページが参照されているかを調べました。エージェントの指示ファイル、ルールファイル、スクリプトが、ドキュメントのページをパスで参照していました。決定レコードの名前には番号が付いており、その番号が約 190 か所から参照されていました。

移行のときは、ついでに整理したくなります。ページをすっきりした階層にまとめ直す、番号のプレフィックスを外す、名前をそろえる、といったことです。しかし移動するたびにどれかの参照が壊れ、見落とした 1 つは、誰かがリンクをたどったときに初めて発覚するだろうと予想しました。

## 対応

すべてのファイルを、元の名前のまま元の場所に置きました。ページの移行で変わったのは、先頭の数行と、そのバンドルのインデックスの 1 行だけです。

```diff
+---
+type: Decision
+title: "Decision 0007: Use a queue for outbound mail"
+description: Outbound mail goes through a queue so a slow provider cannot block requests.
+---
+
 # Decision 0007: Use a queue for outbound mail

 ## Status
```

```diff
 * [Decision 0006: Keep sessions server-side](0006-server-side-sessions.md) - ...
+* [Decision 0007: Use a queue for outbound mail](0007-use-a-queue.md) - Outbound mail goes through a queue so a slow provider cannot block requests.
```

本文は変えていません。既存のリンク、スクリプトのパス、引用された番号は、すべてそのまま使えました。

## コストと、向かない場合

- **古い名前が残る**。OKF 以前の名前が、プレフィックスも表記の揺れもそのまま残ります。ディレクトリの階層も、いま設計するならこうする、という形ではなく元のままです。
- **あとで移すと、1 ページあたりのコストが上がる**。あとでコンセプトを移すときは、古いパスに `status: deprecated` を持つ短いコンセプトを残し、`superseded_by` で新しいコンセプトを指すよう仕様が求めています（OKF v0.3 §5.4）。移したページの数だけスタブがずっと残ります。

移行の最中に構造を作り直すのは、そのページへの参照が少なくて全部を見つけられる場合か、別の理由でどのみち作り直す場合に限ってください。その場合も frontmatter とは別の変更にして、ファイルを移動するコミットとメタデータを足すコミットをレビュアーが区別できるようにし、古いパスには deprecated のスタブを残します。ツールがたどれるように `superseded_by` を書く方法は、[superseded_by にはバンドルのパスが要る](../links/superseded-by-needs-bundle-paths.md)にあります。

## 根拠

`anticipated` です。ファイルを動かして壊れた数を確かめたのではなく、壊れる前に避けました。番号の付いた決定レコードへの参照が約 190 か所という数は、検索で数えたものです。コンセプトの ID がパスであるという規則も、移動したコンセプトに deprecated のスタブを残す規則も、仕様にあります（OKF v0.3 §2、§5.4）。
