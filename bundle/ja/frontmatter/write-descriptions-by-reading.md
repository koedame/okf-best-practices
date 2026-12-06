---
type: Practice
title: "description は、ページを読んでから書く"
description: "誰も読んでいないテキストから description を一括で埋めないでください。インデックスの読み手は description を見てページを開くかどうかを決めるので、文が間違っていると読み手を違うページへ案内してしまいます。約 360 の description を 1 ページずつ書きました。"
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/write-descriptions-by-reading.md
x-okfbp-source-sha256: "580f0b8629899b403d6e498695c9651a53a7e980a13e838adc67e4ec889d1060"
---

# description は、ページを読んでから書く

`description` は、ページに何が書いてあるかを読み手に約束する文です。description は一括で生成しないと決め、1 つずつ、対象のページを読んでから書きました。これは移行の前に決めたルールで、測った結果ではありません。

## description を書く前にページを読む理由

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)では、`description` に 2 つの役割があります。コンセプトの中では 1 文の要約です（OKF v0.3 §4.1）。インデックスでは各行に含めるべき（SHOULD）もので（OKF v0.3 §8）、バンドルのルートでは、"an agent that has access to many bundles can read … to select a bundle"（多くのバンドルにアクセスできるエージェントが、…を読んでバンドルを選べる）という文になります（OKF v0.3 §8.1）。

どちらの役割でも、読み手はページを開く代わりに description を読みます。文が間違っていると、読み手は間違ったページを開くまで気づかないか、正しいページを開かずに終わります。ファイル名や最初の段落から作り、誰もページと突き合わせていない文は、インデックスを信頼できなくなるほど頻繁に間違えます。

## 対応

OKF に移す既存のページが約 360 ありました。一括変換なら、1 回の処理ですべてを書き換え、`description` も機械的に埋められたはずです。そうはせず、ディレクトリを 1 つずつ移し、ページを読みながら description を 1 つずつ書きました。[ディレクトリを 1 つずつ、各ページを読みながら移行する](../adopt/migrate-one-directory-at-a-time.md)を参照してください。今では、バンドルの書き方のルールに「description を一括で生成しない」と明記しています。

このルールが問うのは、読んだかどうかです。誰が打ち込むかは問いません。ページを開き、その内容から文を書くなら、書き手が人でもエージェントでもルールを守っています。何百もの description をファイル名から埋めるスクリプトは、ルールを守っていません。

違いはインデックスに表れます。

```yaml
# written from the file name
description: Notes about the restore script.

# written after reading the page
description: Restores one database from last night's snapshot; refuses to run while the service is still accepting writes.
```

1 つ目の文は、そのディレクトリのほぼどのページにも当てはまります。2 つ目の文を読めば、このページで自分の疑問が解決するかどうかがわかります。

リファレンスカードのライブラリでは一歩進めて、読み手が探す語を description に入れ、インデックスをルックアップテーブルのように流し読みできるようにしました。[description でインデックスをルックアップテーブルにする](../index-and-log/descriptions-make-the-index-a-lookup.md)を参照してください。

## コストと、向かない場合

時間がかかります。どのページも、バンドルに入れる前に開いて理解する必要があるので、大きな移行には全ページを読むのと同じだけの時間がかかります。かかった時間は測っていません。

このバンドルにはそういう場面はありませんでしたが、同じ理屈から、元のデータに誰かが書いてレビューした要約がすでにあるなら、ルールを緩めてかまいません。たとえば、各列に手で整えたコメントが付いたスキーマです。そのテキストをコピーするのは、このルールが求める意味では「読んだ」ことになります。どの文も、誰かが書いたものだからです。ルールが締め出すのは、誰も確かめていない文です。

## 根拠

`reasoned` です。移行の前に、仕様が `description` を何に使うか（OKF v0.3 §4.1, §8, §8.1）をもとにルールを決めました。一括生成した description と手で書いた description は比べておらず、どちらかに誤解させられた読み手の数も数えていません。自分のページで両方を試すなら、文が流暢に見えるかではなく、インデックスが読み手を間違ったページへ案内する頻度で判断してください。
