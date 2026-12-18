---
type: Practice
title: "title と description を必須にする：ファイル名が番号のとき、LLM の読み手がインデックスから正しいページを見つけたのは、title があると 100 回中 95 回、ないと 6 回だった"
description: "仕様が求めるのは type だけですが、インデックスの行は title と description から作られます。自分のバンドルでは 3 つのキーすべてを必須にし、足りないページは、失敗の仕方ごとに違うメッセージで拒否します。このガイドのファイルを番号付きの名前に変えて行った検索のテストでは、差を生んだのは title でした。title が完全な文になっているとき、description を足しても上乗せはありませんでした。"
tags: [frontmatter, index, checks]
x-okfbp-nav-title: "必須にする 3 つのキー"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/require-three-keys.md
x-okfbp-source-sha256: "73c3ffd360bf11f71305c1d4519fef6d54d42236deb4362334a13aeededd1a83"
---

# title と description を必須にする：ファイル名が番号のとき、LLM の読み手がインデックスから正しいページを見つけたのは、title があると 100 回中 95 回、ないと 6 回だった

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)が求める frontmatter のキーは `type` の 1 つだけです。このガイドでは `type`、`title`、`description` の 3 つを必須にしています。読みたいインデックスが、title と description でできているからです。これは自分たちで選んでチェックで守らせているルールです。検索のテストでは、ファイル名がすでにページの中身を表している場合、このルールの効果はわずかでした。ファイル名が番号だけの場合、title のないインデックスでは、LLM の読み手は当て推量で答えるしかありませんでした。

## 仕様が求めること

`type` だけで足りることは、仕様に明記されています。"`type` is the only key that is always required. A concept that has only `type` is fully conformant"（OKF v0.3 §4.1）（`type` は常に必須の唯一のキーです。`type` だけを持つコンセプトも完全に適合します）。`title`、`description`、`resource`、`tags` は任意です（OKF v0.3 §4.1）。

一方で仕様は、インデックスを `* [Title](url) - description` の形の行を並べたものとして説明し、各項目にコンセプトの `description` を含めるべき（SHOULD）としています（OKF v0.3 §8）。つまり、仕様が勧める形のインデックスを作るには、仕様が必須にしていない 2 つのキーが要ります。ページに `description` がなければ、インデックスの行を書く人がその場で文を考えるしかありません。そうして考えた行こそ、読み手を誤解させがちです。

この 3 つを選んだ理由はもう 1 つあります。v0.1 から v0.3 までの破壊的変更は、この 3 つのキーには及びませんでした。変わったのは、タイムスタンプ、引用、パスの解決、信頼レベルでした（OKF v0.3 §13.1, Appendix B.1）。

## 対応

このバンドルのコンセプトには、すべて次の程度の frontmatter があります。`tags` は任意のままです。

![仕様が求めるのは type だけで、title と description はインデックスの各行の材料になります。](require-three-keys.svg)

```markdown
---
type: Playbook
title: Rotate the signing key
description: Replace the signing key every 90 days and keep the old key valid for seven days so running clients can switch.
tags: [security, keys]
---
```

自作のチェッカーは、このルールに反するページを拒否します。失敗の仕方によって直し方が違うので、種類を分けて報告します。

```text
how-to/rotate-keys.md: no frontmatter. Add type, title and description between --- lines at the top. type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/restore-backup.md: frontmatter has no type. Add a type line; type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/old-notes.md: frontmatter is not a YAML mapping (line 3: mapping values are not allowed here)
how-to/purge-cache.md: frontmatter is missing description
```

frontmatter のないページには、ブロックを丸ごと足す必要があります。frontmatter はあるが `type` がないページなら、足すのは 1 行です。YAML として解析できないページは、何より先に構文を直す必要があります。仕様は、frontmatter が YAML 1.2 のマッピングとして解析できることを求めています（OKF v0.3 §4）。「frontmatter が不正」という汎用のメッセージ 1 つでは、書き手は見当違いの場所を探すことになります。

1 つのページを 5 通りに壊し、それぞれをバンドルの別々のコピーに置いて、自作のチェッカーと公式バリデーターの両方を実行しました。

| 壊したもの | 公式バリデーター | 自作のチェッカー |
|---|---|---|
| frontmatter を消した | 警告: コンセプトではない | frontmatter がない。type・title・description を足す |
| `type` を消した | 警告: コンセプトではない（同じ） | frontmatter に type がない |
| YAML を壊した | エラー: frontmatter を解析できない | YAML のマッピングではない（行と列つき） |
| `description` を消した | なし | frontmatter に description がない |
| `title` を消した | なし | frontmatter に title がない |

仕様に照らせば、バリデーターは正しく動いています。最後の 2 つのページは仕様に適合しているからです。また、最初の 2 つには同じメッセージを出しますが、一方はブロック全体が、もう一方は 1 行が必要です。チェッカーのテストには、これらのケースをそのまま名前に付けています。テストがルールの仕様を兼ねるわけです。[テスト名を仕様にする](../checks/test-names-as-specification.md)を参照してください。

コンセプトにせず、そのままにしておくべき Markdown ファイルもあります。`README.md` や、エージェント向けの指示ファイルです。仕様は、こうしたファイルを `type` なしでバンドルに置くことを認めています（OKF v0.3 §3.2）。このバンドルでは、それぞれを理由つきの除外表に載せ、チェッカーがたまたまではなく意図して読み飛ばすようにしています。[frontmatter を付けられない Markdown は、理由つきの除外表に置く](../adopt/exclusions-need-reasons.md)を参照してください。

