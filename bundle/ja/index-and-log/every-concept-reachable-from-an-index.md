---
type: Practice
title: すべてのコンセプトがインデックスから辿れることを検査し、足りない行を出力する
description: 仕様はインデックスを必須にしていませんが、どのインデックスからもリンクされていないページは、読み手に見つけてもらえません。ルートのインデックスから辿れることを検査にし、足すべき行と足す先のインデックスファイルを、検査が正確に出力するようにします。
tags: [index, checks, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/every-concept-reachable-from-an-index.md
x-okfbp-source-sha256: "b54ce4f729298812ab86c8fcb3755f90b3624d375c25a6ca00ef712765d5e5f9"
---

# すべてのコンセプトがインデックスから辿れることを検査し、足りない行を出力する

バンドルのルートの `index.md` から読み始める読み手に見えるのは、インデックスがリンクしているページだけです。私たちは「すべてのコンセプトがルートのインデックスから辿れる」ことを検査にしました。辿れないページがあると、検査は直すための行を出力します。書き手は行を考えずに、そのままコピーできます。

## 仕様が委ねていること

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は、インデックスを任意にしています。`index.md` はバンドルのどの階層にも置いてよく（MAY）、プロデューサーが生成してもかまいません (OKF v0.3 §8)。コンシューマーは `index.md` が無いことを理由にバンドルを拒否してはならず（MUST NOT）、自分でインデックスを作ってもかまいません (OKF v0.3 §8, §11)。つまり、辿れることは適合の規則ではありません。人もエージェントも読み手はインデックスから始めるので、私たちが自分で足した規則です。

## 何が起きたか

私たちのページの多くは、コーディングエージェントが書いたり編集したりします。繰り返し出た間違いは、小さく機械的なものでした。どのインデックスにも行が無い新しいページ、語彙に無い `type`、違うディレクトリを基準に書いた相対パスです。ルールは書いてありました（「ページをインデックスに足す」）。しかし、書かれたルールは必要な瞬間に読まれるとは限りません。インデックスの行が無くても目に見える不具合は起きないので、誰かがそのページを探すまで気づきませんでした。

## 私たちがしたこと

検査はバンドルのルートの `index.md` から始めて、インデックスファイルのリンクを辿り、到達したコンセプトすべてに印を付けます。到達しなかったコンセプトごとに、ページのディレクトリから上へ辿って最も近い `index.md` を見つけ、そこに足す行を出力します。行はそのページ自身の `title` と `description` から、仕様がインデックス項目に定める形で作ります (OKF v0.3 §8)。

```text
cards/retry-with-jitter.md: not reachable from index.md. Add this line to cards/index.md:
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay so that clients that failed together do not retry together.
```

擬似コードでは次のとおりです。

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

大きなバンドルでは、最も近いインデックスであることが重要です。カードはカードのインデックスに入れるもので、セクション見出しが並ぶルートのインデックスに入れるものではありません。足し先まで出力すれば、書き手が間違えやすい 2 つ目の判断がなくなります。

同じ検査は、見つかった他のインデックスの問題でも失敗します。

- インデックスのリンクが、存在しないファイルを指している
- ルートの `index.md` が無いバンドル
- `okf_version` が無いルートの `index.md`（仕様は、プロデューサーが含めるべき（SHOULD）としています (OKF v0.3 §8.1)）
- ルートより下の `index.md` に frontmatter がある（仕様は frontmatter をルートのためのものとしています (OKF v0.3 §8)）

検査に止められた書き手が従う規則は、同じメッセージと直し方を載せた表にしてあるので、検査と文章が食い違うことはありません。[検査に、足す行を出力させる](../agents/let-the-checker-write-the-line.md)と[書いた規則でなく検査で形式を強制する](../checks/enforce-with-checks-not-prose.md)を参照してください。

## コストと、やらないほうがよい場合

ページを 1 つ足すたびにインデックスの 1 行が、ページを 1 つ消すたびに 1 行の削除が必要になります。検査はすべてのバンドルのすべてのページを読むので、ファイルが数千になると速さが問題になります。[検査を速くする](../checks/make-the-checker-fast.md)を参照してください。出力される行の質は、そのページの `description` で決まります。`description` を必須にしている理由の 1 つです。[title と description を必須にする](../frontmatter/require-three-keys.md)を参照してください。

仕様が認めているとおり (OKF v0.3 §8)、frontmatter からインデックスを生成するなら、すべてのページは構造上必ず辿れるので、この検査は要りません。代わりに生成してください。

## どうやって知ったか

これは `experienced` です。エージェントがページを書くと、上の間違いが繰り返し起きました。検査が正確な行を出力するようになってからは、直す作業はその行をコピーすることになりました。変更の前後で、間違いがそれぞれ何回起きたかは数えていません。
