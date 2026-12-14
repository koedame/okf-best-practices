---
type: Playbook
title: "自分たちの拡張キーのプレフィックスは、1 日半後に名前を変えたとき 22 ファイルにあり、翌日に採用したプレフィックスは 1 週間後に約 2,100 ファイルにあった"
description: "すでに保守している 1 つのディレクトリから始めます。okf_version を持つルートの index.md を足し、各ページを読んだうえで type、title、description を付け、すべてのページをインデックスに載せ、初日から 5 つのルールを守ります。後から足したルールである拡張キーのプレフィックスは、名前の変更が 22 ファイルに及びました。1 週間使ったプレフィックスは約 2,100 ファイルにありました。"
tags: [getting-started, bundle, index]
x-okfbp-nav-title: "最初のバンドル"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/your-first-bundle.md
x-okfbp-source-sha256: "34431a3e66c049843e0acb4997d2c112ccfe0cf8e620e655fd59a8525ac5f67d"
---

# 自分たちの拡張キーのプレフィックスは、1 日半後に名前を変えたとき 22 ファイルにあり、翌日に採用したプレフィックスは 1 週間後に約 2,100 ファイルにあった

すでに保守している 1 つのディレクトリを、[バンドル](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)にします。要るのは、ルートの `index.md`、すべてのページの 3 つの frontmatter キー、ページごとのインデックスの 1 行です。あわせて 5 つのルールも最初から採用してください。自分たちはほとんどを最初から採用しましたが、後から足した 1 つである拡張キーのプレフィックスは、名前の変更が必要になりました。

題の主張は `measured` です。バージョン管理の履歴から、決まった日ごとに、それぞれのプレフィックスを含むファイルを数えました。手順と 5 つのルールは `experienced` で、約 360 ページと約 1,000 枚のリファレンスカードを OKF v0.3 に移した経験にもとづいています。最初のバンドルをゼロから作る時間は測っていないので、所要時間は示しません。

![最初のバンドルは、ルートのインデックスを持つ 1 つのディレクトリで、ページごとに 3 つのキーとインデックスの 1 行があり、バリデーターと自前のチェッカーでチェックします。](first-bundle-steps.svg)

## ステップ 1: ディレクトリを 1 つ選び、パスは変えない

1 つのディレクトリが 1 つのバンドルになります。ハウツーのページや決定レコードのディレクトリなど、すでに人が使っているものを選びます。ファイルを移動したり名前を変えたりしないでください。ほかのページ、スクリプト、リンクがそのパスを指しています。frontmatter とインデックスの行を足すだけで、ファイルの配置はそのままにします。[ディレクトリを 1 つずつ移行し、それができないときはスクリプトが生成したものを確かめる](../adopt/migrate-one-directory-at-a-time.md)と[移行してもファイル名と場所は変えない](../adopt/keep-paths-stable.md)を参照してください。

プロジェクトが新しく、移すディレクトリがないなら、このステップは当てはまりません。残りのステップは当てはまりますが、何もないところから書いたバンドルは、まだ何もチェックしていないページですぐにいっぱいになります。[何もないところからバンドルを始めるときはドラフトの印を付け、コードとテストがそろったらすべてのチェックを有効にする](starting-from-nothing.md)を参照してください。

まだ変換していないページは、そのままにできます。`type` のない `.md` ファイルはコンセプトではなく、コンシューマーは読み飛ばします（OKF v0.3 §3.2）。[移行済みのページと未移行のページは同じバンドルに置ける](../adopt/mixed-bundles-are-valid.md)を参照してください。

## ステップ 2: ルートのインデックスを書く

バンドルのルートの `index.md` は、frontmatter を持つ唯一のインデックスです。キーはどれも任意ですが、仕様は `okf_version` を宣言すべきだとしています（OKF v0.3 §8.1）。バージョンは引用符で囲み、YAML に文字列として読ませます（OKF v0.3 §4）。

```markdown
---
okf_version: "0.3"
title: Acme support handbook
description: How the Acme support team onboards staff, handles tickets and uses the billing API.
license: CC-BY-4.0
---

# Acme support handbook

## Onboarding

* [First week for new support staff](onboarding/first-week.md) - The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.

## Reference

* [Billing API](reference/billing-api.md) - Endpoints, rate limits and error codes support staff use to look up a customer's invoices.
```

