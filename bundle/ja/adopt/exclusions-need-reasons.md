---
type: Practice
title: "frontmatter を付けられない Markdown は、理由つきの除外表に置く"
description: "Markdown ファイルの中には、OKF の frontmatter を足すと壊れるものがあります。そうしたファイルを 1 つずつ、またはパターンで、1 行の理由とともに表に載せます。ファイルがなくなった項目はチェッカーに報告させ、表に古い項目が溜まらないようにします。"
tags: [adoption, checks, exclusions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/exclusions-need-reasons.md
x-okfbp-source-sha256: "5a81bed5e4323423ae94da99587b92029b673a2a05a0261f8a06697e3fd81253"
---

# frontmatter を付けられない Markdown は、理由つきの除外表に置く

バンドルの中の `.md` ファイルには、OKF の frontmatter を付けてはいけないものがあります。そうしたファイルを 1 つずつ、またはパターンで、1 行の理由とともに表に載せ、ファイルがなくなった項目はチェッカーが指摘するようにします。表がなければ、わざと何も付けていないファイルと付け忘れたファイルの見分けがつきません。

## 起きたこと

約 360 ページを移行するうちに、`type`、`title`、`description` を足すと何かが壊れる Markdown ファイルが 4 種類見つかりました。

| 種類 | frontmatter で壊れる理由 |
|---|---|
| ほかの場所にコピーされるテンプレート | テンプレートはエージェントのプロンプトにコピーされるので、frontmatter までプロンプトに入ってしまう。 |
| スクリプトが実行のたびに書き直すレポート | 次の実行でファイルが上書きされ、frontmatter が消える。このファイルは出力で、調べるための知識ではない。 |
| 固定されたベンチマークの入力 | タスクのテキストと採点基準は、バイト列のハッシュで固定されている。frontmatter を足すと入力が変わり、気づかないうちにベンチマークの新しい版ができてしまう。 |
| 外部のファイルを原文のまま写したコピー | コピーには元の frontmatter がすでにある。`type` を足すと、正確なコピーではなくなる。 |

これらのファイルをそのままにしておくことは、仕様で認められています。空でない `type` を持たない `.md` ファイルはコンセプトではなく、コンシューマーは読み飛ばします（[OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）。ただし、バリデーターはそうしたファイルに警告すべき（SHOULD）とされています（OKF v0.3 §3.2）。公式バリデーターを実行すると、この警告が約 340 件出ました。すべて、スクリプトが生成するレポートに対するものでした。予想どおりの警告が数百件並ぶと、本当に見るべき 1 件、つまり誰かが移行し忘れた新しいページの警告が埋もれてしまいます。

## 対応

自作のチェッカーは、すべてのページに `type`、`title`、`description` を求めます。除外表は設定から読みます。正確なパスとパターンをそれぞれ別のマップに置き、各項目の値に理由を書きます。

```yaml
excluded_paths:
  team/templates/handoff-prompt.md: "Copied into agent prompts; frontmatter would end up in the prompt"
excluded_globs:
  "reports/*/generated/*.md": "Rewritten by the build script on every run"
  "benchmarks/*/task.md": "Benchmark input pinned by a content hash; frontmatter would change the input"
  "vendor/upstream/*.md": "Verbatim copy of an upstream file, including its own frontmatter"
```

項目に一致するファイルは読み飛ばします。それ以外の `.md` ファイルで 3 つのキーがそろっていないものは、すべてチェックで失敗します。理由は各項目の値そのものなので、理由を書かずにパスだけを足すことはできません。

正確なパスの項目のうち、ファイルがもう存在しないものもチェッカーが報告します。

```
exclusion table: team/templates/handoff-prompt.md no longer exists. Remove this line.
```

これがないと、とうに削除されたファイルの項目が表に溜まっていき、どの除外がまだ必要なのか誰にもわからなくなります。このチェッカーが報告するのは正確なパスの項目だけで、何にも一致しないパターンは報告しません。パターンを少なく保つべき理由がもう 1 つ増えるわけです。

## コストと、向かない場合

- **除外したファイルは OKF のコンシューマーから見えない**。コンセプトではないので、インデックスにも、バンドルを読むツールにも出てきません。生成されるレポートとベンチマークの入力については、それが狙いでした。
- **パターンは広く当たりすぎる**。`reports/*/generated/*.md` のようなパターンは、誰かがそのフォルダーに置いた手書きのページまで除外してしまいます。パターンは、ツールしか書き込まないフォルダーに限ってください。
- **レビューするファイルが 1 つ増える**。新しい項目には、レビュアーが反論できるだけの理由が必要です。

バンドルにこうしたファイルがなければ、表は要りません。バリデーターの警告を放置してよいなら表は省けますが、ページの移行忘れを知らせる警告も見えなくなります。ツールが独自の形式で読み、そもそもバンドルの中に置く必要のないファイルは、外に置いてください。[ほかのツールが固有の形式で読むファイルは、バンドルの外に置く](decide-what-stays-outside.md)を参照してください。

## 根拠

`experienced` です。4 種類とも、複数のバンドルにまたがる約 3,000 の Markdown ファイルを持つリポジトリを移行する中で見つかりました。バリデーターの警告約 340 件という数は、公式バリデーターを 1 回実行したときのものです。古い項目の報告が何回出たかは記録していません。
