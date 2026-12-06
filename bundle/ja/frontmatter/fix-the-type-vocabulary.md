---
type: Practice
title: "type の語彙を小さな表 1 つに固定する"
description: "仕様は type の値を登録しないので、自分でリストを固定しないと、バンドルは近い意味の語に流れていきます。許可する type を 1 つの表に置き、それ以外は表をメッセージに添えて拒否し、表、書き方のルール、チェックは同じ変更で直します。"
tags: [frontmatter, type, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/fix-the-type-vocabulary.md
x-okfbp-source-sha256: "b2f93a68ac83adc6ade0ceb7044ea80caabafa475ce20d2e4a2000b8db3fdbcf"
---

# type の語彙を小さな表 1 つに固定する

どんな文字列も有効な `type` なので、`Playbook`、`Runbook`、`How-to` が 3 つのディレクトリで同じ意味になるのを、バンドルの外にあるものは止めてくれません。私たちは、許可する type を約 12 項目の 1 つの表に置き、それ以外はチェックが拒否します。これは、私たちが決めて強制しているルールで、測ったものではありません。

## 仕様が決めずに残していること

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)では、`type` は `Metric`、`Playbook`、`Reference` のような短い文字列です。"OKF does not register type values centrally. Consumers MUST accept unknown types"（OKF v0.3 §4.1）（OKF は type の値を中央で登録しません。コンシューマーは未知の種類を受け入れなければなりません）。これは、組織をまたぐことを意図した形式として正しいことです。読み手は、知らない type だからという理由でバンドルを拒否してはなりません。同時にそれは、語彙を固定できる場所が、プロデューサー側、つまり自分のバンドルの中だけだということでもあります。

## 私たちがしたこと

許可する type は、1 つの設定の表に置いています。バンドルの書き方のルールにも、同じリストを、各 type をいつ使うかの 1 行つきで載せています。自作のチェッカーが表を読み、`type` が表にないページを拒否します。

このガイドが使っている語彙を、コピーして調整できる表にしました。

| type | 使いどころ |
|---|---|
| Overview | セクションやバンドルが何かを説明する入口 |
| Concept | 形式の考え方や一部分の説明 |
| Practice | やること。それが効くとどうしてわかるかを添える |
| Pitfall | うまくいかなかったことと、それにどう対処したか |
| Comparison | OKF とほかのアプローチの比較 |
| Playbook | 順に従う手順 |
| Reference | 引くための事実。用語、キー、設定 |
| Policy | このバンドルが従うルール |

チェッカーは、設定からリストを読みます。

```json
{
  "types": ["Overview", "Concept", "Practice", "Pitfall", "Comparison", "Playbook", "Reference", "Policy"]
}
```

ページがリストにない type を使うと、メッセージに語彙全体と、新しい type をどこに足すかが載るので、書き手は探さずに、既存の type を選ぶか、足すかを決められます。

```text
practices/retry-budgets.md: type `Best Practice` is not in the vocabulary (Overview, Concept, Practice, Pitfall, Comparison, Playbook, Reference, Policy). To add a type, add it to "types" in okf-types.json
```

type を足すときは、3 か所を 1 つの変更で直します。表、書き方のルールの行、その type に依存するチェックです。変更を分けると、チェッカーが拒否する type をルールが説明していたり、誰も説明していない type をチェッカーが通したりする状態が生まれます。

使われなくなる type もあります。設計ページの一群が別のツールに移ったとき、その type は、残りのページが通るように表に残し、書き方のルールでは新しいページには使わないと記しています。

## バンドルごとに語彙は 1 つ

のちに、`Requirement` や `Detailed Design` のような独自の固定の type 名を持ち、文書の識別子と照らしてチェックするトレーサビリティツールを導入しました。共有のバンドルでは、そのツールの語彙と私たちの語彙が衝突すると予想したので、そのツールの文書は、独自のチェッカーを持つ別のバンドルに置きました。各バンドルには、1 つの語彙と、それを強制する 1 つのツールがあります。1 つのページが 2 つのリストを同時に満たす必要はありません。

## コストと、やらないほうがよい場合

コストは、境界での摩擦です。新しい種類のページには、短い判断と 3 か所の変更が要り、そのあとでページをマージできます。この摩擦が狙いです。「これは新しい種類か、名前が違うだけの Playbook か」という問いを考えさせるからです。

制限は、プロデューサー側にだけ置いてください。ほかの人のバンドルを読むツールは、見たことのない type を受け入れなければなりません（OKF v0.3 §4.1, §11）。

書き手が 1 人の小さなバンドルには、チェックは要らないかもしれません。価値は、書き手の数と、`type` で絞り込むエージェントのような読み手の数に応じて大きくなります。

## どう確かめたか

`reasoned` です。ほとんどのページができる前に表を決め、それ以来強制してきました。表なしのバンドルを動かして、type がどこまでずれるかを比べてはおらず、拒否されたページの数も数えていません。トレーサビリティツールを別のバンドルに置くという判断は `anticipated` です。衝突を経験したのではなく、事前に避けました。
