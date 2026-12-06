---
type: Pitfall
title: OKF では脚注と Wiki リンクの意味が違う
description: OKF は脚注のラベルを sources への参照として読むため、通常の脚注は検証ツールの警告を出し、[[wikilink]] はそもそもリンクとして扱いません。私たちは脚注をそのまま残し、Wiki リンクの使用をやめ、本文中のリンク切れはエラーでなく情報として報告しています。
tags: [links, markdown, validation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/footnotes-and-wikilinks.md
x-okfbp-source-sha256: "6e5f85d458c38ee9fd9de0f793eddb27cfed4e57b704d7e89dafeaef5c1ea25e"
---

# OKF では脚注と Wiki リンクの意味が違う

2 つの Markdown の習慣は、そのままでは持ち込みにくいものです。脚注は使えますが、OKF はそのラベルが `sources` のエントリを指すことを期待します。`[[wikilink]]` は、OKF ではリンクではありません。ページを移す前に、それぞれをどうするか決めてください。

## 何が起きたか

### 脚注

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は、本文に GFM の表と `[^label]` の脚注を伴う CommonMark を認めています (OKF v0.3 §4.2)。仕様は脚注に役割も与えています。主張の出典を示すには、`sources` のエントリの `id` を脚注のラベルに使います (OKF v0.3 §4.2, §5.1)。

```markdown
---
type: Reference
title: Request limits
sources:
  - id: api-docs
    resource: https://api.example.com/docs/limits
---

Each key may send 600 requests per minute.[^api-docs]

[^api-docs]: Rate limits section of the public API documentation.
```

私たちのハウツーのページには、脚注を普通の使い方、つまり補足として使っているものがありました。

```markdown
Run the migration after 22:00.[^why]

[^why]: Fewer jobs are running then.
```

公式の検証ツールを私たちのバンドルに回すと、脚注に対応する `sources` のエントリがないという警告が 17 件出ました。17 件すべてが、あるハウツーのページ群からでした。

### Wiki リンク

ノートを取るツールで書かれたページは、よく `[[Page name]]` でリンクします。仕様は明確です。リンクはインラインの `[text](target)` リンクと参照式リンクであり、`[[wikilink]]` はリンクではありません (OKF v0.3 §6.1)。バンドルを読むツールには、角括弧がそのまま見えます。その関係は、バンドルグラフには存在しません (OKF v0.3 §6.4)。

## 私たちがしたこと

**17 件の脚注はそのままにしました。** 有効な Markdown で、有効な OKF です。警告は助言であり、適合の失敗ではありません。バンドルが適合するのは、すべての `.md` ファイルの frontmatter が YAML のマッピングとして解析でき、予約ファイルが規則に従っているときです (OKF v0.3 §11)。私たちが `sources` を書くのは、設計ページを、それが説明するファイルと突き合わせて追っている 1 つのバンドルだけです（[情報源に追従すべきページにだけ信頼フィールドを置く](../trust/trust-fields-where-they-pay.md)を参照）。警告を消すためにハウツーのページへ `sources` のエントリを足すと、私たちのどのツールも読まないフィールドを増やすことになったでしょう。

**Wiki リンクは使いません。** 私たちの書き方のガイドとトレーサビリティのツールは、通常の Markdown リンクだけを使います。決定レコードや用語集の項目のような参照ページへのリンクは、通常の本文のリンクです。

**本文のリンク切れは、エラーでなく情報です。** コンシューマーはリンク切れを受け入れなければなりません (OKF v0.3 §6.1, §11)。私たちは、存在しないページへの本文のリンクを、まだ書かれていない知識を指しているのかもしれないと読み、トレーサビリティのツールでは情報レベルで報告し、ビルドは失敗させません。`superseded_by` のようなパスフィールドの値が壊れている場合は別で、こちらは失敗させます（[superseded_by はページからの相対パスで書く](superseded-by-needs-bundle-paths.md)を参照）。

## コストと、やらないほうがよい場合

- 17 件の警告は、検証ツールを回すたびに残ります。出力を読む人は、それが想定内だと知っている必要があります。チームがすべての警告をタスクとして扱うなら、代わりに脚注を普通の文か括弧に変えてください。
- Wiki リンクを Markdown のリンクに変えるには、ページ名を 1 つずつパスに解決する必要があります。
- どこでも `sources` を使うなら、補足の脚注はあいまいになります。読み手が出典とコメントを区別できなくなるからです。その場合、脚注は出典のためだけにとっておいてください。

## どうやって知ったか

`experienced` です。脚注の件数は、私たちのバンドルに公式の検証ツールを 1 回回した結果で、警告は 17 件、すべてあるハウツーのページ群の通常の脚注からでした。Wiki リンクの規則とリンク切れのレベルは、仕様の文面をもとに私たちが決めた設計規則です。Wiki リンクを多用したコレクションを移行したことはないので、それについての数字はありません。
