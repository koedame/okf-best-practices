---
type: Practice
title: "给验收标准编号，让每个测试用例写明它检查哪几条"
description: "“5 条验收标准、3 个测试设计”这样的计数，说不出哪条标准没人检查。验收标准有了编号、用例引用这些编号之后，检查工具就能找出没人检查的标准、不存在的编号，以及点名超过 3 条标准的用例。我们用 10 种方式弄坏了一个测试 bundle，其中 9 种只出现了我们预期的发现。第 10 种多出了一条发现，那是我们自己的疏忽造成的。"
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "给验收标准编号"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/number-acceptance-criteria-and-let-cases-name-them.md
x-okfbp-source-sha256: "650524aba74813689c191ef1c2ff121bf1983ec3ec07ff608f1659049367fc9b"
---

# 给验收标准编号，让每个测试用例写明它检查哪几条

“一条需求有 5 条验收标准、3 个测试设计”，听起来已经覆盖了，却说不出哪条标准没有任何测试检查。给每条标准一个编号，让每个测试用例写明它检查哪几个编号。这样几行代码就能列出没人检查的标准。

我们把这一点做进了可追溯性工具，上限也是我们自己定的。本页的证据等级是实测 (`measured`)，测量对象是一个我们故意弄坏的测试 bundle。我们自己的 bundle 还没有给验收标准编号，所以说不出它能找出多少真实的缺口。

## 我们的做法

在需求中，每条验收标准以编号开头：

```markdown
## Acceptance criteria

- AC1: A test name that contains an ID in the form `UT-0042` is linked to that ID.
- AC2: A name with a partial ID, such as `UT-04`, links to nothing and is reported.
- AC3: The same ID in two files is reported once per file.
```

在测试设计中，预期结果下的每个条目就是一个用例，它用 `<requirement>#<number>` 的形式写出自己检查的标准：

```markdown
## Expected results

- REQ-0006#AC1: Given a test named "UT-0042 links a result", the ID `UT-0042` is returned.
- REQ-0006#AC2: Given a test named "UT-04 is too short", the list of IDs is empty and a warning is printed.
```

用例只能点名这样的需求下的标准：它所在的测试设计声明验证了这条需求。有了这两种写法，工具会报告：

| 发现 | 含义 |
|---|---|
| 标准未覆盖 | 某条有编号的标准，在任何测试设计中都没有用例点名。请补一个用例，或者删掉这条标准。 |
| 标准不存在 | 用例点名了需求中没有的编号，或者点名了设计并未验证的需求。 |
| 用例过载 | 一个用例点名了 4 条或更多标准。它失败时，你说不出是哪一条出了问题；请拆分。上限 3 是我们的默认值。 |
| 标准重复 | 同一条需求中有两条标准用了同一个编号。 |
| 标准未编号 (信息) | 需求中有的标准有编号，有的没有。 |

编号是可选的，按需求逐条决定。标准都没有编号的需求不会产生任何发现，所以现有的 bundle 保持绿色。一旦你给某一条标准编了号，检查工具就会要求其余的也编号。

检查本身很短：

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

## 代价与不适用的场景

- **它检查的是名称，不是行为**。引用了 `AC1` 的用例就算作检查了 `AC1`，不管它的步骤是否真的检查了。仍然需要有人或评审环节去读用例。
- **它本身不会让用例的大小变得一致**。检查能找出过于拥挤的用例和缺失的标准，但不会拆分或合并用例。在我们的运行中，要求写出编号就已足够：被要求在每个用例开头写明所检查标准的 LLM 智能体，在 10 次运行中有 10 次为 12 条标准写了 12 个用例，没有一个用例点名超过 2 条标准。没有这条指示时写出的设计，我们没有试过。
- **编号必须保持稳定**。如果给一条标准重新编号，看起来就会是一条没人检查的标准加上一条不存在的标准。新标准加在末尾，不要复用编号。
- **上限 3 是我们挑的默认值**。我们不知道它是否适合你的用例。

## 测量内容

我们做了一个小 bundle：一条需求有 12 条带编号的标准，一个测试设计有 12 个用例，每个用例点名一条标准。工具没有报告任何关于标准的发现。然后我们每次只用一种方式弄坏它，先写下预期的发现，再运行工具。

| 弄坏了什么 | 发现 |
|---|---|
| 什么也没弄坏 | 无 |
| 去掉一个用例的编号 | 标准未覆盖 |
| 一个用例点名了不存在的编号 | 标准不存在，原来的编号变成未覆盖 |
| 一个用例点名了 4 条标准 | 用例过载 |
| 一个用例点名了 3 条标准 | 无 |
| 两条标准用了同一个编号 | 标准重复 |
| 一条标准丢了编号 | 标准未编号 |
| 标准 12 改编号为 13 | 标准未覆盖，以及标准不存在 |
| 加了一条新标准，没有对应的用例 | 标准未覆盖 |
| 所有标准都没有编号 | 无 |
| 用例文字换成不相关的文字，编号保留 | 无 |

11 种情况中有 10 种，发现与我们的预期一致。在标准重复的那种情况里，工具还报告了一个不存在的编号。那是我们的错，不是工具的错：制造重复时去掉了标准 4，而还有一个用例点名它。没弄坏的 bundle 与去掉一个用例编号的 bundle，计数完全相同：12 条标准、1 个测试设计、12 个用例。只有编号能显出差别。最后一行证实了这项检查读的是名称，而不是行为。

我们还让一个 LLM 智能体为分别有 4 条和 12 条带编号标准的需求编写预期结果，各运行 10 次。在全部 20 个设计中，工具都没有发现缺口、不存在的编号或过于拥挤的用例。对所引编号的另一次独立计数，20 次中有 20 次与工具一致。所以这并没有说明，这项检查在智能体写的设计里能找出多少缺口：那里本来就没有缺口可找。

## 证据

证据等级：实测 (`measured`)，依据是上面在我们自建的 bundle 上做的测试。它背后的论证是：标准的计数和测试设计的计数，说不出哪条标准没人检查。我们自己的 bundle 和工具自己的需求里都没有编号的标准。我们没有在实际工作中报出过发现的记录，所以说不出它在那里能找出多少缺口，也说不出人们对它会有什么反应。
