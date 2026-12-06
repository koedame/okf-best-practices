---
type: Practice
title: インデックスをルックアップテーブルとして使えるよう description を書く
description: 読み手が探す言葉を各 description に入れ、インデックスを 1 つ読めば、ページを開かずに「これについてのページはあるか」に答えられるようにします。約 1,000 枚のリファレンスカードのライブラリでは、各 description にそのカードの用途を書いています。
tags: [index, description]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "526c818cae91c4b3791fca9fd9088a719ee9dfd491bd8f6e92a4346ca887647f"
---

# インデックスをルックアップテーブルとして使えるよう description を書く

インデックスがルックアップテーブルとして働くのは、人が探す言葉が各行に入っているときだけです。私たちは、インデックスを眺める読み手がその 1 行だけで、そのページが自分の疑問に答えるかどうかを判断できるように、`description` を書いています。これは私たちが決めた規則で、効果を測ったものではありません。

## 状況

バンドルで最大のセクションは、約 1,000 枚のリファレンスカードのライブラリです。カード 1 枚が、再利用できる考え方を 1 つ説明しています。インデックスはカード 1 枚につき 1 行、約 1,000 行です。タイトルは考え方の名前を示すだけで、読み手は問題を抱えてやって来るので、タイトルだけでカードを探すために 1,000 行を読む人はいません。

## 私たちがしたこと

各カードの description には、その考え方が何か、どこに当てはまるかを、役に立つ状況で使われる言葉で書きます。インデックスの行は、[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)がインデックス項目に勧めているとおり、description をそのまま繰り返します（OKF v0.3 §8）。

考え方の名前を示すだけの description は次のとおりです。

```markdown
* [Retry with jitter](retry-with-jitter.md) - A pattern for retries.
* [Circuit breaker](circuit-breaker.md) - A resilience pattern.
```

読み手が探す言葉で引っかかる description は次のとおりです。

```markdown
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay; use for HTTP clients, queue consumers and scheduled jobs that fail together.
* [Circuit breaker](circuit-breaker.md) - Stop calling a failing dependency for a cool-down period; use when timeouts pile up and exhaust worker threads.
```

「scheduled jobs」や「worker threads」を探す読み手は、インデックスファイルを読むか検索すれば、カードを 1 枚も開かずに該当する行を見つけられます。

私たちの書き方のルールは次のとおりです。

- 1 文か 2 文で書きます。1 文目は、そのページが主張すること、または含むものを述べます。必要なら 2 文目で、どこに当てはまるかを示します。
- インデックスの行には、frontmatter の `description` と同じ文を使います。1 つの文を 2 か所に置き、ずれを出しません。

仕様は `description` を 1 文としています（OKF v0.3 §4.1）。私たちは、ページが何であるかと、どこに当てはまるかを 1 文で言い切れないときに限り、2 文目を認めています。厳密に 1 文にとどめたいなら、上の例のようにセミコロンを使えば同じ働きをします。

## 役に立つ場面と、立たない場面

これは、何があるかを見えるようにするものです。エージェントの回答を良くするものではありません。私たちの試験では、特徴的な語を検索すれば答えが見つかる質問は、OKF の構造があってもなくても結果が同じでした。[OKF の構造は回答の正確さを上げなかった](../agents/structure-did-not-raise-accuracy.md)と[検索が届く質問では、OKF の構造は役に立たなかった](../compare/okf-and-search.md)を参照してください。ルックアップテーブルとして読めるインデックスの価値は、人にもエージェントにも全体が一度に見え、検索しようとは思わなかったものまで目に入ることです。

## コストと、やらないほうがよい場合

description が長くなり、インデックスも長くなります。1,000 行のインデックスは、すべての行が役に立つとしても長いものです。[インデックスは想定より大きくなる](indexes-grow.md)と[常時読み込まれるコンテキストにインデックスを置かない](indexes-in-always-loaded-context.md)を参照してください。読み手の言葉を見越した description を書くには、そのページを読む必要があります。これは、[description は読んでから書く](../frontmatter/write-descriptions-by-reading.md)のと同じコストです。

読み手がいつもエラーコードや関数名のような一意の名前を持ってくるなら、普通の検索でページが見つかります。その場合、description は一致を確かめられれば足ります。

## どう確かめたか

これは `reasoned` です。カードを OKF に移すときにこの規則を決めました。ブラウズできるインデックスが、この形式を採用した理由の 1 つだったからです。読み手がインデックスからカードを見つけられた頻度は測っていません。この description と短い description の比較もしていません。試すなら、探しても見つからない場合を測ってください。つまり、正しいページがあったのに、読み手がインデックスから見つけられなかった質問です。