ルートの `description` は、バンドルを選ぶためのものです。"An agent that has access to many bundles can read this sentence to select a bundle."（OKF v0.3 §8.1）（多くのバンドルにアクセスできるエージェントは、この文を読んでバンドルを選べます）。

## ステップ 3: 各ページを読んでから、3 つのキーを足す

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
---
```

`description` は、ファイル名からではなく、ページを読んでから書きます。読まずに書いた description は、インデックスを読む人全員に誤った情報を渡します。[description は読んでから書く](../frontmatter/write-descriptions-by-reading.md)を参照してください。ほかのツールが読んでいる frontmatter がすでにページにあるなら、3 つのキーを先頭に足し、既存のキーには手を付けません。[既存の frontmatter の上に OKF のキーを足す](../frontmatter/add-keys-without-breaking-existing-ones.md)を参照してください。

## ステップ 4: すべてのページにインデックスの行を付ける

各行は `* [Title](url) - description` の形式で、コンセプトの `description` を入れるべきです（OKF v0.3 §8）。下の階層の `index.md` に frontmatter はありません（OKF v0.3 §8）。ページの多いグループは、ルートのインデックスを際限なく伸ばさず、専用の下の階層のインデックスに分けます。[インデックスは想定より大きくなる](../index-and-log/indexes-grow.md)を参照してください。

## ステップ 5: ログを始める

`log.md` には日付つきの見出しを新しい順に並べ、frontmatter は付けません（OKF v0.3 §9）。バンドルの構造を変えるときは、その変更の中でログに 1 行書きます。[ログは同じ変更の中で書く](../index-and-log/write-the-log-in-the-same-change.md)を参照してください。

```markdown
## YYYY-MM-DD

- **Update** Converted the onboarding pages to OKF concepts.
```

仕様ではこのステップは任意で、自分たちもログを使っている範囲は狭いです。設計ページのバンドルにはログがあります。一方、別々のプロジェクト用に持っている約 20 のバンドルでは、ログを一度も始めませんでした。そちらでは構造の変更をコミットメッセージにしか残していませんが、それが原因で問題が起きたという記録は見つかりませんでした。バンドルのすべての読み手がバージョン管理の履歴も読むなら、このステップは省いて、ログはあとで足してもかまいません。

## ステップ 6: チェックする

仕様のリポジトリで公開されているバリデーターを実行し、続けて自分たちのルールのチェックを実行します。バリデーターが確かめるのは適合だけで、独自のルールは知りません。[公式バリデーターに通るのは出発点](../checks/the-official-validator-is-a-floor.md)を参照してください。

## 初日から守る 5 つのルール

1. **`type`、`title`、`description` を必須にする**。仕様が求めるのは `type` だけです（OKF v0.3 §4.1）。ほかの 2 つがないと、インデックスに載せる内容がありません。[3 つのキーを必須にする](../frontmatter/require-three-keys.md)を参照してください。
2. **type の語彙を小さな表で固定する**。type を一元管理する登録簿はないので（OKF v0.3 §4.1）、自分で決めます。表とチェッカーは同じ変更で直します。テンプレートからコピーしたページには、テンプレートの type が残ったままになることがあるので、確認してください。[type の語彙を小さな表 1 つに固定する](../frontmatter/fix-the-type-vocabulary.md)と[テンプレートからコピーしたページは type Template のまま残る](../frontmatter/template-type-left-behind.md)を参照してください。
3. **すべてのコンセプトをインデックスからたどれるようにし、チェックには欠けている行を出力させる**。[すべてのコンセプトをインデックスから届くようにする](../index-and-log/every-concept-reachable-from-an-index.md)を参照してください。
4. **拡張キーのプレフィックスを今決める**。仕様は `x-<producer>-<name>` を求めています（OKF v0.3 §4.1）。自分たちは使い始めて約 1 日半後にプレフィックスの名前を変え、その変更は 22 ファイルに及びました。そのバンドルの 17 ページとログ、ほかの場所にある決定レコード 2 つ、チェッカーとそのテストです。翌日に採用し、一度も名前を変えなかったトレーサビリティツールのプレフィックスは、初日に 32 ファイル、1 週間後に約 2,100 ファイルにありました。[プレフィックスは早めに決める](../extensions/choose-your-prefix-early.md)を参照してください。
5. **ルールは文章だけでなく、チェックでも守らせる**。テストの中と、変更をマージする前に実行します。文章のルールだけでは、別の作業のついでに入る編集を取りこぼします。[形式は、文章のルールだけでなくチェックでも守らせる](../checks/enforce-with-checks-not-prose.md)を参照してください。

これらのルールは、すでにあるページを移行しながら取り入れました。コードもテストもない状態で始めたあるプロジェクトのバンドルは、違うやり方をしました。チェックを緩めるモードで始め、約 22 時間後、コードとテストの結果が結びつき、チェックが警告を報告しなくなった時点で、すべてのルールを有効にしました。新しいバンドルには、最初のうち、ルールによっては調べるものがほとんどありません。[何もないところからバンドルを始めるときはドラフトの印を付け、コードとテストがそろったらすべてのチェックを有効にする](starting-from-nothing.md)を参照してください。

チェッカーのルールファイルは、これくらい小さくて構いません。

```yaml
# okf-rules.yaml, read by your own checker
required_keys: [type, title, description]
types: [Overview, Playbook, Reference, Policy, Decision]
extension_prefix: x-acme-
```

役に立つエラーメッセージは、足すべき行をそのまま書き手に示します。

```text
onboarding/escalation.md: not reachable from any index
  add this line to onboarding/index.md:
  * [Escalating a ticket](escalation.md) - When and how support staff hand a ticket to the on-call engineer.
