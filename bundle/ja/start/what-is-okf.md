---
type: Overview
title: "OKF は YAML frontmatter つきの Markdown ファイルのディレクトリ"
description: "OKF のバンドルは Markdown ファイルのディレクトリツリーで、frontmatter に空でない type を宣言したファイルがコンセプトです。仕様がそれ以外に求めることはわずかで、規定となる本文は仕様のリポジトリの SPEC.md です。"
tags: [okf, specification, bundle]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "099ce8365723ab0cc4b2220b2173a5fbc296629e19eb3737ee9b391555e1af5c"
---

# OKF は YAML frontmatter つきの Markdown ファイルのディレクトリ

Open Knowledge Format (OKF) は、知識を Markdown ファイルのディレクトリとして保存します。各ファイルは YAML の frontmatter のブロックで始まります。frontmatter に空でない `type` を宣言したファイルがコンセプトです。ほかの取り決めは、ほとんどが任意です。

OKF は、LLM が Markdown のページの Wiki を書いて保守する LLM Wiki のパターンを、形式としてまとめたものとして紹介されました。[OKF を発表した記事](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing)は、OKF を "an open specification that formalizes the LLM-wiki pattern into a portable, interoperable format."（LLM Wiki のパターンを、持ち運べて相互運用できる形式にまとめたオープンな仕様）と呼んでいます。2 つの違いは、[LLM Wiki は 1 つのプロンプトから始められ、OKF はその形を固定してほかのツールが頼れるようにする](../compare/okf-and-the-llm-wiki-pattern.md)にあります。

このページでは OKF バージョン 0.3 を説明します。規定となるのは [OKF の仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)です。このガイドは非公式で、規定ではありません。

## バンドルは配布の単位

仕様は[バンドル](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)を "a self-contained, hierarchical collection of knowledge documents. The unit of distribution."（自己完結した、階層的な知識文書の集まり。配布の単位）と定義しています（OKF v0.3 §2）。バンドルは、git リポジトリ（仕様が推奨する形）、tar または zip のアーカイブ、より大きなリポジトリのサブディレクトリのどの形でも配布できます（OKF v0.3 §3）。サブディレクトリで配布するときは、バンドルのルートに置いた frontmatter つきの `index.md` が、どこからがバンドルかを示します（OKF v0.3 §2）。

![空でない type を持つ Markdown ファイルだけがコンセプトです。index.md と log.md は予約名で、それ以外のファイルはアセットか、対象外です。](bundle-anatomy.svg)

```text
acme-handbook/
├── index.md              # bundle-root index; frontmatter declares okf_version
├── log.md                # change log with dated headings, newest first
├── onboarding/
│   ├── index.md          # lower-level index, no frontmatter
│   └── first-week.md     # concept: frontmatter with type: Playbook
├── reference/
│   └── billing-api.md    # concept: type: Reference
├── README.md             # no type, so not a concept; consumers skip it
├── diagrams/flow.png     # not a .md file, so an asset
└── .drafts/              # starts with a dot, so not part of the bundle
```

これらのファイルを振り分ける規則は次のとおりです（OKF v0.3 §3.1, §3.2）。

- ファイル名が `.md` で終わり、予約名ではなく、frontmatter に空でない `type` があるファイルは、コンセプトです。
- frontmatter がないファイルや、`type` がないファイルは、コンセプトではありません。コンシューマーはこうしたファイルを読み飛ばします。適合には影響せず、バリデーターは警告を出すべきです。`README.md` をバンドルの中に置けるのは、このためです。
- `.md` で終わらないファイルはアセットです。リンク先やパスフィールドの値に指定できます。
- 名前が `.` で始まるファイルとディレクトリは、バンドルに含まれません。バンドルのルートの外を指すシンボリックリンクはたどりません。
- `index.md` と `log.md` は予約名です。プロデューサーはこれらをコンセプトに使ってはならず、コンシューマーは frontmatter の中身にかかわらず、これらをコンセプトとして扱ってはなりません。

コンセプトの ID は、バンドル内のパスから `.md` を除いたものです（OKF v0.3 §2）。上のツリーでは、`onboarding/first-week` がコンセプトIDです。

## コンセプトに必要なキーは 1 つ

