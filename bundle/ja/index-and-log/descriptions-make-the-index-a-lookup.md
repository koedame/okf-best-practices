---
type: Practice
title: インデックスをルックアップテーブルとして使えるよう description を書く
description: 読み手が探しそうな語を description に入れておけば、インデックスを 1 つ読むだけで、ページを開かずに「これについてのページはあるか」がわかります。約 1,000 枚のリファレンスカードのライブラリでは、どの description にもそのカードの使いどころを書いています。
tags: [index, description]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "526c818cae91c4b3791fca9fd9088a719ee9dfd491bd8f6e92a4346ca887647f"
---

# インデックスをルックアップテーブルとして使えるよう description を書く

インデックスがルックアップテーブルとして役に立つのは、読み手が探す語が各行に入っているときだけです。このバンドルでは、インデックスを眺める読み手が 1 行読むだけで、そのページで自分の疑問が解決するかを判断できるように `description` を書いています。これは自分たちで決めた規則で、効果は測っていません。

## 状況

バンドルで最大のセクションは、約 1,000 枚のリファレンスカードのライブラリです。カード 1 枚で、使い回せる考え方を 1 つ説明しています。インデックスはカード 1 枚につき 1 行で、約 1,000 行あります。タイトルは考え方の名前にすぎず、読み手は困りごとを抱えてやって来ます。タイトルだけを頼りに 1,000 行を読んでカードを探す人はいません。

## 対応

各カードの description には、その考え方が何で、どこに当てはまるかを、それが役に立つ場面で使われる語で書きます。インデックスの行は、[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)がインデックス項目に勧めているとおり、description をそのまま繰り返します（OKF v0.3 §8）。

考え方の名前をなぞるだけの description の例です。

```markdown
* [Retry with jitter](retry-with-jitter.md) - A pattern for retries.
* [Circuit breaker](circuit-breaker.md) - A resilience pattern.
```

読み手が探す語で見つかる description の例です。

```markdown
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay; use for HTTP clients, queue consumers and scheduled jobs that fail together.
* [Circuit breaker](circuit-breaker.md) - Stop calling a failing dependency for a cool-down period; use when timeouts pile up and exhaust worker threads.
```

「scheduled jobs」や「worker threads」を探す読み手は、インデックスファイルを読むか検索するだけで、カードを 1 枚も開かずに該当する行を見つけられます。

このバンドルの書き方のルールは次のとおりです。

- 1 文か 2 文で書きます。1 文目で、そのページの主張か中身を述べます。必要なら 2 文目で、どこに当てはまるかを示します。
- インデックスの行には、frontmatter の `description` と同じ文を使います。同じ文を 2 か所に置き、食い違いを出さないようにします。

仕様は `description` を 1 文としています（OKF v0.3 §4.1）。このバンドルでは、ページが何かとどこに当てはまるかを 1 文で言い切れないときに限って、2 文目を認めています。厳密に 1 文に収めたいなら、上の例のようにセミコロンでつなげば同じことができます。

## 役に立つ場面と、立たない場面

これは、何があるかを見渡せるようにするための工夫で、エージェントの回答を良くするものではありません。このガイドのテストでは、特徴的な語で検索すれば答えが見つかる質問は、OKF の構造があってもなくても結果が同じでした。[OKF の構造は回答の正確さを上げなかった](../agents/structure-did-not-raise-accuracy.md)と[検索で答えが見つかる質問では、OKF の構造は役に立たなかった](../compare/okf-and-search.md)を参照してください。ルックアップテーブルとして読めるインデックスの価値は、人にもエージェントにも全体が一度に見え、検索しようと思わなかったものまで目に入ることです。

## コストと、向かない場合

description が長くなり、そのぶんインデックスも長くなります。1,000 行のインデックスは、どの行も役に立つとしても長いことに変わりありません。[インデックスは想定より大きくなる](indexes-grow.md)と[常時読み込まれるコンテキストにインデックスを置かない](indexes-in-always-loaded-context.md)を参照してください。読み手が使う語を見越した description を書くには、そのページを読む必要があります。これは[description は読んでから書く](../frontmatter/write-descriptions-by-reading.md)のと同じコストです。

読み手がいつもエラーコードや関数名のような一意の名前で探すなら、ふつうの検索でページが見つかります。その場合の description は、見つけたページが探していたものかを確かめられれば十分です。

## 根拠

`reasoned` です。カードを OKF に移すときにこの規則を決めました。眺めて探せるインデックスが、この形式を採用した理由の 1 つだったからです。読み手がインデックスからカードを見つけられた頻度は測っていません。この書き方と短い description の比較もしていません。試すなら、見つけ損ねた件数を測ってください。つまり、正しいページがあったのに、読み手がインデックスから見つけられなかった質問の数です。
