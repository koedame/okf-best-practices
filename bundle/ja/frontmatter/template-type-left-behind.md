---
type: Pitfall
title: "テンプレートからコピーしたページは type Template のまま残る"
description: "テンプレートのファイル自体が type Template のコンセプトだと、そこからコピーしたページは間違った type のまま始まり、仕様に沿ったチェックでは何も指摘されません。ディレクトリごとに期待する type を決め、チェックのメッセージで直すべき行を示してください。"
tags: [frontmatter, type, templates]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/template-type-left-behind.md
x-okfbp-source-sha256: "c426fc04f0cadce12710c21d912d1e330f6f271ea2d99cfc599436695ccb4d5a"
---

# テンプレートからコピーしたページは type Template のまま残る

バンドルの中にあるテンプレートにも、ほかのページと同じく `type` が要り、値は `Template` にするのが自然です。するとコピーしたページはどれも、誰かが気づいて変えるまで `type: Template` を引き継ぎます。この抜け穴に気づいてチェックを足しました。それまでにすり抜けたページの数はわかりません。

## 状況

決定レコードは 1 つのディレクトリにまとまっていて、同じ場所にテンプレートのファイルがあります。このバンドルのルールではすべてのページに `type` が必須なので、テンプレートにも `type` があります。

```markdown
---
type: Template  # change to Decision after copying
title: "DR-XXXX: Title"
description: What was decided, in one sentence
# status: draft while proposed; deprecated plus superseded_by when replaced
---
```

書き手はファイルをコピーし、title、description、本文を埋めてコミットします。コメントを読み飛ばせば、新しいレコードは `type: Template` のままです。

汎用のチェックでは、どれもこれを検出できません。[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)はどんな type も受け入れます（OKF v0.3 §4.1）。語彙のチェックも通ります。テンプレート自体がその type を使っているので、`Template` は語彙に入っているからです。このレコードは、種類が間違っているだけの有効なコンセプトです。`type: Decision` で絞り込む読み手からは見えず、インデックスの行は何も問題がないように見えます。

## 対応

ディレクトリごとに期待する type を決めました。決定レコードのディレクトリでは、テンプレートを除くすべてのページが `type: Decision` でなければなりません。メッセージには、直すべき行と考えられる原因を書きます。

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

テンプレートの `type` の行にも、同じ注意書きを行末のコメントで入れています。書き手が frontmatter を編集するときに目に入る位置です。YAML は `#` より後ろをコメントとして扱うので、テンプレートは変わらず `type: Template` として解析されます。

テンプレートのコメントでは `status` にも触れています。提案中のレコードには `status: draft`、置き換えられたレコードには `status: deprecated` と `superseded_by` が要ります（OKF v0.3 §5.4）。ページに frontmatter を足すコマンドにはこの 2 つのオプションを加えたので、書き手がキーを手で打つ必要はありません。[status の値は 3 つ](../trust/three-status-values.md)と[削除せず置き換える](../people/supersede-dont-delete.md)を参照してください。

## 別の方法

テンプレートに `type` を付けないという方法もあります。空でない `type` がないファイルはコンセプトではないので、読み手は読み飛ばします（OKF v0.3 §3.2）。そうすれば、コピーしたページにも `type` がなく、「type は必須」のチェックが特別なルールなしで検出します。ただしコストは別の所に移ります。テンプレートを、意図してコンセプトにしない Markdown ファイルのリストに理由つきで載せる必要があり（[frontmatter を付けられない Markdown は、理由つきの除外表に置く](../adopt/exclusions-need-reasons.md)を参照）、完全な frontmatter ブロックがどういう形かをテンプレートで書き手に示せなくなります。このバンドルでは、テンプレートをコンセプトのままにして、ディレクトリのルールを足しました。

## コスト

チェッカーに、ディレクトリで判定するルールが 1 つ増えます。決定レコードが複数の場所に置かれる可能性があるなら、ファイル名のパターンなど、決定レコードを見分ける方法がルールに要ります。同じ方法は、どのページも同じ type で、たいていテンプレートから書き始めるディレクトリなら、どこでも使えます。

## 根拠

`reasoned` です。テンプレートの type がすべてのコピーに引き継がれることに気づいて、チェックとコメントを足しました。チェックを作る前に間違った type のままコミットされたレコードがあったか、あったなら何件かは記録していません。バンドルにすでにテンプレートがあるなら、テンプレートのファイル以外で `type: Template` を検索してください。見つかった件数が、そのバンドルでこの問題が起きている件数です。
