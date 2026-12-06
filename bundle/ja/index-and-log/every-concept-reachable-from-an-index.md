---
type: Practice
title: すべてのコンセプトがインデックスからたどれることをチェックし、足りない行を出力する
description: 仕様はインデックスを必須にしていませんが、どのインデックスからもリンクされていないページは読み手に見つかりません。ルートのインデックスからたどれることをチェックし、足すべき行と足す先のインデックスファイルをチェックがそのまま出力するようにします。
tags: [index, checks, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/every-concept-reachable-from-an-index.md
x-okfbp-source-sha256: "b54ce4f729298812ab86c8fcb3755f90b3624d375c25a6ca00ef712765d5e5f9"
---

# すべてのコンセプトがインデックスからたどれることをチェックし、足りない行を出力する

バンドルのルートの `index.md` から読み始める読み手には、インデックスからリンクされたページしか見えません。そこで「すべてのコンセプトがルートのインデックスからたどれる」ことをチェックするようにしました。たどれないページがあると、チェックは直すための行を出力します。書き手は行の書き方を考えずに、そのままコピーできます。

## 仕様が委ねていること

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は、インデックスを任意にしています。`index.md` はバンドルのどの階層にも置いてよく（MAY）、プロデューサーが生成してもかまいません（OKF v0.3 §8）。コンシューマーは `index.md` が無いことを理由にバンドルを拒否してはならず（MUST NOT）、自分でインデックスを作ってもかまいません（OKF v0.3 §8, §11）。つまり、インデックスからたどれることは適合の条件ではありません。人もエージェントもインデックスから読み始めるので、自分たちで足した規則です。

## 起きたこと

このバンドルのページの多くは、コーディングエージェントが書いたり編集したりしています。繰り返し起きたのは、小さく機械的な間違いでした。どのインデックスにも行が無い新しいページ、語彙に無い `type`、別のディレクトリを基準に書いた相対パスです。ルールは文章で書いてありました（「ページをインデックスに足す」）。しかし、文章のルールは必要なときに読まれるとは限りません。インデックスの行が無くても目に見える不具合は起きないので、誰かがそのページを探すまで気づきませんでした。

## 対応

チェッカーはバンドルのルートの `index.md` から始めてインデックスファイルのリンクをたどり、到達したコンセプトすべてに印を付けます。到達しなかったコンセプトについては、ページのディレクトリから上へたどっていちばん近い `index.md` を見つけ、そこに足す行を出力します。行はそのページ自身の `title` と `description` から、仕様がインデックス項目に定める形で作ります（OKF v0.3 §8）。

```text
cards/retry-with-jitter.md: not reachable from index.md. Add this line to cards/index.md:
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay so that clients that failed together do not retry together.
```

擬似コードにすると次のとおりです。

```python
reached = follow_index_links(bundle / "index.md")    # root index, then each index it links to
for page in concepts(bundle):
    if page in reached:
        continue
    index = nearest_index(page)                       # first index.md walking up from the page
    target = relpath(page, index.parent)
    print(f"{page}: not reachable from index.md. Add this line to {index}:")
    print(f"* [{page.title}]({target}) - {page.description}")
```

大きなバンドルでは、いちばん近いインデックスを選ぶことが重要です。カードはカードのインデックスに入れるもので、セクション見出しが並ぶルートのインデックスに入れるものではありません。足す先まで出力すれば、書き手が間違えやすいもう 1 つの判断が要らなくなります。

同じチェックは、インデックスのほかの問題も見つけて失敗します。

- インデックスのリンクが、存在しないファイルを指している
- ルートの `index.md` が無いバンドル
- `okf_version` が無いルートの `index.md`（仕様は、プロデューサーが含めるべき（SHOULD）としています（OKF v0.3 §8.1））
- ルートより下の `index.md` に frontmatter がある（仕様は frontmatter をルートのためのものとしています（OKF v0.3 §8））

チェックに止められた書き手が従う規則は、チェックと同じメッセージと直し方を載せた表にしてあるので、チェックと文章が食い違いません。[チェックに、足す行を出力させる](../agents/let-the-checker-write-the-line.md)と[書いた規則でなくチェックで形式を強制する](../checks/enforce-with-checks-not-prose.md)を参照してください。

## コストと、向かない場合

ページを 1 つ足すたびにインデックスに 1 行を足し、1 つ消すたびに 1 行を消す必要があります。チェックはすべてのバンドルの全ページを読むので、ファイルが数千になると速さが問題になります。[チェックを速くする](../checks/make-the-checker-fast.md)を参照してください。出力される行の質は、そのページの `description` で決まります。これも `description` を必須にしている理由の 1 つです。[title と description を必須にする](../frontmatter/require-three-keys.md)を参照してください。

仕様が認めているとおり（OKF v0.3 §8）、frontmatter からインデックスを生成するなら、すべてのページが仕組みのうえで必ずたどれるので、このチェックは要りません。生成できるなら生成してください。

## 根拠

`experienced` です。エージェントがページを書くと、上の間違いが繰り返し起きました。チェックが足すべき行をそのまま出力するようになってからは、直す作業はその行をコピーするだけになりました。変更の前後で、それぞれの間違いが何回起きたかは数えていません。