## コストと、向かない場合

主なコストは description です。どのページにも、誰かがそのページを読んでから書いた文が要ります。約 360 の既存ページを移したときは、この文を 1 ページずつ書きました。[description は読んでから書く](write-descriptions-by-reading.md)を参照してください。

これはプロデューサー側のルールです。自分が書くバンドルには適用し、読むだけのバンドルには適用しないでください。コンシューマーは、任意のキーがないことを理由にコンセプトを拒否してはなりません（MUST NOT）（OKF v0.3 §11）。ツールがほかの人のバンドルを読むなら、`title` がなければファイル名を、`description` がなければ空の description を代わりに使ってください。

キーがないと読み手が何を失うかをテストしました。約 150 ページあるこのガイドのインデックスを、いくつかの版で作りました。どのインデックスも見ていない別の書き手が、ページの本文から 25 問を書きました。そのうち 5 問のページは、どのインデックスからも外しました。LLM の読み手が、インデックスだけを見て、質問ごとに 1 つのページを挙げました。

まず、このガイドのファイル名をそのまま使いました。一方のインデックスは、各ページの title、パス、description を載せたものです。もう一方は、`type` しかないページで読み手が代わりに使うもの、つまり title の代わりのファイル名、パス、空の description です。各版を 3 回実行しました。

| インデックスの行（このガイドのファイル名） | 正しいページ（60 件の答え） |
|---|---|
| title、パス、description | 60（100%） |
| ファイル名とパスだけ | 56（93%） |

この差は偶然の範囲かもしれません（p = 0.12）。このガイドのファイル名は題を短くしたものなので、代わりとしては質のよいものでした。

多くのバンドルは、`REQ-0012.md` のように識別子でファイルに名前を付けます。数えたあるリポジトリでは、トレーサビリティツールが書くページの半分以上がこの形の名前でした。そこで、同じガイドのすべてのページを、`checks/DOC-0042.md` のように節のディレクトリの中の番号付きのファイルに名前を変え、同じ質問を使いました。各版を 5 回実行しました。

| インデックスの行（番号付きのファイル名） | 正しいページ（100 件の答え） |
|---|---|
| title、パス、description | 95（95%） |
| title とパス、description なし | 95（95%） |
| ファイル名とパスだけ | 6（6%） |

title がないと、20 問のうち、すべての実行で読み手が正しいページを見つけた質問は 1 つもありませんでした。title があると、20 問のうち 19 問がそうでした。完全な行は代わりの行に 19 問で勝ち、負けた質問はありませんでした（p は 0.001 未満）。

このテストでは、description を足しても何も変わりませんでした。このガイドの title は完全な文になっているからです。title が中身をほとんど表していない場所では、description が効きました。題がコードネームになっているプロジェクトのバンドルのインデックスでは、LLM の読み手が正しいバンドルを選んだのは、description がないと 65%、あると 89% でした。[description は読んでから書く](write-descriptions-by-reading.md)を参照してください。

インデックスを誰も読まない場合や、タイトルと要約がすでにある元データからジェネレーターがページとメタデータをまとめて書き出す場合は、このルールは要りません。どちらの場合も、キーを足しても読み手は増えず、作業だけが増えます。

ツールが保守するバンドルは、この 3 つのキーよりずっと多くを持ちます。何を frontmatter に移し、何を本文に残すかは、[ツールが比べる値は frontmatter に、読み手が判断に使う内容は本文に置く](what-moves-to-frontmatter-and-what-stays-in-the-body.md)にあります。

## 根拠

題の主張について `measured` です。テストに使ったのは LLM のモデル 1 つ、番号付きのファイル名に変えた約 150 ページのガイド 1 つ、25 問、各版 5 回の実行で、完全一致でスクリプトが採点しました。実行の前に、伸びが 10 ポイント未満か、p が 0.05 以上なら主張を支持しない、と書き留めておきました。伸びは 89 ポイントでした。title のある実行は毎回一字一句同じ答えを返したので、結果は 100 件の答えではなく 20 問として読んでください。人間の読み手と、キーを必須にすると書き手がよりよい description を書くようになるかどうかは、試していません。

残りは `reasoned` か、数えたものです。仕様のインデックスの形式（OKF v0.3 §8）からルールを導き、チェックで守らせています。title が短いときに description が役立つというのは、プロジェクトのバンドルでの別のテストで分かったことで、このテストで分かったことではありません。関連するテストでは、ページを OKF の形にしても、LLM エージェントが正しく答えた質問の数は変わりませんでした。[構造は正確さを上げなかった](../agents/structure-did-not-raise-accuracy.md)を参照してください。

チェック対象のバンドルでは、約 1,700 のコンセプトのページのすべてに title と description があり、それらを指す約 1,700 のインデックスの行のすべてに description が付いています。そのうち 96% の行はページの description を一字一句そのまま写していて、残りの 4% は行を書いたときに短くしたり言い換えたりしたものでした。キーを必須にしても、インデックスの行がページとずれることはあります。このルールのない大きなバンドルで比べられるものは見つかりませんでした。使っているトレーサビリティツールも両方のキーを必須にしているので、そのページにも両方があります。上の 5 つの失敗のメッセージは、コピーでの 1 回の実行から取りました。
