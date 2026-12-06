---
type: Practice
title: "type の語彙を小さな表 1 つに固定する"
description: "仕様は type の値を登録制にしていないので、自分でリストを固定しないと、バンドルの中に似た意味の語が増えていきます。許可する type を 1 つの表にまとめ、それ以外の値は表をメッセージに添えて拒否し、表・書き方のルール・チェックは同じ変更で直します。"
tags: [frontmatter, type, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/fix-the-type-vocabulary.md
x-okfbp-source-sha256: "b2f93a68ac83adc6ade0ceb7044ea80caabafa475ce20d2e4a2000b8db3fdbcf"
---

# type の語彙を小さな表 1 つに固定する

`type` にはどんな文字列でも書けるので、3 つのディレクトリで `Playbook`、`Runbook`、`How-to` が同じ意味で使われても、バンドルの外の仕組みは止めてくれません。このバンドルでは、許可する type を約 12 項目の表 1 つにまとめ、それ以外の値はチェックで拒否しています。これは自分たちで決めてチェックで守らせているルールで、測って決めたものではありません。

## 仕様が決めずに残していること

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)では、`type` は `Metric`、`Playbook`、`Reference` のような短い文字列です。"OKF does not register type values centrally. Consumers MUST accept unknown types"（OKF v0.3 §4.1）（OKF は type の値を中央で登録しません。コンシューマーは未知の種類を受け入れなければなりません）。組織をまたいで使う形式としては、これが正しい決め方です。読み手は、知らない type があるという理由でバンドルを拒否してはなりません。裏を返せば、語彙を固定できるのはプロデューサー側、つまり自分のバンドルの中だけです。

## 対応

許可する type は、設定ファイルの表 1 つにまとめています。バンドルの書き方のルールにも同じリストを載せ、各 type の使いどころを 1 行ずつ添えています。自作のチェッカーがこの表を読み、`type` が表にないページを拒否します。

このガイドで使っている語彙を、コピーして調整できるように表にしました。

| type | 使いどころ |
|---|---|
| Overview | セクションやバンドルが何かを説明する入口 |
| Concept | 形式の考え方や一部分の説明 |
| Practice | やること。効くと判断した根拠を添える |
| Pitfall | うまくいかなかったことと、その対処 |
| Comparison | OKF とほかのアプローチの比較 |
| Playbook | 順に従う手順 |
| Reference | 調べるときに引く事実。用語、キー、設定 |
| Policy | このバンドルが従うルール |

チェッカーは設定ファイルからリストを読みます。

```json
{
  "types": ["Overview", "Concept", "Practice", "Pitfall", "Comparison", "Playbook", "Reference", "Policy"]
}
```

リストにない type を使ったページには、語彙の全体と新しい type の足し方を載せたメッセージが出ます。書き手は、どこかを探しに行かずに、既存の type を選ぶか新しく足すかを決められます。

```text
practices/retry-budgets.md: type `Best Practice` is not in the vocabulary (Overview, Concept, Practice, Pitfall, Comparison, Playbook, Reference, Policy). To add a type, add it to "types" in okf-types.json
```

type を足すときは、表、書き方のルールの行、その type に依存するチェックの 3 か所を、1 つの変更で直します。変更を分けると、チェッカーが拒否する type をルールが説明していたり、どこにも説明のない type をチェッカーが通したりする状態ができます。

使われなくなる type もあります。設計ページの一群を別のツールに移したときは、残ったページがチェックを通るようにその type を表に残し、書き方のルールに「新しいページには使わない」と書きました。

## バンドルごとに語彙は 1 つ

のちに、トレーサビリティツールを導入しました。このツールは `Requirement` や `Detailed Design` のような固定の type 名を独自に持ち、文書の識別子と照らしてチェックします。同じバンドルに入れると、そのツールの語彙とこのバンドルの語彙が衝突すると予想したので、ツールの文書は、専用のチェッカーを持つ別のバンドルに置きました。どのバンドルにも、語彙が 1 つと、それを守らせるツールが 1 つあるだけです。1 つのページが 2 つのリストを同時に満たす必要はありません。

## コストと、向かない場合

コストは、語彙の外に出ようとするときの手間です。新しい種類のページをマージするには、その前に短い判断と 3 か所の変更が要ります。この手間は意図したものです。「これは本当に新しい種類か、名前が違うだけの Playbook か」を考えるきっかけになるからです。

この制限はプロデューサー側にだけ設けてください。ほかの人のバンドルを読むツールは、見たことのない type を受け入れなければなりません（OKF v0.3 §4.1, §11）。

書き手が 1 人の小さなバンドルなら、このチェックは要らないかもしれません。書き手が多いほど、また `type` で絞り込むエージェントのような読み手が多いほど、効果が大きくなります。

## 根拠

`reasoned` です。大半のページができる前に表を決め、それ以来チェックで守らせてきました。表のないバンドルを運用して type がどこまでばらつくかを比べてはおらず、拒否されたページの件数も数えていません。トレーサビリティツールを別のバンドルに置いた判断は `anticipated` です。衝突が起きてから対処したのではなく、事前に避けました。
