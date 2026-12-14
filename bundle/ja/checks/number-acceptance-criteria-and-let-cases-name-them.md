---
type: Practice
title: 受け入れ基準に番号を付け、各テストケースに、チェックする基準を挙げさせる
description: "「基準 5 つとテスト設計 3 つ」のような数では、どの基準を誰もチェックしていないかは分かりません。基準に番号を付け、ケースがその番号を引くようにすれば、チェッカーは、チェックされていない基準、存在しない番号、3 つより多くを挙げるケースを見つけます。テスト用のバンドルを 10 通りに壊すと、9 通りでは見込んだとおりの指摘だけが出ました。残りの 1 通りでは、私たち自身の誤りによる指摘が 1 つ加わりました。"
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "受け入れ基準の番号付け"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/number-acceptance-criteria-and-let-cases-name-them.md
x-okfbp-source-sha256: "650524aba74813689c191ef1c2ff121bf1983ec3ec07ff608f1659049367fc9b"
---

# 受け入れ基準に番号を付け、各テストケースに、チェックする基準を挙げさせる

「基準が 5 つ、テスト設計が 3 つの要件」と聞くと網羅されていそうですが、どの基準をどのテストもチェックしていないのかは何も分かりません。基準ごとに番号を付け、各テストケースに、チェックする番号を書かせてください。そうすれば、数行のコードで、誰もチェックしていない基準を一覧にできます。

私たちはこれをトレーサビリティツールに組み込み、上限は自分たちで決めました。このページは、わざと壊したテスト用のバンドルで `measured` です。私たち自身のバンドルはまだ基準に番号を付けていないので、実際の抜けをどれだけ見つけるかは言えません。

## 対応

要件では、受け入れ基準のそれぞれを番号で始めます。

```markdown
## Acceptance criteria

- AC1: A test name that contains an ID in the form `UT-0042` is linked to that ID.
- AC2: A name with a partial ID, such as `UT-04`, links to nothing and is reported.
- AC3: The same ID in two files is reported once per file.
```

テスト設計では、期待する結果の下の箇条書き 1 つを 1 つのケースとし、チェックする基準を `<requirement>#<number>` の形で挙げます。

```markdown
## Expected results

- REQ-0006#AC1: Given a test named "UT-0042 links a result", the ID `UT-0042` is returned.
- REQ-0006#AC2: Given a test named "UT-04 is too short", the list of IDs is empty and a warning is printed.
```

ケースが挙げられるのは、そのテスト設計が検証すると宣言している要件の基準だけです。この 2 つの形から、ツールは次の指摘を報告します。

| 指摘 | 意味 |
|---|---|
| criterion uncovered | 番号の付いた基準が、どのテスト設計のどのケースからも挙げられていません。ケースを足すか、基準を外します。 |
| criterion unknown | ケースが、要件にない番号か、設計が検証していない要件を挙げています。 |
| case overloaded | 1 つのケースが 4 つ以上の基準を挙げています。失敗したときにどれが壊れたのか言えないので、分けます。3 という上限は私たちの既定値です。 |
| criterion duplicate | 1 つの要件の中で、2 つの基準が同じ番号を持っています。 |
| criterion unnumbered (info) | 要件の中に、番号のある基準とない基準が混ざっています。 |

番号付けは任意で、要件ごとに決めます。基準に番号のない要件からは指摘が出ないので、既存のバンドルは緑のままです。1 つでも基準に番号を付けると、チェッカーは残りにも番号を求めます。

チェック自体は短いものです。

```text
for design in test_designs:
    for case in design.cases:
        if len(case.criteria) > 3:
            warn("case names more than 3 criteria")
        for req, n in case.criteria:
            if req not in design.verifies or n not in req.criteria:
                warn(f"unknown criterion {req.id}#{n}")
for req in requirements_with_numbered_criteria:
    named = {n for d in designs_verifying(req) for case in d.cases
             for r, n in case.criteria if r == req}
    for n in req.criteria - named:
        warn(f"{req.id}#{n} is checked by no case")
```

## コストと、向かない場合

- **チェックするのは名前で、振る舞いではない**。`AC1` を引くケースは、その手順が実際にチェックしているかどうかに関係なく、`AC1` をチェックしていると数えられます。ケースを読むのは、やはり人かレビューのステップです。
- **それだけでケースの大きさがそろうわけではない**。チェックは詰め込みすぎたケースと抜けた基準を見つけますが、ケースを分けたりまとめたりはしません。私たちが試した範囲では、番号を求めるだけで足りました。各ケースをチェックする基準で始めるよう頼まれた LLM エージェントは、10 回中 10 回、12 の基準に 12 のケースを書きました。2 つより多くの基準を挙げたケースはありませんでした。その指示なしで書かれた設計は試していません。
- **番号は変えない**。基準の番号を振り直すと、チェックされていない基準と存在しない基準が 1 つずつあるように見えます。新しい基準は末尾に足し、番号は使い回さないでください。
- **3 という上限は、私たちが選んだ既定値**。それぞれのケースに合う大きさかどうかは分かりません。

## 測ったこと

番号の付いた基準が 12 ある要件 1 つと、12 のケースがそれぞれ基準を 1 つ挙げるテスト設計からなる、小さなバンドルを作りました。ツールは基準についての指摘を何も報告しませんでした。そのあと、1 度に 1 通りずつ壊し、期待する指摘を書き留めてから、ツールを実行しました。

| 壊したもの | 指摘 |
|---|---|
| なし | なし |
| 1 つのケースから番号を外した | criterion uncovered |
| 1 つのケースが存在しない番号を挙げる | criterion unknown と、元の番号の criterion uncovered |
| 1 つのケースが 4 つの基準を挙げる | case overloaded |
| 1 つのケースが 3 つの基準を挙げる | なし |
| 2 つの基準が同じ番号を持つ | criterion duplicate |
| 1 つの基準から番号が消えた | criterion unnumbered |
| 基準 12 の番号を 13 に振り直した | criterion uncovered と criterion unknown |
| 新しい基準を足し、そのケースはない | criterion uncovered |
| どの基準にも番号がない | なし |
| ケースの文章を無関係な文章に置き換え、番号は残した | なし |

11 のケースのうち 10 で、指摘は期待どおりでした。重複のケースでは、ツールは存在しない番号も報告しました。これはツールではなく私たちの誤りです。重複を作ったことで基準 4 が消え、それをまだ 1 つのケースが挙げていました。壊していないバンドルと、1 つのケースから番号を外したバンドルは、同じ数になります。基準 12、テスト設計 1、ケース 12 です。違いを示すのは番号だけです。最後の行は、チェックが振る舞いではなく名前を読むことを確かめるものです。

また、番号の付いた基準が 4 つと 12 の要件について、LLM エージェントに期待する結果を書かせました。それぞれ 10 回です。20 の設計のすべてで、ツールは抜けも、存在しない番号も、詰め込みすぎたケースも見つけませんでした。引かれた番号を別に数えた結果は、20 回中 20 回ツールと一致しました。そのため、エージェントが書く設計でチェックがどれだけの抜けを見つけるかは、これでは示せませんでした。見つけるべき抜けがなかったからです。

## 根拠

上の、私たちが作ったバンドルでのテストで `measured` です。その裏にある議論は、基準の数とテスト設計の数からは、どの基準がチェックされていないかは分からない、というものです。私たち自身のバンドルにも、ツール自身の要件にも番号の付いた基準はありません。実際の作業で指摘が出た記録もないので、そこでどれだけの抜けを見つけるのか、人がどう反応するのかは言えません。
