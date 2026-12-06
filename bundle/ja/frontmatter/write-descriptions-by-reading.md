---
type: Practice
title: "description は、ページを読んでから書く"
description: "誰も読んでいないテキストから、description を一括で埋めないでください。description は、インデックスの読み手がページを開くかどうかを決める材料なので、間違っていると、読み手を違う場所へ送ります。約 360 の description を、1 ページずつ書きました。"
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/write-descriptions-by-reading.md
x-okfbp-source-sha256: "580f0b8629899b403d6e498695c9651a53a7e980a13e838adc67e4ec889d1060"
---

# description は、ページを読んでから書く

`description` は、ページに何が入っているかについての約束です。description を一括で生成しないと決め、それぞれを、説明するページを読んでから書きました。これは、移行の前に決めたルールで、測った結果ではありません。

## description を書く前に読まなければならない理由

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は、`description` に 2 つの役割を与えています。コンセプトの中では、1 文の要約です（OKF v0.3 §4.1）。インデックスの中では、各行に含めるべき（SHOULD）もので（OKF v0.3 §8）、バンドルのルートでは、"an agent that has access to many bundles can read … to select a bundle"（多くのバンドルにアクセスできるエージェントが、…を読んでバンドルを選べる）という文になります（OKF v0.3 §8.1）。

どちらの役割でも、読み手は、ページを開く代わりに description を使います。文が間違っていると、読み手は間違ったページを開くまで気づかないか、正しいページを開かずに終わります。ファイル名や最初の段落から、誰もページと照らして確かめずに作った文は、インデックスが信頼できなくなるほど頻繁に間違います。

## 私たちがしたこと

OKF に移す既存のページが約 360 ありました。一括変換なら、1 回の処理ですべてを書き換え、各 `description` を機械的に埋められたでしょう。そうはしませんでした。ディレクトリを 1 つずつ移し、ページを読みながら各 description を書きました。[ディレクトリを 1 つずつ、各ページを読みながら移行する](../adopt/migrate-one-directory-at-a-time.md)を参照してください。バンドルの書き方のルールには、今でははっきり「description を一括で生成しない」と書いてあります。

このルールが問うのは読んだかどうかで、誰が打ち込むかではありません。ページを開き、その内容から文を書く書き手は、人でもエージェントでも、ルールに従っています。何百もの description をファイル名から埋めるスクリプトは、従っていません。

違いは、インデックスに現れます。

```yaml
# written from the file name
description: Notes about the restore script.

# written after reading the page
description: Restores one database from last night's snapshot; refuses to run while the service is still accepting writes.
```

1 つ目の文は、ディレクトリのほとんどどのページにも当てはまります。2 つ目は、このページが読み手の問いに答えるかどうかを教えます。

リファレンスカードのライブラリでは、もう一歩進めて、読み手が探す語を各 description に入れ、インデックスをルックアップテーブルのようにざっと見られるようにしました。[description でインデックスをルックアップテーブルにする](../index-and-log/descriptions-make-the-index-a-lookup.md)を参照してください。

## コストと、やらないほうがよい場合

時間がかかります。すべてのページを、バンドルに加わる前に開いて理解する必要があり、大きな移行には、全ページを読むのと同じだけの時間がかかります。時間は測っていません。

私たちにはこの場面はありませんでしたが、同じ理屈から、元がすでに、誰かが書いてレビューした要約を持っているなら、ルールを緩められます。たとえば、列に、手で整えたコメントのあるスキーマです。そのテキストをコピーするのは、ここで大事な意味では「読んだ」ことになります。どの文も、背後に人がいたからです。ルールが除くのは、誰も確かめていない文です。

## どう確かめたか

`reasoned` です。移行の前に、仕様が `description` を何に使うか（OKF v0.3 §4.1, §8, §8.1）にもとづいて、ルールを決めました。一括生成した description と手で書いたものを比べてはおらず、どちらかに誤解させられた読み手の数も数えていません。自分のページで両方を試すなら、文が流暢に見えるかではなく、インデックスが読み手を間違ったページへ送る頻度で判断してください。