frontmatter は、1 行目の `---` だけの行で始まり、次の `---` だけの行で終わります。内容は、core スキーマの YAML 1.2 のマッピングとして解析できなければなりません（OKF v0.3 §4）。最低限何が要るかは、仕様がはっきり書いています。"`type` is the only key that is always required. A concept that has only `type` is fully conformant."（OKF v0.3 §4.1）（`type` は常に必須の唯一のキーです。`type` だけを持つコンセプトも完全に適合します）。

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
tags: [onboarding, support]
---

# First week for new support staff
```

`type` の値を一元管理するリストはなく、コンシューマーは知らない種類も受け入れなければなりません（OKF v0.3 §4.1）。`title`、`description`（1 文）、`resource`、`tags` は任意です。独自のキーは `x-` プレフィックスの下に置きます。将来の OKF のバージョンが、このプレフィックスを使うことはありません（OKF v0.3 §4.1）。本文は CommonMark で、GitHub Flavored Markdown の表と脚注を使えます（OKF v0.3 §4.2）。

## インデックスとログは、形が決まった任意のファイル

`index.md` は、どの階層にも置けます。本文は見出しと、その下に並ぶ `* [Title](url) - description` 形式の行で、各行にはコンセプトの `description` を入れるべきです（OKF v0.3 §8）。frontmatter を持つのはバンドルのルートのインデックスだけで、そのキー（`okf_version`、`title`、`description`、`license`）はすべて任意です。ただし仕様は、`okf_version` を持つルートのインデックスを各バンドルに置くべきだとしています（OKF v0.3 §8.1）。

`log.md` には、変更を `## YYYY-MM-DD` の見出しの下に、新しい日付から順に記録します。本文は散文の項目で、frontmatter はありません（OKF v0.3 §9）。

## リンクは型を持たず、信頼フィールドは任意

リンクは普通の Markdown のリンクです。"A link asserts an untyped, directed relationship."（OKF v0.3 §2）（リンクは、型を持たない有向の関係を表す）。`[[wikilink]]` はリンクではありません（OKF v0.3 §6.1）。`/` で始まるパスはバンドルのルートから、それ以外のパスはそのファイル自身のディレクトリから解決され、コンシューマーは両方を解決しなければなりません（OKF v0.3 §6）。

出どころとライフサイクルを表すキー（`sources`、`generated`、`verified`、`status`、`stale_after`）は、すべて任意です（OKF v0.3 §5）。これらのキーから計算する信頼レベルについて、仕様は "are advisory signals, not access control."（OKF v0.3 §5.3）（参考にする目安であり、アクセス制御ではない）としています。

## 適合に求められるのは 2 つ

バンドルが適合するのは、すべての `.md` ファイルの frontmatter が YAML のマッピングとして解析でき、予約名のファイルがそれぞれの節の定めに従っているときです（OKF v0.3 §11）。コンシューマーは、任意のフィールドがない、種類が未知、拡張キーが未知、リンク切れ、`index.md` がない、のいずれの理由でもバンドルを拒否してはなりません（OKF v0.3 §11）。適合したあとも利用者が決めることは、[仕様が利用者に任せていること](what-the-spec-leaves-to-you.md)にまとめています。

## 仕様の読み方

規定となる本文は、[仕様のリポジトリ](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)の `SPEC.md` で、ライセンスは Apache-2.0 です。仕様の変更は、まずこのリポジトリに Issue を立てて提案します。

OKF はまだ 1.0 に達していません。1.0 より前は、マイナーバージョンに破壊的変更が含まれることがあり、その場合は変更を 1 つずつ仕様の Changes の節に載せなければなりません（OKF v0.3 §12）。1.0 がいつ出るかは、仕様に書かれていません。

OKF を要約したサイトはほかにもありますが、古いバージョンのまま説明していることがあります。要約を読むときは、どのバージョンについて書かれたものかを確かめてください。要約と仕様が食い違っていたら、このガイドを含め、正しいのは仕様のほうです。

OKF が自分のドキュメントに合うかを判断するには、[OKF で得たのは統一された形と読めるインデックスで、検出や回答の改善ではなかった](benefits-and-costs.md)を読んでください。1 つのディレクトリで試すには、[最初のバンドルは、1 つのディレクトリ、ルートのインデックス、初日から守る 5 つのルールでできている](your-first-bundle.md)の手順に従ってください。用語は[用語集](../meta/glossary.md)で定義しています。
