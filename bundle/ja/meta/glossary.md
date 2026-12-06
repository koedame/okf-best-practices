---
type: Reference
title: OKF の用語と、このガイドが使う言葉の用語集
description: このガイドが使う OKF v0.3 の用語の定義 (それぞれ、定義する仕様の節つき) と、バンドル、コンセプト、インデックス、プロデューサー、コンシューマーなど、このガイドが 1 つの意味に固定して使う言葉の定義。
tags: [meta, glossary, specification]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/glossary.md
x-okfbp-source-sha256: "2b74e94b0232cceb630579dddd96cba2a0f5243bbec47863173dad73ff380398"
---

# OKF の用語と、このガイドが使う言葉の用語集

以下の OKF の各用語には、それを定義する [OKF v0.3 の仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)の節を添えています。仕様自身の言葉が十分に短いところは、引用しています。2 つ目の表は、このガイドが常に 1 つの意味で使う言葉の一覧です。

## 仕様の用語

| 用語 | 意味 | 節 |
|---|---|---|
| バンドル (bundle) | "A self-contained, hierarchical collection of knowledge documents. The unit of distribution." (自己完結した、階層的な知識ドキュメントの集まり。配布の単位。) git リポジトリ (推奨)、アーカイブ、より大きなリポジトリのサブディレクトリとして配られます。 | OKF v0.3 §2、§3 |
| バンドルのルート (bundle root) | バンドルの最上位のディレクトリ。`/` で始まるパスはここから解決されます。バンドルがより大きなリポジトリの中にあるとき、frontmatter を持つバンドルのルートの `index.md` が、ルートを示します。 | OKF v0.3 §2、§6 |
| コンセプト (concept) | 名前が `.md` で終わり、予約名ではなく、frontmatter に空でない `type` があるファイル。ほかの `.md` ファイルは読み飛ばされます。 | OKF v0.3 §3.2 |
| コンセプトID (concept ID) | "The path of the concept's file within the bundle, with the `.md` suffix removed." (バンドル内でのコンセプトのファイルのパスから、`.md` の接尾辞を除いたもの。) | OKF v0.3 §2 |
| アセット (asset) | `.md` で終わらないファイル。リンク先やパスフィールドの値になれますが、コンセプトではありません。 | OKF v0.3 §3.2 |
| 予約名 (reserved names) | `index.md` と `log.md`。どんな frontmatter を含んでいても、コンセプトにはなりません。 | OKF v0.3 §3.1 |
| frontmatter | 先頭行がちょうど `---` で、次にちょうど `---` が現れるまでの YAML のブロック。コアスキーマの YAML 1.2 のマッピングとしてパースできなければなりません。 | OKF v0.3 §4 |
| `type` | 常に必須の唯一のキー。`Playbook` や `Reference` のような短い文字列。中央では登録されず、コンシューマーは未知の値を受け入れなければなりません。 | OKF v0.3 §4.1 |
| `title`、`description`、`resource`、`tags` | 任意の frontmatter のキー。`description` は 1 文です。`resource` は元のアセットの URI です。`tags` は YAML のリストです。 | OKF v0.3 §4.1 |
| 拡張キー (extension key) | 自分で定義し、`x-<producer>-<name>` と名付けるキー。将来の OKF のバージョンは `x-` のキーを定義せず、ファイルを編集するプロデューサーは、知らないキーを保持しなければなりません。 | OKF v0.3 §4.1 |
| `index.md` | どの階層にも置ける任意のファイルで、ディレクトリが持つものを、見出しの下に `* [Title](url) - description` の行として一覧にします。frontmatter を持つのは、バンドルのルートのインデックスだけです。 | OKF v0.3 §8 |
| バンドルのルートのインデックスの frontmatter | 任意の `okf_version`、`title`、`description`、`license`。`description` は、多数のバンドルからエージェントが選ぶのを助けます。 | OKF v0.3 §8.1 |
| `okf_version` | バンドルが宣言する OKF のバージョン。ルートのインデックスに、引用符つきの文字列で書きます。コンシューマーは、未知のバージョンを、できる範囲で読むべきです。 | OKF v0.3 §8.1、§12 |
| `log.md` | `## YYYY-MM-DD` の見出し、新しいものが先、文章のエントリー、frontmatter なし、の任意の変更履歴。 | OKF v0.3 §9 |
| リンク (link) | インライン形式または参照形式の Markdown リンク。"A link asserts an untyped, directed relationship." (リンクは、型のない、向きのある関係を主張する。) `[[wikilink]]` はリンクではありません。コンシューマーは、リンク切れを受け入れなければなりません。 | OKF v0.3 §2、§6.1 |
| パスフィールド (path field) | 値がパスである frontmatter のキー: `resource`、`sources[].resource`、`computation`、`executor.resource`、`attester.resource`、`superseded_by`。 | OKF v0.3 §6.2 |
| バンドルグラフ (bundle graph) | バンドル内のコンセプトへのリンクと、パスフィールドからの辺。 | OKF v0.3 §6.4 |
| プロデューサー / コンシューマー (producer / consumer) | バンドルを書く人 / 読む人。仕様は、予約名や適合の規則などで、それぞれに対する義務として規則を述べます。 | OKF v0.3 §3.1、§11 |
| `sources` | 内容がどこから来たかの、任意のリスト。各項目に `resource` が要ります。主張は、ソースの `id` を脚注のラベルとして使って、ソースを引用します。 | OKF v0.3 §5.1、§4.2 |
| `generated` | `{ by, at }`: 内容を作ったのは誰か、意味がいつ最後に変わったか。`by` は必須です。 | OKF v0.3 §5.2 |
| `verified` | `{ by, at }` のイベントのリストで、どちらも必須です。1 つのイベントは、単一のマッピングとして書いてもかまいません。 | OKF v0.3 §5.2 |
| 現在 (current) | `at` が `generated.at` 以降の `verified` のイベント、または `generated` がないときのすべてのイベント。 | OKF v0.3 §5.3 |
| 信頼レベル (trust tier) | 現在のイベントだけから計算されます。未検証 (なし)、機械が確認 (`human:` でないアクターだけ)、人がレビュー済み (`human:` のアクターが 1 つ以上)。"Trust tiers are advisory signals, not access control." (信頼レベルは助言的なシグナルであり、アクセス制御ではない。) | OKF v0.3 §5.3 |
| 信頼フィールド (trust fields) | 仕様が定義する用語ではありません。このガイドが、来歴とライフサイクルの任意のキー、`sources`、`generated`、`verified`、`status`、`stale_after` を指すのに使います。 | OKF v0.3 §5 |
| `status` | `draft`、`stable`、`deprecated`。省略すると `stable` です。未知の値は、安定したものとして扱われません。 | OKF v0.3 §5.4 |
| `superseded_by` | 置き換えるコンセプトへの 1 つのパス。`status` が `deprecated` のときだけ意味を持ちます。 | OKF v0.3 §5.4 |
| `stale_after` | 絶対時刻。その時刻以降、内容は陳腐化した状態になります。"a person or a process must check the content again. It does not mean that the content is false." (人かプロセスが、内容を再び確認しなければならない。内容が誤りだという意味ではない。) パースできない値は、新しいものとして扱ってはなりません。 | OKF v0.3 §5.5 |
| アクター (actor) | 内容を生成または検証した主体: エージェントなら `<producer>/<version>`、または `<scheme>:<id>` で、スキームは `human:`、`team:`、`process:` です。人が書いた、または確認した内容には、`human:` を使わなければなりません。`team:` が「人がレビュー済み」に達することはありません。 | OKF v0.3 §7 |
| Attested Computation | 内容が計算で、`runtime` が必須のコンセプトの type。コンシューマーは、`runtime` と `attester` なしに、値を attested として示してはなりません。 | OKF v0.3 §10 |
| 適合 (conformance) | すべての `.md` ファイルの frontmatter が YAML のマッピングとしてパースでき、`index.md` と `log.md` がそれぞれの節に従っているとき、バンドルは適合します。 | OKF v0.3 §11 |
| バージョンの方針 (version policy) | バージョンは `<major>.<minor>` です。1.0 より前は、マイナーバージョンに破壊的変更が入ることがあり、それぞれが Changes の節に挙げられます。1.0 以降は、マイナーバージョンは後方互換の変更だけを足します。 | OKF v0.3 §12 |
| `references/` | 外部の資料の写し、実行の手順、コードの慣習を置くための、慣習としての (必須ではない) ディレクトリ。 | OKF v0.3 §6.3 |
| MUST、SHOULD、MAY | 仕様はこれらの語を使い、このガイドは、通常の意味、つまり要求、推奨、許可として読みます。現在の v0.3 のテキストには、これらを定義する文はありません。 | OKF v0.3 (全文) |

## このガイドが 1 つの意味で使う言葉

| 用語 | 使う場面 | 使わない場面 |
|---|---|---|
| バンドル | 1 つの単位として配られる OKF ファイルのディレクトリツリー | リポ、vault、ナレッジベース |
| コンセプト | `type` を宣言する frontmatter を持つ 1 つの Markdown ファイル | ノート、ドキュメント (ウェブサイトについての地の文では「ページ」でよい) |
| インデックス | ディレクトリが持つものを一覧にする `index.md` | 目次、README |
| プロデューサー / コンシューマー | バンドルを書く人 / 読む人 (人でもツールでも) | 著者 / ユーザー |
| 仕様 | 版を明示した、OKF の仕様のテキスト | 「標準」、「OKF によれば」 |
| 私たち | このガイドの保守者 | OKF プロジェクト |
| エビデンスレベル | 各実践と落とし穴に述べる、`measured`、`experienced`、`anticipated`、`reasoned` のうちの 1 つ。[エビデンスレベル](evidence-levels.md)を参照。 | - |

このガイドを誰が保守していて、仕様とどう関係するかは、[英語が原文で、翻訳は遅れると分かるようになっていて、仕様と食い違うときは仕様が正しい](how-this-guide-is-maintained.md)にあります。
