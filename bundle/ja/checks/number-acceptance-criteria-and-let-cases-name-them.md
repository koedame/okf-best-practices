---
type: Practice
title: 受け入れ基準に番号を付け、各テストケースに、チェックする基準を挙げさせる
description: "「基準 5 つとテスト設計 3 つ」のような数では、どの基準を誰もチェックしていないかは分かりません。基準に番号を付け、ケースがその番号を引くようにすれば、チェッカーは、チェックされていない基準、存在しない番号、3 つより多くを挙げるケースを見つけます。"
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "受け入れ基準の番号付け"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/number-acceptance-criteria-and-let-cases-name-them.md
x-okfbp-source-sha256: "ea999e5609fbb95fc1a2c7324372d47e3038a68ce8428460498a7f2f3ae846f6"
---

# 受け入れ基準に番号を付け、各テストケースに、チェックする基準を挙げさせる

「基準が 5 つ、テスト設計が 3 つの要件」と聞くと網羅されていそうですが、どの基準をどのテストもチェックしていないのかは何も分かりません。基準ごとに番号を付け、各テストケースに、チェックする番号を書かせてください。そうすれば、数行のコードで、誰もチェックしていない基準を一覧にできます。

私たちはこれをトレーサビリティツールに組み込み、上限は自分たちで決めました。私たち自身のバンドルはまだ基準に番号を付けていないので、このページに書くのは決定であって、結果ではありません。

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
- **ケースの大きさはそろいません**。エージェントがテスト設計を書くと、ある設計はすべての基準にケースを 1 つずつ割り当て、別の設計はすべてを 1 つのケースに入れるかもしれません。チェックは詰め込みすぎたケースと抜けた基準を見つけますが、ケースの大きさをそろえることはできません。
- **番号は変えない**。基準の番号を振り直すと、チェックされていない基準と存在しない基準が 1 つずつあるように見えます。新しい基準は末尾に足し、番号は使い回さないでください。
- **3 という上限は、私たちが選んだ既定値**。それぞれのケースに合う大きさかどうかは分かりません。

## 根拠

`reasoned` です。基準の数とテスト設計の数からは、どの基準がチェックされていないかは分からない、という議論です。番号付けと指摘はそこから書きました。私たち自身のバンドルにも、ツール自身の要件にも番号の付いた基準はなく、指摘が出た記録もありません。そのため、これがどれだけの抜けを見つけるのか、人がどう反応するのかは言えません。
