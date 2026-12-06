---
type: Comparison
title: プレーンな Markdown に対して OKF が足すのは、ページの種類・インデックス・チェック
description: OKF のページは、数行の frontmatter が付いたプレーンな Markdown のページです。違いは、すべてのページに種類があり、すべてのディレクトリがページを一覧でき、チェッカーが両方を強制できることです。インデックスを読む人もチェッカーを回す人もいないなら、プレーンな Markdown で足ります。
tags: [markdown, index, checks, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-plain-markdown.md
x-okfbp-source-sha256: "ca641dc02149d8b4581d0d987020182014de2b5e76eefa112f9eb1e1e72e967f"
---

# プレーンな Markdown に対して OKF が足すのは、ページの種類・インデックス・チェック

OKF は Markdown を置き換えません。コンセプトは、`type` を宣言する YAML の frontmatter が付いた Markdown ファイルです（OKF v0.3 §3.2、§4.1）。プレーンな Markdown に対して得られるのは、すべてのページの type、すべてのディレクトリのインデックス、その両方を機械で検査できることです。代わりに払うのは、ページごとにインデックスの 1 行を書く手間と、チェッカーを回す手間です。

既存のプレーンな Markdown 約 360 ページを、ディレクトリ単位で OKF に移し、以後の新しいページは OKF で書いています。

## プレーンな Markdown が優れる点

- **手間がかからない。** 新しいページは新しいファイルです。書く frontmatter も、足すインデックスの行も、通すチェックもありません。
- **どのツールも同じように読める。** レンダラー、Wiki、サイトジェネレーター、サイズの上限は、いずれもページが内容で始まることを前提にしています。ファイルをどこかに送るとき、最初に壊れるのは frontmatter です（[frontmatter がエクスポートを壊す](../adopt/frontmatter-breaks-exports.md)を参照）。
- **バージョンの変化に振り回されない。** Markdown は、使っているあいだに変わりません。OKF は 1.0 より前で、マイナーバージョンに破壊的変更が入ることがあります（OKF v0.3 §12）。[2 回のアップグレードでの 4 つの破壊的変更](../versions/four-breaking-changes-in-two-upgrades.md)を参照してください。
- **検索もうまく働く。** テストでは、エージェントは同じ 24 問に、プレーンなページでも OKF の形のページでも同じように答えました（[検索がすでに届く質問では、OKF の構造は役に立たなかった](okf-and-search.md)を参照）。

1 人が保守する数ページなら、たいていはこれらの利点のほうが上回ります。

## OKF が足すもの

### すべてのページの種類

`type` は、仕様が常に要求する唯一のキーです（OKF v0.3 §4.1）。仕様は値を決めておらず、コンシューマーは未知の type を受け入れなければなりません。私たちは小さな語彙を自分たちで決め、ツールが、意思決定の記録とハウツーのページを、読まずに区別できるようにしました。[type の語彙を固定する](../frontmatter/fix-the-type-vocabulary.md)を参照してください。

### すべてのディレクトリのインデックス

`index.md` は、ディレクトリのコンセプトを 1 行ずつ、そのコンセプトの description とともに一覧にします（OKF v0.3 §8）。仕様では任意の `title` と `description` も、私たちはすべてのページに必須にし、インデックスのどの行にも中身があるようにしています（[3 つのキーを必須にする](../frontmatter/require-three-keys.md)を参照）。インデックスを 1 つ読めば、すべてのファイルを開かずに、「これについて何があるか」に答えられます。

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### 機械で検査できること

プレーンな Markdown には、チェッカーが守らせられるルールがありません。type とインデックスがあれば、いくつもあります。自作のチェッカーは、テストスイートの中と変更が入る前に走り、次の場合に失敗します。

- frontmatter のない新しいページ、または語彙にない `type` のページ
- どのインデックスからも届かないページ
- どこも指さないインデックスのリンク

届かないページには、問題だけでなく、足すべき行も出力します。

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

私たちにとって最も大きな違いはここです。以前は、「新しいページには要約が必要で、一覧に載せること」は、コントリビューターガイドの 1 文でした。いまは、失敗するテストです。[すべてのコンセプトをインデックスから届くようにする](../index-and-log/every-concept-reachable-from-an-index.md)を参照してください。

## 両者の行き来は段階的にできる

frontmatter のない、または `type` のない `.md` ファイルは、コンセプトではありません。コンシューマーはそれを読み飛ばし、適合にも影響しません（OKF v0.3 §3.2）。そのため、移行したページと未移行のページを同じバンドルに置け、ディレクトリ単位で変換できます。[混在したバンドルも有効](../adopt/mixed-bundles-are-valid.md)を参照してください。約 360 ページを 1 週間以内に変換しました。description を書くため、1 ページずつ読みました。

## コスト

- **ページごとに、インデックスの 1 行がずっと要る。** ページを足すか消すたびに、インデックスが変わります。インデックスのうち 2 つは約 220 行と約 230 行に育ち、約 1,000 枚のリファレンスカードを並べるものは約 1,000 行になりました。[インデックスは育つ](../index-and-log/indexes-grow.md)を参照してください。
- **回し続け、速く保たなければならないチェッカー。** 約 1,700 ページの時点で、最初のチェッカーは 1 回の実行に 4 秒以上かかり、何百回も呼ばれました。[チェッカーを速くする](../checks/make-the-checker-fast.md)を参照してください。
- **周辺のツールでの不具合。** 行数を数えるサイズのチェックは、frontmatter を足したとたんに失敗しました。Wiki に送ったページは、frontmatter がテキストとして表示されました。どちらも、バンドルの周りのツールの修正が必要でした。
- **検索がすでに届く質問では、答えの正確さは上がらない。**

## プレーンな Markdown のままにするとき

インデックスを読む人がいない、チェッカーを回す人がいない、あるいはページが少なくて、ディレクトリの一覧で何があるかわかるなら、プレーンな Markdown のままにしてください。「すべてのページが一覧に載り、要約されている」のようなルールを、記憶に頼らずテストで強制したくなったら、OKF に移ります。

## どう確かめたか

経験: 約 360 ページを移し、以後はすべての変更でチェッカーを走らせています。インデックスの行数は測定した値です。前と後で、読み手の所要時間や見つけやすさは測定していません。
