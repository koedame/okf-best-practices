---
type: Pitfall
title: "テンプレートからコピーしたページは type Template のまま残る"
description: "テンプレートのファイル自体が type Template のコンセプトだと、そこからコピーしたページは間違った type で始まり、仕様は何も指摘しません。期待する type をディレクトリに結びつけ、チェックには直すべき行を名指しさせてください。"
tags: [frontmatter, type, templates]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/template-type-left-behind.md
x-okfbp-source-sha256: "c426fc04f0cadce12710c21d912d1e330f6f271ea2d99cfc599436695ccb4d5a"
---

# テンプレートからコピーしたページは type Template のまま残る

バンドルの中にあるテンプレートも、ほかのページと同じように `type` が要り、`Template` が当然の値です。そこからコピーしたページはすべて、誰かが思い出して変えるまで、`type: Template` を引き継ぎます。この隙間に気づいてチェックを足しました。すり抜けたページの数はわかりません。

## 状況

決定レコードは 1 つのディレクトリにあり、その隣にテンプレートのファイルがあります。私たちのルールは、バンドルのすべてのページに `type` を求めるので、テンプレートも 1 つ持っています。

```markdown
---
type: Template  # change to Decision after copying
title: "DR-XXXX: Title"
description: What was decided, in one sentence
# status: draft while proposed; deprecated plus superseded_by when replaced
---
```

書き手はファイルをコピーし、title、description、本文を埋めて、コミットします。コメントを読まなければ、新しいレコードは `type: Template` のままです。

一般的なチェックは、どれもこれを捕まえません。[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は、どんな type も受け入れます（OKF v0.3 §4.1）。語彙のチェックも通ります。`Template` は語彙にあるからです。テンプレート自体がその type を使っているからです。そのレコードは、種類が間違った、有効なコンセプトです。`type: Decision` で絞り込む読み手にはそれが見えず、インデックスの行は普通に見えます。

## 私たちがしたこと

期待する type を場所に結びつけました。決定レコードのディレクトリでは、テンプレートを除くすべてのページが `type: Decision` を持たなければなりません。メッセージには、直すべき行と、考えられる原因を書きます。

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

テンプレートの `type` の行にも、同じ注意書きをインラインのコメントで入れています。書き手が frontmatter を編集するときに目が行く場所です。YAML は `#` の後ろのテキストをコメントとして扱うので、テンプレートは今でも `type: Template` として解析されます。

テンプレートのコメントでは `status` にも触れています。提案中のレコードには `status: draft` が要り、置き換えられたレコードには `status: deprecated` と `superseded_by` が要ります（OKF v0.3 §5.4）。ページに frontmatter を足すコマンドには、両方のオプションを足したので、書き手がキーを手で打つ必要はありません。[status の値は 3 つ](../trust/three-status-values.md)と[削除せず置き換える](../people/supersede-dont-delete.md)を参照してください。

## 別の方法

テンプレートに `type` をまったく付けないこともできます。空でない `type` のないファイルはコンセプトではなく、読み手は読み飛ばします（OKF v0.3 §3.2）。そうすると、コピーしたページは `type` を持たず、「type は必須」のチェックが、特別なルールなしで捕まえます。コストは別の場所に移ります。テンプレートは、意図してコンセプトにしない Markdown ファイルのリストに、理由つきで載せる必要があり（[frontmatter を付けられない Markdown は、理由つきの除外表に置く](../adopt/exclusions-need-reasons.md)を参照）、テンプレートは、完全な frontmatter ブロックがどんな形かを、書き手に示せなくなります。私たちは、テンプレートをコンセプトのままにして、ディレクトリのルールを足しました。

## コスト

チェッカーに、ディレクトリを手がかりにするルールが 1 つ増えます。決定レコードが複数の場所に置かれうるなら、ルールには、ファイル名のパターンのような、それを見分ける方法が要ります。同じ方法は、ページが 1 つの type を共有し、たいていテンプレートから作り始めるディレクトリなら、どこにでも使えます。

## どう確かめたか

`reasoned` です。テンプレートの type がすべてのコピーに引き継がれることに気づいて、チェックとコメントを足しました。チェックができる前に、間違った type のままコミットされたレコードがあったのか、あったなら何件かは、記録していません。バンドルにすでにテンプレートがあるなら、テンプレートのファイル以外で `type: Template` を検索してください。見つかった件数が、このページで扱っている問題の件数です。
