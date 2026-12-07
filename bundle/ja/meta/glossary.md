---
type: Reference
title: OKF の用語と、このガイドでの言葉の使い方
description: このガイドで使う OKF v0.3 の用語の定義（仕様の該当する節つき）と、バンドル、コンセプト、インデックス、プロデューサー、コンシューマーなど、このガイドで 1 つの意味に固定して使う言葉の定義です。
tags: [meta, glossary, specification]
x-okfbp-nav-title: "用語集"
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/glossary.md
x-okfbp-source-sha256: "36695b905a4ba2cd876fb76a2cb90d6338f22b8741562a9283bf4e5eecb8ebd0"
---

# OKF の用語と、このガイドでの言葉の使い方

以下の OKF の用語には、それぞれを定義している [OKF v0.3 の仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)の節を添えています。仕様の原文が十分に短い所は引用しています。2 つ目の表は、このガイドで常に 1 つの意味で使う言葉の一覧です。

## 仕様の用語

| 用語 | 意味 | 節 |
|---|---|---|
| バンドル（bundle） | "A self-contained, hierarchical collection of knowledge documents. The unit of distribution."（自己完結した、階層的な知識ドキュメントの集まり。配布の単位。）配布の形は、git リポジトリ（推奨）、アーカイブ、大きなリポジトリの中のサブディレクトリのいずれかです。 | OKF v0.3 §2、§3 |
| バンドルのルート（bundle root） | バンドルの最上位のディレクトリ。`/` で始まるパスはここから解決されます。バンドルが大きなリポジトリの中にあるときは、frontmatter を持つ `index.md` がバンドルのルートの目印になります。 | OKF v0.3 §2、§6 |
| コンセプト（concept） | 名前が `.md` で終わり、予約名ではなく、frontmatter に空でない `type` があるファイル。ほかの `.md` ファイルは読み飛ばされます。 | OKF v0.3 §3.2 |
| コンセプトID（concept ID） | "The path of the concept's file within the bundle, with the `.md` suffix removed."（バンドル内でのコンセプトのファイルのパスから、`.md` の接尾辞を除いたもの。） | OKF v0.3 §2 |
| アセット（asset） | `.md` で終わらないファイル。リンク先やパスフィールドの値に指定できますが、コンセプトではありません。 | OKF v0.3 §3.2 |
| 予約名（reserved names） | `index.md` と `log.md`。どんな frontmatter を含んでいても、コンセプトにはなりません。 | OKF v0.3 §3.1 |
| frontmatter | 1 行目が `---` だけの行で始まり、次に `---` だけの行が現れるまでの YAML のブロック。YAML 1.2 のコアスキーマのマッピングとしてパースできなければなりません。 | OKF v0.3 §4 |
| `type` | 唯一の必須キー。`Playbook` や `Reference` のような短い文字列です。値を一元的に登録する仕組みはなく、コンシューマーは未知の値を受け入れなければなりません。 | OKF v0.3 §4.1 |
| `title`、`description`、`resource`、`tags` | 任意の frontmatter のキー。`description` は 1 文です。`resource` は元のアセットの URI です。`tags` は YAML のリストです。 | OKF v0.3 §4.1 |
| 拡張キー（extension key） | 自分で定義し、`x-<producer>-<name>` と名付けるキー。OKF の今後のバージョンが `x-` で始まるキーを定義することはありません。ファイルを編集するプロデューサーは、自分の知らないキーを消さずに残さなければなりません。 | OKF v0.3 §4.1 |
| `index.md` | どの階層にも置ける任意のファイルで、ディレクトリの中身を見出しの下に `* [Title](url) - description` の形の行で一覧にします。frontmatter を持つのは、バンドルのルートの `index.md` だけです。 | OKF v0.3 §8 |
| バンドルのルートの `index.md` の frontmatter | 任意の `okf_version`、`title`、`description`、`license`。`description` は、エージェントが多数のバンドルから選ぶときの手がかりになります。 | OKF v0.3 §8.1 |
| `okf_version` | バンドルが宣言する OKF のバージョン。ルートの `index.md` に、引用符で囲んだ文字列で書きます。コンシューマーは、知らないバージョンでも読める範囲で読むべきです。 | OKF v0.3 §8.1、§12 |
| `log.md` | 任意の変更履歴。`## YYYY-MM-DD` の見出しを新しい順に並べ、各項目は文章で書き、frontmatter は付けません。 | OKF v0.3 §9 |
| リンク（link） | インライン形式または参照形式の Markdown リンク。"A link asserts an untyped, directed relationship."（リンクは、型のない、向きのある関係を表す。）`[[wikilink]]` はリンクではありません。コンシューマーは、リンク切れを受け入れなければなりません。 | OKF v0.3 §2、§6.1 |
| パスフィールド（path field） | 値がパスである frontmatter のキー: `resource`、`sources[].resource`、`computation`、`executor.resource`、`attester.resource`、`superseded_by`。 | OKF v0.3 §6.2 |
| バンドルグラフ（bundle graph） | バンドル内のコンセプトへのリンクと、パスフィールドが作る辺からなるグラフ。 | OKF v0.3 §6.4 |
| プロデューサー / コンシューマー（producer / consumer） | バンドルを書く人 / 読む人。仕様は、予約名や適合などの規則を、それぞれが負う義務として書いています。 | OKF v0.3 §3.1、§11 |
| `sources` | 内容の出典を挙げる任意のリスト。各項目に `resource` が必要です。本文の主張は、出典の `id` を脚注のラベルにして出典を示します。 | OKF v0.3 §5.1、§4.2 |
| `generated` | `{ by, at }` の形で、内容を作った主体と、意味が最後に変わった日時を書きます。`by` は必須です。 | OKF v0.3 §5.2 |
| `verified` | `{ by, at }` の形のイベントのリストで、`by` と `at` はどちらも必須です。イベントが 1 つなら、リストにせず 1 つのマッピングで書いてもかまいません。 | OKF v0.3 §5.2 |
| 現在（current） | `at` が `generated.at` 以降の `verified` のイベント、または `generated` がないときのすべてのイベント。 | OKF v0.3 §5.3 |
| 信頼レベル（trust tier） | 現在のイベントだけから決まります。未検証（なし）、機械が確認（`human:` でないアクターだけ）、人がレビュー済み（`human:` のアクターが 1 つ以上）。"Trust tiers are advisory signals, not access control."（信頼レベルは参考のための目安であり、アクセス制御ではない。） | OKF v0.3 §5.3 |
| 信頼フィールド（trust fields） | 仕様の用語ではありません。このガイドでの呼び方で、出どころとライフサイクルを表す任意のキー `sources`、`generated`、`verified`、`status`、`stale_after` をまとめて指します。 | OKF v0.3 §5 |
| `status` | `draft`、`stable`、`deprecated`。省略すると `stable` です。未知の値は、安定したものとして扱われません。 | OKF v0.3 §5.4 |
| `superseded_by` | 後継のコンセプトを指す 1 つのパス。`status` が `deprecated` のときだけ意味を持ちます。 | OKF v0.3 §5.4 |
| `stale_after` | 絶対時刻。その時刻以降、内容は陳腐化した状態になります。"a person or a process must check the content again. It does not mean that the content is false."（人かプロセスが内容を確認し直す必要がある。内容が誤りだという意味ではない。）パースできない値を、陳腐化していないものとして扱ってはなりません。 | OKF v0.3 §5.5 |
| アクター（actor） | 内容を生成または検証した主体。エージェントなら `<producer>/<version>`、それ以外は `<scheme>:<id>` の形で、スキームは `human:`、`team:`、`process:` です。人が書いた、または確認した内容には、`human:` を使わなければなりません。`team:` が「人がレビュー済み」に達することはありません。 | OKF v0.3 §7 |
| Attested Computation | 内容が計算結果で、`runtime` を必須とするコンセプトの type。コンシューマーは、`runtime` と `attester` がない値を attested と表示してはなりません。 | OKF v0.3 §10 |
| 適合（conformance） | すべての `.md` ファイルの frontmatter が YAML のマッピングとしてパースでき、`index.md` と `log.md` がそれぞれの節に従っているとき、バンドルは適合します。 | OKF v0.3 §11 |
| バージョンの方針（version policy） | バージョンは `<major>.<minor>` です。1.0 より前は、マイナーバージョンに破壊的変更が入ることがあり、それぞれが Changes の節に挙げられます。1.0 以降のマイナーバージョンには、後方互換の変更だけが入ります。 | OKF v0.3 §12 |
| `references/` | 外部資料のコピー、実行手順、コーディング規約を置くのに慣習的に使う（必須ではない）ディレクトリ。 | OKF v0.3 §6.3 |
| MUST、SHOULD、MAY | 仕様はこれらの語を使っています。このガイドでは、ふつうの意味どおり必須・推奨・許可と読みます。v0.3 の本文には、これらの語を定義する文はありません。 | OKF v0.3（全文） |

