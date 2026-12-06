---
type: Concept
title: "適合の条件は 2 つで、規約は自分で足す"
description: "バンドルが OKF v0.3 に適合するのは、frontmatter が解析でき、index.md と log.md が正しい形のときです。type の名前、必須キー、すべてのページをインデックスに載せるか、陳腐化、関係の種類は利用者が決めます。バンドルが使いやすいかどうかは、この決め方で変わります。"
tags: [specification, conformance, conventions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-the-spec-leaves-to-you.md
x-okfbp-source-sha256: "d22ea1a0f582cf133eaa0e9a729f4c81e49fedf77df5060d888f6e0855c60373"
---

# 適合の条件は 2 つで、規約は自分で足す

[バンドル](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)が OKF v0.3 に適合するのは、2 つの条件が成り立つときです。どんな type を置くか、すべてのページにどのキーを付けるか、すべてのページをインデックスに載せるかなど、バンドルを読みやすくするための決めごとは、すべてプロデューサーに任されています。

このページのエビデンスレベルは `reasoned`（仕様の本文から導いた考え）です。仕様に何が書かれていて、そこから何が言えるかを述べます。仕様が決めていない部分は、このガイドのほかのページで扱います。

## 仕様が決めていること

仕様が定めているのは、ファイルの形と、コンシューマーが受け入れなければならないものです。

- **適合**。バンドルが適合するのは、（1）すべての `.md` ファイルの frontmatter が YAML のマッピングとして解析でき、（2） `index.md` と `log.md` がそれぞれの節に従っているときです（OKF v0.3 §11）。
- **コンセプトとは何か**。予約名でなく、空でない `type` を持つ frontmatter がある `.md` ファイルです（OKF v0.3 §3.2）。
- **予約名**。`index.md` と `log.md` は、コンセプトになりません（OKF v0.3 §3.1）。
- **frontmatter の構文**。`---` だけの行にはさまれた YAML 1.2 のマッピングです。プロデューサーは、ファイルを編集するときに未知のキーを残さなければなりません（OKF v0.3 §4, §4.1）。
- **必須のキーは 1 つ**。`type` は、常に必須の唯一のキーです（OKF v0.3 §4.1）。
- **パスの解決**。`/` で始まるパスはバンドルのルートから、それ以外のパスはファイルのディレクトリから解決します（OKF v0.3 §6）。
- **status の値**。`draft`、`stable`、`deprecated` のいずれかです。未知の値は stable として扱いません（OKF v0.3 §5.4）。
- **信頼レベル**。現在の `verified` イベントだけから計算します。unverified、machine-confirmed、human-reviewed のいずれかです（OKF v0.3 §5.3）。`team:` のアクターは human-reviewed に達しません（OKF v0.3 §7）。
- **ログの見出し**。`## YYYY-MM-DD` で、新しい日付が先です（OKF v0.3 §9）。
- **許容**。コンシューマーは、任意のフィールドがない、種類が未知、拡張キーが未知、リンク切れ、`index.md` がない、のいずれの理由でもバンドルを拒否してはなりません（OKF v0.3 §11）。

![仕様が決めるのはファイルの形と、コンシューマーが受け入れなければならないもので、バンドルを読みやすくする規約はプロデューサーに任されています。](spec-decides-vs-leaves.svg)

## 仕様が決めずに残していること

| 問い | 仕様の定め | このガイドで扱うページ |
|---|---|---|
| `type` の名前に何を使うか | 一元管理するレジストリはなく、コンシューマーは未知の種類を受け入れなければならない（OKF v0.3 §4.1） | [type の語彙を小さな表 1 つに固定する](../frontmatter/fix-the-type-vocabulary.md)、[テンプレートからコピーしたページは type Template のまま残る](../frontmatter/template-type-left-behind.md) |
| `type` のほかにどのキーを必須にするか | `title`、`description`、`resource`、`tags` は任意（OKF v0.3 §4.1） | [type だけでなく title と description も必須にする](../frontmatter/require-three-keys.md) |
| すべてのコンセプトをインデックスに載せるか | `index.md` はどの階層でも任意（OKF v0.3 §8）で、ないことを理由に拒否してはならない（OKF v0.3 §11） | [すべてのコンセプトをインデックスから到達できるようにする](../index-and-log/every-concept-reachable-from-an-index.md) |
| ページはいつ陳腐化するか | `stale_after` は任意の絶対時刻（OKF v0.3 §5.5）。§4.1 と §5 のキーに、内容のハッシュを持つものはない | [陳腐化は履歴から検出できる](../staleness/staleness-from-history.md)、[stale_after か履歴か](../trust/stale-after-or-history.md) |
| リンクが表すのはどんな関係か | リンクは型を持たない（OKF v0.3 §2）。型つきの関係は検討され、先送りされた（OKF v0.3 §12.2） | [リンクは一方向に書く](../links/write-links-in-one-direction.md)、[汎用ツールは独自拡張を無視する](../limits/generic-tools-ignore-your-extensions.md) |
| 拡張のプレフィックスを何にするか | プロデューサーは、キーを `x-<producer>-<name>` と名づけるべき（OKF v0.3 §4.1）。プロデューサー名は利用者が決める | [プレフィックスは早めに決める](../extensions/choose-your-prefix-early.md) |
| 誰を人のレビュアーとみなすか | `human:` は、人が書いた、または確認した内容に使わなければならない（OKF v0.3 §7）。信頼レベルは参考にする目安で、アクセス制御ではない（OKF v0.3 §5.3） | [team: は human ではない](../trust/team-is-not-human.md)、[人による確認が意味するもの](../people/what-human-confirmation-means.md) |
| どの `.md` ファイルをバンドルの外に置くか | `type` のないファイルは読み飛ばされ、適合に影響しない（OKF v0.3 §3.2） | [ほかのツールが固有の形式で読むファイルは、バンドルの外に置く](../adopt/decide-what-stays-outside.md)、[frontmatter を付けられない Markdown は、理由つきの除外表に置く](../adopt/exclusions-need-reasons.md) |
| どの信頼フィールドを埋めるか | §5 はすべて任意 | [信頼フィールドは効果のある所に使う](../trust/trust-fields-where-they-pay.md) |
| 独自のルールをどう守らせるか | 仕様は、適合のほかに守らせる仕組みを定めていない | [ルールは文章でなくチェックで強制する](../checks/enforce-with-checks-not-prose.md) |

## 適合したバンドルでも、使いにくいことはある

仕様は、コンシューマーが未知の種類、リンク切れ、`index.md` がないことを受け入れなければならないとしています（OKF v0.3 §11）。つまり、コンセプトの半分がどのインデックスにも載らず、同じ type が 3 通りに綴られ、どのページが最新かを示すものが何もなくても、バンドルは適合します。適合して防げるのは、コンシューマーにバンドルを拒否されることだけです。読み手が目当てのものを見つけられるかどうかまでは保証しません。

読み手の助けになるもの、つまりルックアップテーブルのように引けるインデックスは、プロデューサーが規約を足し、それをチェックして初めて得られます。自分たちのバンドルに公式バリデーターを通したところ、エラーは 1 件も出ず、実際に当たった問題はすべて自分たちの規約の側にありました。この測定は、[公式バリデーターは最低ラインにすぎない](../checks/the-official-validator-is-a-floor.md)にあります。

## 規約を足すコスト

規約を 1 つ足すたびに、チェックが 1 つ要ります。チェックがなければ、ページが増えるにつれて規約は守られなくなります。規約は少なく抑えてください。1.0 より前のマイナーバージョンには破壊的変更が含まれることがあります（OKF v0.3 §12）。そのため、`type`、`title`、`description` のように長く変わっていないキーを土台にした規約は、新しいフィールドを土台にした規約より、維持のコストが低く済みます。バージョンの変更の記録は、[2 回のアップグレードで 4 つの破壊的変更](../versions/four-breaking-changes-in-two-upgrades.md)にあります。

規約が要らないなら、OKF も要らないかもしれません。[検索で足りている、ページが少ない、インデックスを誰も読まない場合、OKF は要らないかもしれない](when-not-to-use-okf.md)を参照してください。

## 根拠

このページは `reasoned` です。OKF v0.3 の本文から導いた議論で、仕様についての記述にはすべて節番号を付けています。仕様が決めていない部分をほかのチームがどう埋めているかは調べていません。表の右の列のページは自分たちが実際に使った経験にもとづいており、それぞれのページにエビデンスレベルを示しています。
