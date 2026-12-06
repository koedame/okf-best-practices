---
type: Concept
title: "適合の条件は 2 つで、規約は自分で足す"
description: "バンドルが OKF v0.3 に適合するのは、frontmatter が解析でき、index.md と log.md が正しい形のときです。type の名前、必須キー、インデックスの網羅、陳腐化、関係の種類は利用者に任されており、この選択がバンドルの使いやすさを決めます。"
tags: [specification, conformance, conventions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-the-spec-leaves-to-you.md
x-okfbp-source-sha256: "d22ea1a0f582cf133eaa0e9a729f4c81e49fedf77df5060d888f6e0855c60373"
---

# 適合の条件は 2 つで、規約は自分で足す

[バンドル](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)が OKF v0.3 に適合するのは、2 つの条件が成り立つときです。どの type があるか、どのキーをすべてのページに付けるか、すべてのページをインデックスに載せるかなど、バンドルを読みやすくすることはすべて、プロデューサーに任されています。

このページは、仕様のテキストから導いた `reasoned` です。仕様が何を述べ、それが何を意味するかを書いています。このガイドのほかのページは、仕様が開けたままにしている部分を扱います。

## 仕様が決めていること

仕様は、ファイルの形と、コンシューマーが許容しなければならないことを定めています。

- **適合。** バンドルが適合するのは、(1) すべての `.md` ファイルの frontmatter が YAML のマッピングとして解析でき、(2) `index.md` と `log.md` がそれぞれの節に従っているときです (OKF v0.3 §11)。
- **コンセプトとは何か。** 予約名でなく、空でない `type` を持つ frontmatter がある `.md` ファイルです (OKF v0.3 §3.2)。
- **予約名。** `index.md` と `log.md` は、コンセプトになりません (OKF v0.3 §3.1)。
- **frontmatter の構文。** `---` ちょうどの行にはさまれた YAML 1.2 のマッピングです。プロデューサーは、ファイルを編集するときに未知のキーを残さなければなりません (OKF v0.3 §4, §4.1)。
- **必須のキーは 1 つ。** `type` は、常に必須の唯一のキーです (OKF v0.3 §4.1)。
- **パスの解決。** `/` で始まるパスはバンドルルートから、それ以外のパスはファイルのディレクトリから解決します (OKF v0.3 §6)。
- **status の値。** `draft`、`stable`、`deprecated` のいずれかです。未知の値は stable として扱いません (OKF v0.3 §5.4)。
- **信頼レベル。** 現在の `verified` イベントだけから計算します。unverified、machine-confirmed、human-reviewed のいずれかです (OKF v0.3 §5.3)。`team:` のアクターは human-reviewed に達しません (OKF v0.3 §7)。
- **ログの見出し。** `## YYYY-MM-DD` で、新しい日付が先です (OKF v0.3 §9)。
- **許容。** コンシューマーは、任意のフィールドがない、種類が未知、拡張キーが未知、リンク切れ、`index.md` がない、のいずれの理由でもバンドルを拒否してはなりません (OKF v0.3 §11)。

![仕様が決めるのはファイルの形とコンシューマーの許容で、バンドルを読みやすくする規約はプロデューサーに任されています。](spec-decides-vs-leaves.svg)

## 仕様が開けているところ

| 問い | 仕様の定め | このガイドで扱うページ |
|---|---|---|
| どの `type` の名前があるか。 | 中央のレジストリはなく、コンシューマーは未知の種類を受け入れなければならない (OKF v0.3 §4.1) | [type の語彙を小さな表 1 つに固定する](../frontmatter/fix-the-type-vocabulary.md)、[テンプレートからコピーしたページは type Template のまま残る](../frontmatter/template-type-left-behind.md) |
| `type` のほかにどのキーを必須にするか。 | `title`、`description`、`resource`、`tags` は任意 (OKF v0.3 §4.1) | [type だけでなく title と description も必須にする](../frontmatter/require-three-keys.md) |
| すべてのコンセプトをインデックスに載せなければならないか。 | `index.md` はどの階層でも任意 (OKF v0.3 §8) で、ないことを理由に拒否してはならない (OKF v0.3 §11) | [すべてのコンセプトをインデックスから到達できるようにする](../index-and-log/every-concept-reachable-from-an-index.md) |
| ページはいつ古くなるか。 | `stale_after` は任意の絶対時刻 (OKF v0.3 §5.5)。§4.1 と §5 のキーに、内容のハッシュを持つものはない | [陳腐化は履歴から検出できる](../staleness/staleness-from-history.md)、[stale_after か履歴か](../trust/stale-after-or-history.md) |
| リンクはどんな種類の関係か。 | リンクは型を持たない (OKF v0.3 §2)。型つきの関係は検討され、先送りされた (OKF v0.3 §12.2) | [リンクは一方向に書く](../links/write-links-in-one-direction.md)、[汎用ツールは独自拡張を無視する](../limits/generic-tools-ignore-your-extensions.md) |
| 拡張のプレフィックスは何にするか。 | プロデューサーは、キーを `x-<producer>-<name>` と名づけるべき (OKF v0.3 §4.1)。プロデューサー名は利用者が決める | [プレフィックスは早めに決める](../extensions/choose-your-prefix-early.md) |
| 誰が人のレビュアーとみなされるか。 | `human:` は、人が書いた、または確認した内容に使わなければならない (OKF v0.3 §7)。信頼レベルは助言的で、アクセス制御ではない (OKF v0.3 §5.3) | [team: は human ではない](../trust/team-is-not-human.md)、[人による確認が意味するもの](../people/what-human-confirmation-means.md) |
| どの `.md` ファイルを外に置くか。 | `type` のないファイルは読み飛ばされ、適合に影響しない (OKF v0.3 §3.2) | [ほかのツールが固有の形式で読むファイルは、バンドルの外に置く](../adopt/decide-what-stays-outside.md)、[frontmatter を付けられない Markdown は、理由つきの除外表に置く](../adopt/exclusions-need-reasons.md) |
| どの信頼のフィールドを埋めるか。 | §5 はすべて任意 | [信頼フィールドは効果のある所に使う](../trust/trust-fields-where-they-pay.md) |
| 利用者のルールをどう強制するか。 | 仕様は、適合のほかに強制を定義していない | [ルールは文章でなくチェックで強制する](../checks/enforce-with-checks-not-prose.md) |

## 適合したバンドルでも、使いにくいことはある

仕様は、コンシューマーが未知の種類、リンク切れ、`index.md` がないことを受け入れなければならないとしています (OKF v0.3 §11)。つまり、バンドルは、コンセプトの半分がどのインデックスにも載らず、同じ type が 3 通りに綴られ、どのページが最新かを示すものが何もなくても、適合できます。適合が守るのは、コンシューマーがバンドルを拒否してしまうことからです。読み手が中で何かを見つけられることまでは、約束しません。

読み手の助けになる部分、つまり引ける表のように読めるインデックスは、プロデューサーが足して検査する規約から生まれます。私たち自身のバンドルに公式のバリデーターを通したところ、エラーは出ず、遭遇した問題はすべて私たち自身の規約にありました。この測定は、[公式のバリデーターは最低ラインにすぎない](../checks/the-official-validator-is-a-floor.md)にあります。

## 規約を足すコスト

足した規約には、それぞれチェックが要ります。なければ、ページが増えるにつれて崩れます。規約は少なく保ってください。1.0 より前のマイナーバージョンには破壊的変更が含まれることがあります (OKF v0.3 §12)。そのため、`type`、`title`、`description` のように変わらずにきたキーの上に作った規約は、新しいフィールドの上に作った規約より、保つ費用が安く済みます。バージョンの変更の記録は、[2 回のアップグレードで 4 つの破壊的変更](../versions/four-breaking-changes-in-two-upgrades.md)にあります。

規約が要らないなら、OKF も要らないかもしれません。[検索で足りている、ページが少ない、インデックスを誰も読まない場合、OKF は要らないかもしれない](when-not-to-use-okf.md)を参照してください。

## 根拠

このページは `reasoned` です。OKF v0.3 のテキストからの議論で、仕様に関する各記述に節番号を付けています。ほかのチームが空白をどう埋めているかは調べていません。表の右の列が指すページの根拠は、私たち自身の利用から来ており、各ページがそれぞれの段階を示しています。
