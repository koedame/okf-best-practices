---
type: Pitfall
title: "テンプレートからコピーしたページは type Template のまま残る"
description: "テンプレートのファイル自体が type Template のコンセプトだと、そこからコピーしたページは間違った type のまま始まり、仕様に沿ったチェックでは何も指摘されません。ディレクトリごとに期待する type を決め、チェックのメッセージで直すべき行を示してください。"
tags: [frontmatter, type, templates]
x-okfbp-nav-title: "テンプレート由来の type"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/template-type-left-behind.md
x-okfbp-source-sha256: "6fc9f2472595f5472b2df6256ff29e7f53060601b9d8ee20205df7fe6aa8b50c"
---

# テンプレートからコピーしたページは type Template のまま残る

バンドルの中にあるテンプレートにも、ほかのページと同じく `type` が要り、値は `Template` にするのが自然です。するとコピーしたページはどれも、誰かが気づいて変えるまで `type: Template` を引き継ぎます。この抜け穴に気づいた時点でチェックを足しました。履歴を見ると、テンプレートの type のままコミットされたレコードは一度もなかったので、チェックが何件を止めたかは言えません。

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

汎用のチェックでは、これを 1 つも検出できません。実際に試して確かめました。[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)はどんな type も受け入れます（OKF v0.3 §4.1）。語彙のチェックも通ります。テンプレート自体がその type を使っているので、`Template` は語彙に入っているからです。このレコードは、種類が間違っているだけの有効なコンセプトです。`type: Decision` で絞り込む読み手からは見えず、インデックスの行は何も問題がないように見えます。

バンドルのコピーで、テンプレートをコピーして新しいレコードを作り、title と description だけを埋め、インデックスに行を足して、公式バリデーターを実行しました。新しいレコードについては何も報告されませんでした。

## 対応

ディレクトリごとに期待する type を決めました。決定レコードのディレクトリでは、テンプレートを除くすべてのページが `type: Decision` でなければなりません。メッセージには、直すべき行と考えられる原因を書きます。

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

このチェックは、テンプレートに type を付けたのと同じ変更で足したので、チェックのない期間はありませんでした。それ以来、約 35 のレコードが加わりました。`type: Template` のままリポジトリに入ったものも、テンプレートのコメント行を残したままのものも 1 つもありません。バージョン履歴の全体で `type: Template` を検索しても、見つかるのはテンプレート自身だけです。チェックはコミットの前に走り、ログを残さないので、書き手を何回止めたかはわかりません。

テンプレートの `type` の行にも、同じ注意書きを行末のコメントで入れています。書き手が frontmatter を編集するときに目に入る位置です。YAML は `#` より後ろをコメントとして扱うので、テンプレートは変わらず `type: Template` として解析されます。

テンプレートのコメントでは `status` にも触れています。提案中のレコードには `status: draft`、置き換えられたレコードには `status: deprecated` と `superseded_by` が要ります（OKF v0.3 §5.4）。ページに frontmatter を足すコマンドにはこの 2 つのオプションを加えたので、書き手がキーを手で打つ必要はありません。[status の値は 3 つ](../trust/three-status-values.md)と[削除せず置き換える](../people/supersede-dont-delete.md)を参照してください。

## 別の方法

テンプレートに `type` を付けないという方法もあります。空でない `type` がないファイルはコンセプトではないので、読み手は読み飛ばします（OKF v0.3 §3.2）。そうすれば、コピーしたページにも `type` がなく、「type は必須」のチェックが特別なルールなしで検出します。公式バリデーターも、そうしたファイルに「コンセプトではない」と警告します。同じテスト用のコピーから `type` の行を消したときに、そう出ることを確かめました。ただしコストは別の所に移ります。テンプレートを、意図してコンセプトにしない Markdown ファイルのリストに理由つきで載せる必要があり（[frontmatter を付けられない Markdown は、理由つきの除外表に置く](../adopt/exclusions-need-reasons.md)を参照）、完全な frontmatter ブロックがどういう形かをテンプレートで書き手に示せなくなります。このバンドルでは、テンプレートをコンセプトのままにして、ディレクトリのルールを足しました。

## コスト

チェッカーに、ディレクトリで判定するルールが 1 つ増えます。決定レコードが複数の場所に置かれる可能性があるなら、ファイル名のパターンなど、決定レコードを見分ける方法がルールに要ります。同じ方法は、どのページも同じ type で、たいていテンプレートから書き始めるディレクトリなら、どこでも使えます。

## 根拠

`measured` です。この抜け穴は、決定レコードのコピーで 1 回だけ実行した実験で測りました。テンプレートからコピーした `type: Template` のレコードは、公式バリデーターを指摘なしで通り、自作のチェッカーは直すべき行を示しました。代わりに `type` の行を消すと、バリデーターはファイルがコンセプトではないと警告し、自作のチェッカーは type がないと報告しました。

小さなチームが保守する 1 つのリポジトリのバージョン履歴も検索しました。テンプレートに type を付けてから加わった約 35 のレコードを通して、テンプレート以外に `type: Template` だったページは 1 つもありません。この件数からわかるのは、間違った type がコミットされなかったことだけです。チェックが何件を防いだかはわかりません。チェックは最初からあり、コミット前の実行は記録されないからです。

バンドルにすでにテンプレートがあるなら、テンプレートのファイル以外で `type: Template` を検索してください。見つかった件数が、そのバンドルでこの問題が起きている件数です。
