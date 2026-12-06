---
type: Comparison
title: プレーンな Markdown に対して OKF が足すのは、ページの種類・インデックス・チェック
description: OKF のページは、数行の frontmatter が付いただけのプレーンな Markdown のページです。違いは、すべてのページに種類があり、すべてのディレクトリにページの一覧を置けて、その両方をチェッカーで強制できることです。インデックスを読む人もチェッカーを回す人もいないなら、プレーンな Markdown で足ります。
tags: [markdown, index, checks, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-plain-markdown.md
x-okfbp-source-sha256: "ca641dc02149d8b4581d0d987020182014de2b5e76eefa112f9eb1e1e72e967f"
---

# プレーンな Markdown に対して OKF が足すのは、ページの種類・インデックス・チェック

OKF は Markdown を置き換えるものではありません。コンセプトは、`type` を宣言する YAML の frontmatter が付いた Markdown ファイルです（OKF v0.3 §3.2、§4.1）。プレーンな Markdown と比べて得られるのは、すべてのページの type と、すべてのディレクトリのインデックスと、その両方を機械でチェックできることです。その代わり、ページごとにインデックスの 1 行を書く手間と、チェッカーを回す手間がかかります。

既存のプレーンな Markdown 約 360 ページをディレクトリ単位で OKF に移し、その後の新しいページは OKF で書いています。

## プレーンな Markdown が優れる点

- **手間がかからない**。新しいページはファイルを 1 つ作るだけです。frontmatter を書くことも、インデックスに行を足すことも、チェックを通すこともありません。
- **どのツールでも同じように読める**。レンダラー、Wiki、サイトジェネレーター、サイズの上限は、どれもページが本文から始まることを前提にしています。ファイルをどこかに送ると、最初に問題になるのは frontmatter です（[frontmatter がエクスポートを壊す](../adopt/frontmatter-breaks-exports.md)を参照）。
- **バージョンの変化に振り回されない**。Markdown は使っている途中で変わりません。OKF は 1.0 より前で、マイナーバージョンに破壊的変更が入ることがあります（OKF v0.3 §12）。[2 回のアップグレードでの 4 つの破壊的変更](../versions/four-breaking-changes-in-two-upgrades.md)を参照してください。
- **検索も同じようにうまくいく**。テストでは、同じ 24 問に対して、エージェントはプレーンなページでも OKF の形のページでも同じ成績でした（[検索で答えが見つかる質問では、OKF の構造は役に立たなかった](okf-and-search.md)を参照）。

1 人で保守する数ページなら、たいていはこちらの利点のほうが大きくなります。

## OKF が足すもの

### すべてのページの種類

`type` は、仕様が常に必須とする唯一のキーです（OKF v0.3 §4.1）。仕様は値を決めておらず、コンシューマーは知らない type も受け入れなければなりません。ここでは小さな語彙を自分たちで決め、ツールが意思決定の記録とハウツーのページを、中身を読まずに区別できるようにしました。[type の語彙を固定する](../frontmatter/fix-the-type-vocabulary.md)を参照してください。

### すべてのディレクトリのインデックス

`index.md` には、ディレクトリのコンセプトを 1 行に 1 つずつ、description と一緒に並べます（OKF v0.3 §8）。仕様では任意の `title` と `description` も、ここではすべてのページで必須にして、インデックスのどの行にも中身が入るようにしています（[3 つのキーを必須にする](../frontmatter/require-three-keys.md)を参照）。インデックスを 1 つ読めば、ファイルを 1 つずつ開かなくても「これについて何があるか」に答えられます。

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### 機械でチェックできること

プレーンな Markdown には、チェッカーで守らせられるルールがありません。type とインデックスがあれば、守らせられるルールがいくつもできます。自作のチェッカーは、テストスイートの中と変更が入る前に走り、次の場合に失敗します。

- frontmatter のない新しいページ、または語彙にない `type` のページ
- どのインデックスからも届かないページ
- リンク先が存在しないインデックスのリンク

インデックスから届かないページについては、問題だけでなく、足すべき行も出力します。

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

いちばん大きな違いはここでした。以前は、「新しいページには要約を書き、一覧に載せること」はコントリビューターガイドの 1 文にすぎませんでした。今は、守らなければテストが失敗します。[すべてのコンセプトをインデックスから届くようにする](../index-and-log/every-concept-reachable-from-an-index.md)を参照してください。

## 段階的に移行できる

frontmatter や `type` のない `.md` ファイルは、コンセプトではありません。コンシューマーはそれを読み飛ばし、仕様への適合にも影響しません（OKF v0.3 §3.2）。そのため、移行済みのページと未移行のページを同じバンドルに置けて、ディレクトリ単位で変換できます。[混在したバンドルも有効](../adopt/mixed-bundles-are-valid.md)を参照してください。約 360 ページを 1 週間以内に変換しました。description を書くために、1 ページずつ読みました。

## コスト

- **ページごとに、インデックスの 1 行をずっと保守する**。ページを足したり消したりするたびに、インデックスも変わります。インデックスのうち 2 つは約 220 行と約 230 行に増え、約 1,000 枚のリファレンスカードを並べるものは約 1,000 行になりました。[インデックスは育つ](../index-and-log/indexes-grow.md)を参照してください。
- **チェッカーを回し続け、速さを保つ必要がある**。約 1,700 ページの時点で、最初のチェッカーは 1 回の実行に 4 秒以上かかり、それが何百回も呼ばれていました。[チェッカーを速くする](../checks/make-the-checker-fast.md)を参照してください。
- **周辺のツールで不具合が出る**。行数を数えるサイズのチェックは、frontmatter を足したとたんに失敗しました。Wiki に送ったページでは、frontmatter がテキストとして表示されました。どちらも、バンドルの周りのツールを直す必要がありました。
- **検索で答えが見つかる質問では、答えの正確さは上がらない**

## プレーンな Markdown のままにするとき

インデックスを読む人がいない、チェッカーを回す人がいない、あるいはページが少なくてディレクトリの一覧を見れば何があるかわかるなら、プレーンな Markdown のままにしてください。「すべてのページが一覧に載っていて、要約がある」のようなルールを、人の記憶に頼らずテストで守らせたくなったら、OKF に移ります。

## 根拠

`experienced` です。約 360 ページを移し、その後はすべての変更でチェッカーを走らせています。インデックスの行数は実際に数えた値です。移行の前後で、読み手がかかる時間や探しやすさは測っていません。
