---
type: Pitfall
title: "frontmatter だけのコミットは、陳腐化したページを隠す"
description: "ページの日付を最後のコミットで決める陳腐化の検出器は、frontmatter を足したコミットを編集として扱うので、本文が古くなったページが候補から外れます。ページの日付は、本文を変えた最後のコミットで決めてください。"
tags: [frontmatter, staleness, migration]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/frontmatter-only-commits-hide-stale-pages.md
x-okfbp-source-sha256: "d36646638774895be03ff9a2e9fc549c6710eb7fedacae8e309dc5d0b67c1b5d"
---

# frontmatter だけのコミットは、陳腐化したページを隠す

ページを OKF に移すには、すべてのページに frontmatter を足すコミットが要ります。git の履歴から陳腐化したページを検出しているなら、そのコミットは新しい編集に見え、最も見たいページを隠します。移行の前にこれを予想し、先に検出器を変えました。

## 起きていたはずのこと

git の履歴を読む陳腐化の検出器を使っています。ページが言及しているファイルを見て、ページが最後に編集されたあとにそのうちの 1 つが変わっていれば、そのページはレビューの候補になります。「最後に編集された」とは、ページに触れた最新のコミットのことでした。

移行のコミットはすべてのページを変更しますが、変えるのは frontmatter だけです。検出器から見ると、移行したページはどれも、それが説明するコードより新しくなります。本文が何か月も古くなっていたページが、移行した日に候補のリストから消え、しかも、最も多くのファイルを変えているまさにその時期に、リストが最も速く縮んでいたはずです。

![本文を最後に変えた日で日付を決めると、移行のあとも、古いページは候補に残る。](frontmatter-only-commits-hide-stale-pages.svg)

## 私たちがしたこと

ページを移行する前に、何を編集とみなすかを変えました。現在の検出器は、ページの日付を、本文を変えた最後のコミットで決めます。本文とは、frontmatter のブロックと、その後の空行より後のすべてです。frontmatter だけを変えるコミットは、無視します。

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

同じ規則を、誰かが確認して変更しなかったページの記録にも適用しました。その記録の項目は、本文が確認したときと同じである限り有効なので、確認済みのページに frontmatter を足しても、確認が無駄になりません。[確認済みで変更なしのページを記録する](../staleness/record-checked-and-unchanged.md)を参照してください。

[仕様](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)は、自身のタイムスタンプについて同じ線を引いています。`generated.at` は、内容の最後の意味のある変更を示し、空白、書式、リンクの修復では更新されません（OKF v0.3 §5.2）。メタデータだけのコミットは、ページが述べていることの意味のある変更ではありません。

## コストと、当てはまらないとき

変更は、1 つの関数とそのテストでした。副作用は意図したものです。`description` や `status` を書き換えるコミットは、ページのレビューとは数えません。読み手が頼りにする本文が変わっていないからです。

これは、バージョン管理の履歴からページの日付を決めている場合にだけ当てはまります。陳腐化を明示的な日付（`stale_after`、OKF v0.3 §5.5）か、ページが説明するファイルのフィンガープリントで示しているなら、frontmatter のコミットは何も動かしません。より広いアプローチは、[陳腐化は履歴から検出できる](../staleness/staleness-from-history.md)にあります。

同じ落とし穴は、メタデータの一括変更をするたびに戻ってきます。タグの追加、拡張キーの名前の変更、引用符の正規化などです。日付の決め方を 1 度直せば、その後のメタデータの一括変更は、どれも安全になります。

## どう確かめたか

`anticipated` です。移行を始める前にこの変更をしたので、移行の全体で何ページが隠れたかは見ておらず、そのコストは示せません。

1 つだけ測ったことがあります。そのときの main ブランチで、古い日付の決め方と新しい決め方を比べたところ、検出器が追跡していた約 150 ページのうち 4 ページで、基準が古いコミットまでさかのぼりました。どの場合も、新しいほうのコミットは、ルールファイルの集まりにメタデータのキーを 1 つ足しただけで、ほかには何もしていませんでした。つまり、メタデータだけのコミットは、OKF への移行が始まる前から、小さな規模で日付をずらしていました。その 4 ページが候補のリストを変えたかどうかは、調べていません。あなたの環境での数字は、メタデータにどのくらいの頻度で触れるか、一度に何ページ移すかによります。
