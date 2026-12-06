---
type: Policy
title: すべての実践は 4 つのエビデンスレベルのどれかを示し、どのページも、持っている以上のレベルを主張しない
description: このガイドのすべての実践と落とし穴には、frontmatter と最初の数行に、measured、experienced、anticipated、reasoned のどれかのラベルが付いています。根拠が 2 つのレベルの間にあるときは、弱いほうを取ります。
tags: [meta, evidence]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/evidence-levels.md
x-okfbp-source-sha256: "868cf1ab1e63f7e4522bd4ace1f7324890d41c551cfb4a42572f815c0a057436"
---

# すべての実践は 4 つのエビデンスレベルのどれかを示し、どのページも、持っている以上のレベルを主張しない

このガイドのすべての実践と落とし穴は、その根拠がどれくらい確かかを、`measured`、`experienced`、`anticipated`、`reasoned` のどれかで示します。ラベルはページの frontmatter にあり、冒頭近くでも言葉で繰り返されます。そのため、そのページだけを開いた読み手も、どこまで信頼してよいかがわかります。

## 4 つのレベル

| レベル | 意味 | ページでの書き方 |
|---|---|---|
| `measured` | 実行して、数えました。 | 「測定しました…」に続けて、数、何を数えたか、どの規模で、何回かを書く。 |
| `experienced` | 私たちに起きましたが、数えていません。 | 「…のときに起きました」 |
| `anticipated` | 問題が来るのを予想して、避けました。コストは払っていないので、コストは証明できません。 | 「…を予想したので、…しました」 |
| `reasoned` | 仕様または第一原理からの議論です。 | 「仕様は…と述べており、それは…を意味します」。節番号つき。 |

レベルは、私たちに起きたことの根拠として、強いものから弱いものへ並んでいます。`reasoned` は、仕様についての弱い主張ではありません。[OKF の仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)が何を述べているかについての記述は、節で引用され、原文と照らして確かめられます。弱いのは、実際に何が起きるかの根拠としてだけです。

## ラベルの置き場所

ラベルは、frontmatter の拡張キーです。将来の OKF のバージョンは `x-` で始まるキーを定義せず、仕様はプロデューサーに、自分のキーを `x-<producer>-<name>` と名付けるよう求めています (OKF v0.3 §4.1)。

```markdown
---
type: Pitfall
title: Links are not dependencies
description: Treating every link between pages as a dependency multiplied our staleness warnings about 14 times. Keep links for reading and declare dependencies separately.
tags: [links, staleness]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---
```

- **Practice と Pitfall のページには、レベルが必須です。** 何かをする、または避けるよう伝えるページです。
- **Concept、Comparison、Playbook のページは、何がうまくいくかについて主張するときにレベルを持ちます。** たとえば、利点とコストのページは `experienced` を持ちます。
- **Overview、Reference、Policy のページは、レベルを持ちません。** 仕様を説明し、用語を定義し、このガイドの規則を定めるページです。

本文の最初の数行も同じことを言葉で述べるので、ページがプレーンテキストとして読まれても、レベルは残ります。

## レベルを割り当てる規則

**レベルを引き上げない。** `anticipated` の問題を、起きたことのように書きません。`experienced` の出来事を、取っていない数字つきで書きません。

**迷ったら、弱いほうのレベルを取る。** ページの根拠が 2 つのレベルの間にあるときは、弱いほうを取ります。測定した部分と測定していない部分を合わせたページは、タイトルにある主張のレベルを取り、本文で、どの部分を測定したかを述べます。

**測定は、1 つのチームの測定である。** `measured` のページは、何を数えたか、どの規模で、何回かを述べ、読み手の数字は違うかもしれないと述べます。法則のようには書きません。約 3,000 ファイルのドキュメント群 1 つからの数は、そこで何が起きたかを述べるものです。

**規模は丸め、比率は残す。** 実在のシステムを特定しうる数は、丸めます (「約 1,000 枚のリファレンスカード」)。パーセンテージ、比率、時間は、測定したとおりに書きます (54.2%、約 14 倍、4.0〜4.9 秒)。

**測定していないことを述べる。** 比較を一度も実行していないなら、ページは結果を匂わせずに、そう述べます。たとえば、OKF を検索拡張生成と比べるページが `reasoned` なのは、両者を比べる測定をしていないからです。[OKF と RAG は別の層で働く](../compare/okf-and-rag.md)を参照してください。

**ラベルでなく、根拠を変える。** レベルが上がるのは、報告できる新しい根拠があるときだけで、そのときはページを書き直してそれを報告します。

## 関連するページ

ページの更新と翻訳の方法は、[英語が原文で、翻訳は遅れると分かるようになっていて、仕様と食い違うときは仕様が正しい](how-this-guide-is-maintained.md)にあります。これらのラベルが書かれる文体は、[文体とトーン](tone-of-voice.md)が定めています。