```

## コストと、ここで止める場合

ページを足すたびにインデックスに 1 行が要り、チェッカーは保守し続けなければならないコードになります。ディレクトリのページが 12 前後で、検索ですでに見つけられているなら、先へ進む前に[OKF を使わなくてよい場合](when-not-to-use-okf.md)を読んでください。

## 根拠

題の主張について `measured` です。リポジトリのバージョン管理の履歴で、それぞれのプレフィックスを含むファイルを、初めて使った時点と、その 1、2、7、14、21 日後に数えました。自分たちのプレフィックスは、初日に 20 ファイルにありました。初めて使ってから約 34 時間後の名前の変更では、22 ファイルの約 35 行が変わりました。バンドルの 17 ページ、バンドルのログ、キーの名前を書いていた決定レコード 2 つ、コードのファイル 2 つです。トレーサビリティツールのプレフィックスは、初日に 32 ファイル、1 日後に約 290、1 週間後に約 2,100、3 週間後に約 3,300 ファイルにありました。この増え方の大半は、ツールが多くのバンドルにわたって生成したり取り込んだりした文書で、手で書いた 1 つのバンドルが育った分ではありません。このプレフィックスは名前を変えていないので、1 週間後に変えた場合のコストとして示せるのはファイルの数で、測った手間ではありません。

次の部分は測りました。ステップ 2 とステップ 3 の例のバンドル（ルートのインデックス、2 つのページ、ログ）を実際に作り、公式バリデーターと、仕様と一緒に公開されているコンセプトを一覧にするスクリプトを実行しました。バリデーターはエラー 0 件、警告 0 件を報告し、スクリプトは 2 つのページを type つきで一覧にしました。これで示せるのは例が適合していることで、5 つのルールが正しいことまでは示せません。

数えていないので経験にとどまるのは、この 5 つのルールから始めるべきだということです。ルール 1、3、5 は OKF を導入すると決めたときから含まれていて、移行の間ずっと動いていました。インデックスのチェックに足す行を出力させているのは、ページを書くエージェントが、インデックスの行を書き忘れたり、パスを間違えて書いたりしたからです。最初のバンドルにかかる時間は測っていません。

その後、別々のプロジェクト用に持っている約 20 のバンドルを数えたところ、このページの 2 か所が、すべてのバンドルには当てはまりませんでした。ステップ 1 は移すディレクトリがあることを前提にしていますが、3 つのプロジェクトは新しく、移すディレクトリがないまま、バンドルを何もないところから書きました。ステップ 5 はどのバンドルでも省かれていて、`log.md` を持つものは 1 つもありません。それでも、メインのバンドルで従った手順は上のステップのとおりです。
