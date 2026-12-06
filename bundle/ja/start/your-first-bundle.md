---
type: Playbook
title: "最初のバンドルは、1 つのディレクトリ、ルートのインデックス、初日から守る 5 つのルールでできている"
description: "すでに保守している 1 つのディレクトリから始めます。okf_version を持つルートの index.md を足し、各ページに読んだうえで type、title、description を付け、すべてのページをインデックスに載せ、初日に 5 つのルールを採用します。1 つだけ後から足したルールのせいで、17 ページとコードを書き直しました。"
tags: [getting-started, bundle, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/your-first-bundle.md
x-okfbp-source-sha256: "4ac560c619731453d1b6f51451b6391593231d638be297ac1018fe340b995fa0"
---

# 最初のバンドルは、1 つのディレクトリ、ルートのインデックス、初日から守る 5 つのルールでできている

すでに保守している 1 つのディレクトリを、[バンドル](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)にします。必要なのは、ルートの `index.md`、すべてのページの 3 つの frontmatter キー、ページごとのインデックスの 1 行です。同時に 5 つのルールを採用してください。私たちはほとんどを最初から採用し、後から足した 1 つで書き直しが発生しました。

このページは `experienced` です。手順とルールは、約 360 ページと約 1,000 枚のリファレンスカードを OKF v0.3 に移した経験から来ています。最初のバンドルをゼロから作る時間は測っていないので、このページは所要時間を示しません。

![最初のバンドルは、ルートのインデックスを持つ 1 つのディレクトリで、ページごとに 3 つのキーとインデックスの 1 行があり、バリデーターと自前のチェッカーでチェックします。](first-bundle-steps.svg)

## ステップ 1: ディレクトリを 1 つ選び、そのパスを保つ

1 つのディレクトリが 1 つのバンドルになります。ハウツーのページや決定レコードのフォルダーなど、すでに人が使っているものを選びます。ファイルを移動したり名前を変えたりしないでください。ほかのページ、スクリプト、リンクがそのパスを指しています。frontmatter とインデックスの行を足すだけで、ファイルの配置はそのままにします。[ディレクトリを 1 つずつ、各ページを読みながら移行する](../adopt/migrate-one-directory-at-a-time.md)と[移行してもファイル名と場所は変えない](../adopt/keep-paths-stable.md)を参照してください。

まだ変換していないページは、そのままにできます。`type` のない `.md` ファイルはコンセプトではなく、コンシューマーは読み飛ばします（OKF v0.3 §3.2）。[移行済みのページと未移行のページは同じバンドルに置ける](../adopt/mixed-bundles-are-valid.md)を参照してください。

## ステップ 2: ルートのインデックスを書く

バンドルルートの `index.md` は、frontmatter を持つ唯一のインデックスです。そのキーは任意ですが、仕様は、プロデューサーが `okf_version` を宣言すべきだとしています（OKF v0.3 §8.1）。バージョンは引用符で囲み、YAML が文字列として読むようにします（OKF v0.3 §4）。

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

`description` は、ファイル名からではなく、ページを読んでから書きます。読まずに書いた description は、インデックスを読むすべての人を誤解させます。[description は、ページを読んでから書く](../frontmatter/write-descriptions-by-reading.md)を参照してください。ツールがすでに読んでいる frontmatter がページにあるなら、3 つのキーを先頭に足し、既存のキーには触れません。[既存の frontmatter の上に OKF のキーを足す](../frontmatter/add-keys-without-breaking-existing-ones.md)を参照してください。

## ステップ 4: すべてのページにインデックスの行を付ける

各項目は `* [Title](url) - description` で、コンセプトの `description` を入れるべきです（OKF v0.3 §8）。下の階層の `index.md` に frontmatter はありません（OKF v0.3 §8）。大きなグループは、ルートのインデックスを際限なく伸ばさずに、それ専用の下の階層のインデックスに分けます。[インデックスは大きくなる](../index-and-log/indexes-grow.md)を参照してください。

## ステップ 5: ログを始める

`log.md` は、日付つきの見出しを新しい順に並べ、frontmatter は付けません（OKF v0.3 §9）。バンドルの構造を変える変更と同じ変更の中で、1 行書きます。[ログは同じ変更の中で書く](../index-and-log/write-the-log-in-the-same-change.md)を参照してください。

```markdown
## YYYY-MM-DD

- **Update** Converted the onboarding pages to OKF concepts.
```

## ステップ 6: チェックする

仕様のリポジトリで公開されているバリデーターを実行し、続けて自前のルールのチェックを実行します。バリデーターが確かめるのは適合です。自分のルールは知りません。[公式バリデーターは最低ラインにすぎない](../checks/the-official-validator-is-a-floor.md)を参照してください。

## 初日に採用する 5 つのルール

1. **`type`、`title`、`description` を必須にする。** 仕様が求めるのは `type` だけです（OKF v0.3 §4.1）。ほかの 2 つがないと、インデックスに見せるものがありません。[type だけでなく title と description も必須にする](../frontmatter/require-three-keys.md)を参照してください。
2. **type の語彙を小さな表で固定する。** type は中央に登録されないので（OKF v0.3 §4.1）、自分で決めます。表とチェッカーは同じ変更で直します。テンプレートからコピーしたページはテンプレートの type を持ち続けることがあるので、確認してください。[type の語彙を小さな表 1 つに固定する](../frontmatter/fix-the-type-vocabulary.md)と[テンプレートからコピーしたページは type Template のまま残る](../frontmatter/template-type-left-behind.md)を参照してください。
3. **すべてのコンセプトをインデックスから到達できるようにし、チェックは足りない行を出力する。** [すべてのコンセプトをインデックスから到達できるようにする](../index-and-log/every-concept-reachable-from-an-index.md)を参照してください。
4. **拡張キーのプレフィックスを今決める。** 仕様は `x-<producer>-<name>` を求めています（OKF v0.3 §4.1）。私たちはプレフィックスを後から変え、17 ページと、それを読むコードを書き直しました。[プレフィックスは早めに決める](../extensions/choose-your-prefix-early.md)を参照してください。
5. **ルールは文章でなく、チェックで強制する。** テストの中と、変更をマージする前に実行します。文章で書いたルールは、毎回読まれるとは限りません。[ルールは文章でなくチェックで強制する](../checks/enforce-with-checks-not-prose.md)を参照してください。

チェッカーのルールファイルは、これだけ小さくできます。

```yaml
# okf-rules.yaml, read by your own checker
required_keys: [type, title, description]
types: [Overview, Playbook, Reference, Policy, Decision]
extension_prefix: x-acme-
```

役に立つエラーメッセージは、足すべき行をそのまま書き手に伝えます。

```text
onboarding/escalation.md: not reachable from any index
  add this line to onboarding/index.md:
  * [Escalating a ticket](escalation.md) - When and how support staff hand a ticket to the on-call engineer.
```

## コストと、ここで止めるとき

ページを足すたびにインデックスに 1 行が要り、チェッカーは保守し続けるコードになります。ディレクトリのページが 12 ほどで、検索がすでにそれらを見つけているなら、先へ進む前に[検索で足りている、ページが少ない、インデックスを誰も読まない場合、OKF は要らないかもしれない](when-not-to-use-okf.md)を読んでください。

## どう確かめたか

このページは `experienced` です。ルール 1、3、5 は、OKF を導入する決定の一部で、移行の全体を通して動いていました。インデックスのチェックが足す行を出力するのは、ページを書くエージェントがインデックスの項目を忘れたり、パスを間違えて書いたりしたからです。ルール 4 は、私たちが実際に代償を払ったルールです。拡張キーのプレフィックスを使い始めた後に変更し、その変更は 17 ページと、それを読むコードに及びました。最初のバンドルにかかる時間は測っていません。
