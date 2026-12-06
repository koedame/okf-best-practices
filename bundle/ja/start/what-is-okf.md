---
type: Overview
title: "OKF は YAML frontmatter つきの Markdown ファイルのディレクトリ"
description: "OKF のバンドルは Markdown ファイルのディレクトリツリーで、frontmatter に空でない type を宣言したファイルがコンセプトになります。仕様がこれ以上に求めることは少なく、規定のテキストは仕様のリポジトリにある SPEC.md です。"
tags: [okf, specification, bundle]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "2f24f057641184e6daf7fc729ced1af96694dfb47f199cf72a6666cb54d97103"
---

# OKF は YAML frontmatter つきの Markdown ファイルのディレクトリ

Open Knowledge Format (OKF) は、知識を Markdown ファイルのディレクトリとして保存します。各ファイルは YAML の frontmatter のブロックで始まります。frontmatter に空でない `type` を宣言したファイルがコンセプトで、形式のそのほかの部分はほとんどが任意です。

このページは OKF バージョン 0.3 を説明します。規定のテキストは [OKF の仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)です。このガイドは非公式で、規定ではありません。

## バンドルは配布の単位

仕様は[バンドル](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)を "a self-contained, hierarchical collection of knowledge documents. The unit of distribution."（自己完結した、階層的な知識文書の集まり。配布の単位）と定義しています (OKF v0.3 §2)。バンドルは、git リポジトリ（仕様が推奨する形）、tar または zip のアーカイブ、より大きなリポジトリのサブディレクトリのどれでも配布できます (OKF v0.3 §3)。サブディレクトリの場合は、frontmatter を持つバンドルルートの `index.md` が、バンドルの始まる場所を示します (OKF v0.3 §2)。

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

これらのファイルを振り分ける規則は次のとおりです (OKF v0.3 §3.1, §3.2)。

- ファイル名が `.md` で終わり、予約名ではなく、frontmatter に空でない `type` があるファイルは、コンセプトです。
- frontmatter がないファイルや、`type` がないファイルは、コンセプトではありません。コンシューマーはそのファイルを読み飛ばし、適合には影響せず、バリデーターは警告すべきです。`README.md` をバンドルの中に置けるのは、このためです。
- `.md` で終わらないファイルはアセットです。リンクの先にも、パスフィールドの値にもなれます。
- 名前が `.` で始まるファイルとディレクトリは、バンドルに含まれません。バンドルルートの外に出るシンボリックリンクはたどりません。
- `index.md` と `log.md` は予約名です。プロデューサーはこれらをコンセプトに使ってはならず、コンシューマーは frontmatter の中身にかかわらず、これらをコンセプトとして扱ってはなりません。

コンセプトは、バンドル内のパスから `.md` を除いたものを ID とします (OKF v0.3 §2)。上のツリーでは、`onboarding/first-week` がコンセプトIDです。

## コンセプトに必要なキーは 1 つ

frontmatter は 1 行目の `---` ちょうどで始まり、次の `---` ちょうどの行で終わります。内容は、core スキーマの YAML 1.2 のマッピングとして解析できなければなりません (OKF v0.3 §4)。最小限について、仕様は明確です。"`type` is the only key that is always required. A concept that has only `type` is fully conformant." (OKF v0.3 §4.1)（`type` は常に必須の唯一のキーです。`type` だけを持つコンセプトも完全に適合します）。

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
tags: [onboarding, support]
---

# First week for new support staff
```

`type` の値の中央リストはなく、コンシューマーは知らない種類を受け入れなければなりません (OKF v0.3 §4.1)。`title`、`description` (1 文)、`resource`、`tags` は任意です。独自のキーは `x-` プレフィックスの下に置きます。今後の OKF のバージョンは、このプレフィックスを使いません (OKF v0.3 §4.1)。本文は CommonMark で、GitHub Flavored Markdown の表と脚注を使えます (OKF v0.3 §4.2)。

## インデックスとログは、形が決まった任意のファイル

`index.md` は、どの階層にも置けます。本文は見出しと、その下の `* [Title](url) - description` の行で、各項目にはコンセプトの `description` を入れるべきです (OKF v0.3 §8)。frontmatter を持つのはバンドルルートのインデックスだけで、キーは `okf_version`、`title`、`description`、`license` のすべてが任意です。ただし仕様は、プロデューサーが各バンドルに `okf_version` を持つルートのインデックスを置くべきだとしています (OKF v0.3 §8.1)。

`log.md` は、変更を `## YYYY-MM-DD` の見出しの下に新しい日付から順に記録します。本文は散文の項目で、frontmatter はありません (OKF v0.3 §9)。

## リンクは型を持たず、信頼のフィールドは任意

リンクは普通の Markdown のリンクです。"A link asserts an untyped, directed relationship." (OKF v0.3 §2)（リンクは、型のない有向の関係を表明する）。`[[wikilink]]` はリンクではありません (OKF v0.3 §6.1)。`/` で始まるパスはバンドルルートから、それ以外のパスはそのファイル自身のディレクトリから解決され、コンシューマーは両方を解決しなければなりません (OKF v0.3 §6)。

出所とライフサイクルのキー (`sources`、`generated`、`verified`、`status`、`stale_after`) は、すべて任意です (OKF v0.3 §5)。これらから計算する信頼レベルは "are advisory signals, not access control." (OKF v0.3 §5.3)（助言的なシグナルであり、アクセス制御ではない）とされています。

## 適合に求められるのは 2 つ

バンドルが適合するのは、すべての `.md` ファイルの frontmatter が YAML のマッピングとして解析でき、予約ファイルがそれぞれの節に従っているときです (OKF v0.3 §11)。コンシューマーは、任意のフィールドがない、種類が未知、拡張キーが未知、リンク切れ、`index.md` がない、のいずれの理由でもバンドルを拒否してはなりません (OKF v0.3 §11)。適合したバンドルでも利用者に残る判断は、[仕様が利用者に任せていること](what-the-spec-leaves-to-you.md)にあります。

## 仕様の読み方

規定のテキストは、[仕様のリポジトリ](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)にある `SPEC.md` で、Apache-2.0 でライセンスされています。仕様への変更の提案は、このリポジトリの issue から始まります。

OKF はまだ 1.0 に達していません。1.0 より前は、マイナーバージョンに破壊的変更が含まれることがあり、その 1 つ 1 つを仕様の Changes の節に載せなければなりません (OKF v0.3 §12)。1.0 がいつ出るかは、仕様に書かれていません。

OKF を要約するサイトはほかにもあり、要約が以前のバージョンを説明していることがあります。要約がどのバージョンを指すかを確かめてください。このガイドを含め、要約が仕様と食い違うときは、仕様が正しいです。

OKF が自分のドキュメントに合うかを判断するには、[OKF で得たのは統一された形と読めるインデックスで、検出や回答の改善ではなかった](benefits-and-costs.md)を読んでください。1 つのディレクトリで試すには、[最初のバンドルは、1 つのディレクトリ、ルートのインデックス、初日から守る 5 つのルールでできている](your-first-bundle.md)に従います。用語は[用語集](../meta/glossary.md)で定義しています。
