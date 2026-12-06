---
type: Practice
title: "frontmatter を付けられない Markdown は、理由つきの除外表に置く"
description: "Markdown ファイルの中には、OKF の frontmatter を足すと壊れるものがあります。それぞれを、またはパターンを、1 行の理由とともに一覧にし、ファイルがなくなった項目はチェッカーに報告させて、表が腐らないようにします。"
tags: [adoption, checks, exclusions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/exclusions-need-reasons.md
x-okfbp-source-sha256: "5a81bed5e4323423ae94da99587b92029b673a2a05a0261f8a06697e3fd81253"
---

# frontmatter を付けられない Markdown は、理由つきの除外表に置く

バンドルの中の `.md` ファイルには、OKF の frontmatter を付けてはいけないものがあります。それぞれを、またはそのパターンを、1 行の理由とともに表に載せ、ファイルがなくなった項目はチェッカーが指摘するようにします。表がなければ、意図的に何も付けていないファイルと、忘れられたファイルは、見分けがつきません。

## 何が起きたか

約 360 ページを移行している間に、`type`、`title`、`description` を足すと何かが壊れる Markdown ファイルが 4 種類見つかりました。

| 種類 | frontmatter で壊れる理由 |
|---|---|
| ほかの場所にコピーされるテンプレート | テンプレートはエージェントのプロンプトにコピーされる。frontmatter がプロンプトの中に入ってしまう。 |
| スクリプトが実行のたびに書き直すレポート | 次の実行がファイルを上書きするので、frontmatter が消える。ファイルは出力であり、引くための知識ではない。 |
| 固定されたベンチマークの入力 | タスクのテキストと採点表は、バイトのハッシュで固定されている。frontmatter を足すと入力が変わり、気づかないうちにベンチマークの新しい版ができる。 |
| ほかから持ってきたファイルの原文のままのコピー | コピーは、すでに元の frontmatter を持っている。`type` を足すと、もう正確なコピーではなくなる。 |

仕様は、これらのファイルをそのままにしておくことを認めています。空でない `type` のない `.md` ファイルはコンセプトではなく、コンシューマーは読み飛ばします ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。ただし、バリデーターは、そのようなファイルに警告すべき (SHOULD) とされています (OKF v0.3 §3.2)。公式のバリデーターを実行すると、そのような警告が約 340 件出て、そのすべてが、スクリプトが生成するレポートから来ていました。予想どおりの警告が数百件あると、本当に重要な 1 件、つまり、誰かが移行し忘れた新しいページが埋もれます。

## 何をしたか

私たちのチェッカーは、すべてのページに `type`、`title`、`description` を求めます。設定から除外表を読み、正確なパスは 1 つのマップに、パターンはもう 1 つのマップに置き、各項目の値が理由になっています。

```yaml
excluded_paths:
  team/templates/handoff-prompt.md: "Copied into agent prompts; frontmatter would end up in the prompt"
excluded_globs:
  "reports/*/generated/*.md": "Rewritten by the build script on every run"
  "benchmarks/*/task.md": "Benchmark input pinned by a content hash; frontmatter would change the input"
  "vendor/upstream/*.md": "Verbatim copy of an upstream file, including its own frontmatter"
```

項目に一致するファイルは読み飛ばされます。3 つのキーのないそのほかの `.md` ファイルは、すべてチェックに失敗します。理由は各項目の値なので、理由を書かずにパスを足す場所はありません。

チェッカーは、ファイルがもう存在しない、正確なパスの項目も報告します。

```
exclusion table: team/templates/handoff-prompt.md no longer exists. Remove this line.
```

これがないと、表には、ずっと前に削除されたファイルの項目が尾のように残り、どの除外がまだ必要なのか、誰にもわからなくなります。私たちのチェッカーがこれを行うのは正確なパスだけで、何にも一致しないパターンは報告されません。パターンを少なく保つべき理由が、もう 1 つあるわけです。

## コストと、やらないほうがよいとき

- **除外されたファイルは、OKF のコンシューマーには見えない。** コンセプトではないので、インデックスにも、バンドルを読むツールにも現れません。生成されるレポートとベンチマークの入力では、それが望みでした。
- **パターンは広く当たりすぎる。** `reports/*/generated/*.md` のようなパターンは、誰かがそのフォルダーに置いた、手で書いたページも免除します。パターンは、ツールだけが書くフォルダーに結びつけてください。
- **レビューするファイルが 1 つ増える。** 新しい項目には、レビュアーが異議を唱えられる理由が要ります。

バンドルにこうした種類のファイルがなければ、表は要りません。バリデーターの警告とともに暮らしてよいなら省けますが、そうすると、ページが忘れられたことを知らせる警告を失います。ツールが固有の形式で読み、バンドルの中に置く必要がまったくないファイルは、外に置くほうがよいです。[ほかのツールが固有の形式で読むファイルは、バンドルの外に置く](decide-what-stays-outside.md)を参照してください。

## 根拠

`experienced` です。4 種類はすべて、複数のバンドルにまたがる約 3,000 の Markdown ファイルのリポジトリを移行する中で出てきました。バリデーターの警告約 340 件という数は、公式のバリデーターの 1 回の実行から来ています。古い項目の報告が何回発火したかは、数えていません。