## このガイドが 1 つの意味で使う言葉

| 用語 | 指すもの | 代わりに使わない語 |
|---|---|---|
| バンドル | 1 つの単位として配られる OKF ファイルのディレクトリツリー | リポ、vault、ナレッジベース |
| コンセプト | `type` を宣言する frontmatter を持つ 1 つの Markdown ファイル | ノート、ドキュメント（地の文では「ページ」でよい。仕様の定義が問題になる所では「コンセプト」と書く） |
| インデックス | ディレクトリが持つものを一覧にする `index.md` | 目次、README |
| プロデューサー / コンシューマー | バンドルを書く人 / 読む人（人でもツールでも） | 著者 / ユーザー |
| 仕様 | 版を明示した OKF の仕様の本文 | 「標準」、「OKF によれば」 |
| 私たち | このガイドの保守者 | OKF プロジェクト |
| LLM Wiki | [Andrej Karpathy の "LLM Wiki" の gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) が説明するパターン。人が集めた生の資料をもとに、スキーマの文書の指示に従って、LLM が `index.md` と `log.md` を持つ Markdown の Wiki を書いて保守する。OKF を発表した記事は、OKF をこのパターンを形式にまとめたものと説明しているが、仕様はこの語を使っていない。[OKF と LLM Wiki のパターン](../compare/okf-and-the-llm-wiki-pattern.md)を参照。 | OKF そのもの、または LLM が読める Wiki 全般 |
| エビデンスレベル | 各プラクティスと落とし穴に示す、`measured`、`experienced`、`anticipated`、`reasoned` のどれか。[エビデンスレベル](evidence-levels.md)を参照。 | - |

このガイドを誰が保守しているか、仕様とどういう関係にあるかは、[正本は英語で、訳が古くなればそう表示し、仕様と食い違えば仕様に従う](how-this-guide-is-maintained.md)に書いています。
