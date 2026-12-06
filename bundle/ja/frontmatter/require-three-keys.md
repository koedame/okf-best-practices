---
type: Practice
title: "type だけでなく title と description も必須にする"
description: "仕様が求めるのは type だけですが、インデックスの行は title と description から作られます。自分のバンドルでは 3 つのキーすべてを必須にし、足りないページは、失敗の仕方ごとに違うメッセージで拒否します。"
tags: [frontmatter, index, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/require-three-keys.md
x-okfbp-source-sha256: "a8fb83679b6c9866a8cdc60da492e8dd7c35254e0244488f569c2848a972060a"
---

# type だけでなく title と description も必須にする

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)が求める frontmatter キーは `type` の 1 つです。私たちは `type`、`title`、`description` の 3 つを求めます。読みたいインデックスが、title と description でできているからです。これは、私たちが選んで強制しているルールで、測ったものではありません。

## 仕様が求めること

`type` で足りることは、仕様に明記されています。"`type` is the only key that is always required. A concept that has only `type` is fully conformant" (OKF v0.3 §4.1)（`type` は常に必須の唯一のキーです。`type` だけを持つコンセプトも完全に適合します）。`title`、`description`、`resource`、`tags` は任意です (OKF v0.3 §4.1)。

同じ仕様は、インデックスを `* [Title](url) - description` の形の行のリストとして説明し、各項目はコンセプトの `description` を含むべき (SHOULD) としています (OKF v0.3 §8)。つまり、仕様が勧めるインデックスは、仕様が求めていない 2 つのキーを必要とします。ページに `description` がなければ、インデックスの行を書く人が 1 つ作り出すしかなく、作り出された行は、読み手を誤解させる種類の行です。

この 3 つを選んだ理由はもう 1 つあります。v0.1 から v0.3 までの破壊的変更が、これらに触れなかったことです。変更があったのは、タイムスタンプ、引用、パスの解決、信頼レベルでした (OKF v0.3 §13.1, Appendix B.1)。

## 何をしたか

私たちのバンドルのすべてのコンセプトは、この量の frontmatter を持ちます。`tags` は任意のままです。

![仕様が求めるのは type だけで、title と description は、各インデックスの行の材料になる。](require-three-keys.svg)

```markdown
---
type: Playbook
title: Rotate the signing key
description: Replace the signing key every 90 days and keep the old key valid for seven days so running clients can switch.
tags: [security, keys]
---
```

自作のチェッカーは、ルールを破るページを拒否します。ページの失敗の仕方は、直し方が違うので、区別して報告します。

```text
how-to/rotate-keys.md: no frontmatter. Add type, title and description between --- lines at the top. type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/restore-backup.md: frontmatter has no type. Add a type line; type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/old-notes.md: frontmatter is not a YAML mapping (line 3: mapping values are not allowed here)
how-to/purge-cache.md: frontmatter is missing description
```

frontmatter のないページには、ブロック全体が要ります。frontmatter があって `type` がないページには、1 行が要ります。YAML が解析できないページは、何よりも先に構文を直す必要があり、仕様は、frontmatter が YAML 1.2 のマッピングとして解析できることを求めています (OKF v0.3 §4)。「frontmatter が不正」という 1 つの汎用メッセージでは、書き手が間違った場所を探すことになります。チェッカーのテストはこれらのケースにちなんで名づけているので、テストがルールの仕様を兼ねます。[テスト名を仕様にする](../checks/test-names-as-specification.md)を参照してください。

コンセプトではなく、そのままにしておくべき Markdown ファイルもあります。`README.md` や、エージェントの指示ファイルです。仕様は、それらを `type` なしでバンドルに置くことを認めています (OKF v0.3 §3.2)。それぞれを理由つきの除外表に載せ、チェッカーが偶然ではなく意図して読み飛ばすようにしています。[frontmatter を付けられない Markdown は、理由つきの除外表に置く](../adopt/exclusions-need-reasons.md)を参照してください。

## コストと、やらないほうがよいとき

主なコストは description です。すべてのページに、読んだ後で誰かが書いた文が要ります。約 360 の既存ページを移したときは、その文を 1 ページずつ書きました。[description は、ページを読んでから書く](write-descriptions-by-reading.md)を参照してください。

これは、プロデューサーのルールです。自分が書くバンドルに適用してください。読むバンドルには適用しないでください。コンシューマーは、任意のキーがないことを理由にコンセプトを拒否してはなりません (MUST NOT) (OKF v0.3 §11)。ツールがほかの人のバンドルを読むなら、`title` がないときはファイル名に、`description` がないときは空の description にフォールバックしてください。

インデックスを誰も読まない場合や、タイトルと要約をすでに持つ元から、ジェネレーターがページとそのメタデータをまとめて書く場合は、このルールを省いてください。どちらの場合も、追加のキーは、読み手を増やさずに作業だけを増やします。

## 根拠

`reasoned` です。仕様のインデックスの形式 (OKF v0.3 §8) からルールを導き、チェックで強制しました。description を必須にすることで、人やエージェントがページを見つける速さが変わったかは、測っていません。関連するテストでは、ページを OKF の形にしても、LLM エージェントが正しく答えた質問の数は変わりませんでした。[構造は正確さを上げなかった](../agents/structure-did-not-raise-accuracy.md)を参照してください。このルールが私たちにもたらしたのは、すべてのページが、それを説明する文とともに載っているインデックスです。
