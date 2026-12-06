---
type: Pitfall
title: "frontmatter は、ページをプレーンテキストとして読むツールを壊す"
description: "OKF の frontmatter を足すと、Wiki へのエクスポートで frontmatter が見えるテキストとして現れ、読み戻しのチェックは違う内容を比べ、行数の上限は失敗しました。移行の前に、Markdown を送る、数える、ハッシュするツールをすべて挙げ、そこで frontmatter を取り除くか、読み飛ばしてください。"
tags: [adoption, frontmatter, exports]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/frontmatter-breaks-exports.md
x-okfbp-source-sha256: "70bac6ebd4baebafc6ce9414303978c8b6edaa12b6d19b42c03742968c4ed8f2"
---

# frontmatter は、ページをプレーンテキストとして読むツールを壊す

OKF の frontmatter を足すと、すべてのファイルの最初の数行が変わります。ファイルをプレーンテキストとして送る、数える、ハッシュするツールは、その行も見ることになります。移行の前にそのようなツールを見つけ、それぞれが frontmatter を取り除くか読み飛ばすようにしてください。

## 起きたこと

移行した週に 3 つの問題が起きました。どれも、OKF とは関係のないツールで起きました。

**Wiki へのエクスポートに frontmatter が現れた。** 一部のページは、Markdown ファイルをそのまま送るスクリプトで、Wiki にも公開されていました。`type`、`title`、`description` を足すと、Wiki のページは水平線で始まり、その後に frontmatter の行が見えるテキストとして続きました。先頭の `---` が罫線として描画されたのです。スクリプトは、送信後にページを読み戻してアップロードを確認していました。そのチェックは、Wiki を frontmatter つきのファイルと比べるようになり、間違ったものを確かめていました。

**サイズの上限が frontmatter を数えた。** あるチェックは、1 つの入口ページを最大行数以下に保っていました。新しい frontmatter のせいで、本文は変わっていないのに、ページが上限を超えました。

**ハッシュの対象が変わった。** ベンチマークのタスクテキスト一式は、ファイルのバイト列のハッシュで固定されていました。ベンチマークのある版が、いつもまったく同じ入力を使うようにするためです。frontmatter を足していたら、誰もベンチマークを変えると決めていないのに、ハッシュも入力も変わっていたはずです。これは移行中に見つかり、それらのファイルには frontmatter を付けませんでした。[frontmatter を付けられない Markdown は、理由つきの除外表に置く](exclusions-need-reasons.md)を参照してください。

## 私たちがしたこと

**送る前に取り除く。** Markdown をほかの場所に送るスクリプトは、すべて、先に frontmatter を取り除きます。仕様は、その位置を正確に定めています。ファイルの 1 行目が `---` ちょうどで、frontmatter は、次の `---` ちょうどの行で終わります（[OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）。そのため、取り除く処理は推測ではなく、小さくて正確な関数になります。

```
def without_frontmatter(text):
    lines = text.split("\n")
    if not lines or lines[0] != "---":
        return text                     # no frontmatter
    for i in range(1, len(lines)):
        if lines[i] == "---":
            body = lines[i + 1:]
            while body and body[0] == "":
                body = body[1:]         # drop blank lines after the block
            return "\n".join(body)
    return text                         # unclosed block: leave the file alone
```

読み戻しのチェックは、Wiki を、取り除いたテキスト、つまり送ったのと同じテキストと比べます。

**本文を数える。** ページのサイズの上限は、frontmatter の後の行を数えます。上限は読める部分を短く保つためにあり、frontmatter は読み手が読むものに含まれません。

**ハッシュの対象になるファイルは外に置く。** バイトを固定しているファイルは、frontmatter なしのままにし、理由を添えて除外表に載せます。

## コストと、避け方

既存のページに frontmatter を足す前に、それらをテキストとして読むツールをすべて探してください。私たちの場合は、3 つのグループに分かれました。

| ツールの働き | リスク | 対処 |
|---|---|---|
| ファイルをどこかに送る（Wiki、チャット、frontmatter に対応しないサイトジェネレーター） | frontmatter がテキストとして見える | 送る前に取り除く |
| 行数、バイト数、語数を数える | 本文が変わらないのに上限を超える | 本文を数える |
| バイトをハッシュして版を固定する | 誰も意図していない新しい版ができる | そのファイルを除外するか、本文をハッシュする |

送信するスクリプトにはそれぞれ手順が 1 つ増え、あとから誰かが書く新しいスクリプトにも同じ手順が要ります。取り除く関数を共有の 1 か所に置き、すべての送信スクリプトから呼ぶようにすれば、この対処を忘れずに済みます。

ページがリポジトリの外に出ず、何もそれを数えたりハッシュしたりしないなら、この問題には出会いません。Wiki への公開には、Wiki の中でしか解決されないリンクのように、ほかの落とし穴があります。[OKF と Wiki](../compare/okf-and-a-wiki.md)を参照してください。

## どう確かめたか

`experienced` です。これらはどれも、数百ページの 1 回の移行の中で起きたか、害が出る前に見つかりました。影響を受けるツールを事前に探したわけではありません。壊れたときか、誰かがリスクに気づいたときに見つけました。
