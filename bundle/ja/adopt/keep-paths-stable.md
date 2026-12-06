---
type: Practice
title: "移行してもファイル名と場所は変えない"
description: "コンセプトの ID はパスで、ほかのファイルはすでにパスでページを指しています。移行は、frontmatter とインデックスの 1 行を足して行い、ファイルの移動や名前の変更はしないでください。"
tags: [adoption, migration, paths]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "50afd55f06e10c65b4dd9b5c7cf2b248602d9f3a267fb3357149fc3f9aa82491"
---

# 移行してもファイル名と場所は変えない

ページの移行は、frontmatter とインデックスの 1 行を足して行います。同じ段階でページを移動したり、名前を変えたりしないでください。パスは、ほかのファイルがすでにページを見つけるために使っているもので、OKF ではコンセプトの ID が、バンドル内のパスです（[OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）。

## 起きたこと

約 360 ページを移行する前に、何がそれらを指しているかを調べました。エージェントの指示ファイル、ルールファイル、スクリプトが、ドキュメントのページをパスで参照していました。決定レコードの名前には番号が付いており、その番号が約 190 の参照の宛先でした。

移行は、整理したくなる時期です。ページをより整った階層にまとめる、番号のプレフィックスを外す、名前をそろえる、といったことです。移動のたびに、それらの参照のどれかが壊れ、見落とした 1 つは、誰かがたどったときに初めてわかるだろうと予想しました。

## 私たちがしたこと

すべてのファイルを、元の名前のまま、元の場所に置きました。ページの移行で変わるのは、最初の数行と、そのバンドルのインデックスの 1 行だけでした。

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

本文は変えませんでした。既存のリンク、スクリプトのパス、引用された番号は、すべて動き続けました。

## コストと、やらないほうがよい場合

- **古い名前が残る。** OKF より前の名前は、プレフィックスも不統一も残ります。ディレクトリの階層も、いま設計するならこうするという形ではなく、もとのままです。
- **あとで移すと、ページあたりのコストが高くなる。** あとでコンセプトを移すときは、仕様は、古いパスに `status: deprecated` を持つ短いコンセプトを残し、`superseded_by` で新しいものを指すよう求めています（OKF v0.3 §5.4）。移したページごとにスタブが 1 つ、ずっと残ります。

移行の最中に構造を作り直すのは、入ってくる参照が少なく、そのすべてを見つけられる場合か、別の理由でどのみち作り直す場合に限ってください。そのときも、frontmatter とは別の変更として行い、レビュアーがファイルを移動するコミットとメタデータを足すコミットを区別できるようにし、古いパスには deprecated のスタブを残します。ツールがたどれるように `superseded_by` を書く方法は、[superseded_by にはバンドルのパスが要る](../links/superseded-by-needs-bundle-paths.md)にあります。

## どう確かめたか

`anticipated` です。ファイルを動かして壊れた数を数えたのではなく、壊れるのを避けました。番号つきの決定レコードへの約 190 の参照という数は、検索から来ています。コンセプトの ID がパスであるという規則は仕様にあり（OKF v0.3 §2）、移動したコンセプトの deprecated スタブの規則も同様です（OKF v0.3 §5.4）。
