---
type: Pitfall
title: "frontmatter だけのコミットは、陳腐化したページを隠す"
description: "ページの日付を最後のコミットで決める陳腐化の検出器は、frontmatter を足しただけのコミットも編集とみなすので、本文が陳腐化したページが候補から外れます。ページの日付は、本文を変えた最後のコミットで決めてください。"
tags: [frontmatter, staleness, migration]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/frontmatter-only-commits-hide-stale-pages.md
x-okfbp-source-sha256: "d36646638774895be03ff9a2e9fc549c6710eb7fedacae8e309dc5d0b67c1b5d"
---

# frontmatter だけのコミットは、陳腐化したページを隠す

ページを OKF に移すには、すべてのページに frontmatter を足すコミットが要ります。git の履歴から陳腐化したページを検出していると、このコミットが新しい編集に見えて、いちばん見つけたいページが隠れます。移行の前にこれを予想し、先に検出器を変えました。

## 起きていたはずのこと

このバンドルでは、git の履歴を読む陳腐化の検出器を使っています。検出器はページが言及しているファイルを調べ、ページを最後に編集したあとにそのどれかが変わっていれば、そのページをレビューの候補にします。「最後に編集した」とは、そのページを変更した最新のコミットのことでした。

移行のコミットはすべてのページを変更しますが、変えるのは frontmatter だけです。検出器から見ると、移行したページはどれも、説明対象のコードより新しくなります。何か月も陳腐化したままだった本文のページが移行した日に候補のリストから消え、しかも、いちばん多くのファイルを変えている時期に、リストがいちばん速く縮んでいたはずです。

![本文を最後に変えた日をページの日付にすると、移行のあとも陳腐化したページは候補に残る。](frontmatter-only-commits-hide-stale-pages.svg)

## 対応

ページを移行する前に、何を編集とみなすかを変えました。今の検出器は、本文を変えた最後のコミットでページの日付を決めます。本文とは、frontmatter のブロックとその直後の空行を除いた残りすべてです。frontmatter だけを変えるコミットは無視します。

```python
def body(text):
    # drop the frontmatter block and the blank lines right after it
    if text.startswith("---\n"):
        end = text.index("\n---\n", 4) + len("\n---\n")
        text = text[end:].lstrip("\n")
    return text

def baseline(path):
    for commit in history(path):                 # newest first
        before = body(read(path, commit.parent))
        after = body(read(path, commit))
        if before != after:
            return commit                        # last commit that changed the body
    return first_commit(path)
```

同じ規則を、確認したうえで変更しなかったページの記録にも適用しました。この記録の項目は、本文が確認したときと同じである限り有効なので、確認済みのページに frontmatter を足しても、確認がやり直しになりません。[確認済みで変更なしのページを記録する](../staleness/record-checked-and-unchanged.md)を参照してください。

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)も、自身のタイムスタンプについて同じ線を引いています。`generated.at` は内容に対する最後の実質的な変更を示し、空白・書式の変更やリンクの修正では更新しません（OKF v0.3 §5.2）。メタデータだけのコミットは、ページの内容に対する実質的な変更ではありません。

## コストと、当てはまらないとき

変更したのは関数 1 つとそのテストだけです。副作用もありますが、意図したものです。`description` や `status` を書き換えるコミットは、ページをレビューしたことになりません。読み手が頼りにする本文は変わっていないからです。

これは、バージョン管理の履歴からページの日付を決めている場合にだけ当てはまります。陳腐化を明示的な日付（`stale_after`、OKF v0.3 §5.5）や、説明対象のファイルのフィンガープリントで判定しているなら、frontmatter だけのコミットは何も変えません。この方式の全体像は[陳腐化は履歴から検出できる](../staleness/staleness-from-history.md)にあります。

同じ落とし穴は、メタデータを一括で変えるたびに出てきます。タグの追加、拡張キーの名前の変更、引用符の統一などです。日付の決め方を一度直せば、それ以降のメタデータの一括変更はどれも安全になります。

## 根拠

`anticipated` です。移行を始める前にこの変更をしたので、移行全体で何ページが隠れたはずかは見ておらず、放置した場合の損失は示せません。

1 つだけ測ったことがあります。その時点の main ブランチで古い日付の決め方と新しい決め方を比べたところ、検出器が追跡していた約 150 ページのうち 4 ページで、基準のコミットがより古いものに変わりました。4 ページとも、新しいほうのコミットはルールファイル群にメタデータのキーを 1 つ足しただけで、ほかには何も変えていませんでした。つまり、OKF への移行を始める前から、メタデータだけのコミットが小さな規模で日付をずらしていたことになります。その 4 ページで候補のリストが変わったかどうかは調べていません。自分の環境での数字は、メタデータをどのくらいの頻度で変えるか、一度に何ページ移すかで変わります。
