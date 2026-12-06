---
type: Pitfall
title: "frontmatter は、ページをプレーンテキストとして読むツールを壊す"
description: "OKF の frontmatter を足したところ、Wiki へのエクスポートでは frontmatter が本文のテキストとして表示され、読み戻しのチェックは別の内容どうしを比べるようになり、行数の上限のチェックは失敗しました。移行の前に、Markdown を送信・集計・ハッシュするツールをすべて洗い出し、そこで frontmatter を取り除くか読み飛ばすようにしてください。"
tags: [adoption, frontmatter, exports]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/frontmatter-breaks-exports.md
x-okfbp-source-sha256: "70bac6ebd4baebafc6ce9414303978c8b6edaa12b6d19b42c03742968c4ed8f2"
---

# frontmatter は、ページをプレーンテキストとして読むツールを壊す

OKF の frontmatter を足すと、すべてのファイルの先頭の数行が変わります。ファイルをプレーンテキストとして送信・集計・ハッシュするツールには、その行も入力として渡ります。移行の前にそうしたツールを見つけ、それぞれで frontmatter を取り除くか読み飛ばすようにしてください。

## 起きたこと

移行した週に 3 つの問題が起きました。どれも OKF とは関係のないツールで起きたものです。

**Wiki へのエクスポートに frontmatter が表示された**。一部のページは、Markdown ファイルをそのまま送るスクリプトで Wiki にも公開していました。`type`、`title`、`description` を足すと、Wiki のページは水平線で始まり、その下に frontmatter の行がそのままテキストとして表示されました。先頭の `---` が罫線として描画されたためです。スクリプトは、送信後にページを読み戻してアップロードを確認していました。このチェックは Wiki のページを frontmatter つきのファイルと比べるようになり、確かめるべきものを確かめなくなっていました。

**サイズの上限のチェックが frontmatter の行まで数えた**。あるチェックは、入口のページ 1 つが最大行数を超えないようにしていました。本文は変わっていないのに、新しい frontmatter のせいでページが上限を超えました。

**ハッシュの対象が変わりそうになった**。ベンチマークのタスクのテキスト一式は、ファイルのバイト列のハッシュで固定していました。ベンチマークの同じ版が、常にまったく同じ入力を使うようにするためです。frontmatter を足していたら、誰もベンチマークを変えると決めていないのに、ハッシュも入力も変わっていたはずです。これは移行中に気づいたので、これらのファイルには frontmatter を付けませんでした。[frontmatter を付けられない Markdown は、理由つきの除外表に置く](exclusions-need-reasons.md)を参照してください。

## 対応

**送る前に取り除く**。Markdown をほかの場所に送るスクリプトは、すべて先に frontmatter を取り除きます。frontmatter の位置は仕様で厳密に決まっています。ファイルの 1 行目が `---` だけの行で、次に `---` だけの行が現れたところで終わります（[OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）。そのため、取り除く処理は推測に頼らない、小さく正確な関数で書けます。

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

読み戻しのチェックは、Wiki のページを、frontmatter を取り除いたテキスト、つまり実際に送ったテキストと比べます。

**本文だけを数える**。ページのサイズの上限は、frontmatter より後の行で数えます。上限の目的は読む部分を短く保つことで、frontmatter は読み手が読む部分に含まれないからです。

**ハッシュで固定するファイルは対象から外す**。バイト列を固定しているファイルは frontmatter を付けないままにし、理由を添えて除外表に載せます。

## コストと、避け方

既存のページに frontmatter を足す前に、ページをテキストとして読むツールをすべて探してください。このときは、3 つのグループに分かれました。

| ツールの働き | リスク | 対処 |
|---|---|---|
| ファイルをどこかに送る（Wiki、チャット、frontmatter に対応しないサイトジェネレーター） | frontmatter がテキストとして見える | 送る前に取り除く |
| 行数、バイト数、語数を数える | 本文が変わらないのに上限を超える | 本文を数える |
| バイトをハッシュして版を固定する | 誰も意図していない新しい版ができる | そのファイルを除外するか、本文をハッシュする |

送信するスクリプトにはそれぞれ処理が 1 つ増え、あとから誰かが書く新しいスクリプトにも同じ処理が要ります。取り除く関数を共通の 1 か所に置き、すべての送信スクリプトから呼ぶようにすれば、入れ忘れを防げます。

ページがリポジトリの外に出ず、ページを数えたりハッシュしたりするツールもないなら、この問題は起きません。Wiki への公開には、Wiki の中でしか解決されないリンクなど、別の落とし穴もあります。[OKF と Wiki](../compare/okf-and-a-wiki.md)を参照してください。

## 根拠

`experienced` です。どれも数百ページを 1 回移行する中で起きたか、実害が出る前に見つかったものです。影響を受けるツールを事前に洗い出したわけではなく、壊れたときか、誰かがリスクに気づいたときに見つけました。
