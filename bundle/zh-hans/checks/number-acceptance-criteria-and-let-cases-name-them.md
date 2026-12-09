---
type: Practice
title: "给验收标准编号，让每个测试用例写明它检查哪几条"
description: "“5 条验收标准、3 个测试设计”这样的计数，说不出哪条标准没人检查。验收标准有了编号、用例引用这些编号之后，检查工具就能找出没人检查的标准、不存在的编号，以及点名超过 3 条标准的用例。"
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "给验收标准编号"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/number-acceptance-criteria-and-let-cases-name-them.md
x-okfbp-source-sha256: "ea999e5609fbb95fc1a2c7324372d47e3038a68ce8428460498a7f2f3ae846f6"
---

# 给验收标准编号，让每个测试用例写明它检查哪几条

“一条需求有 5 条验收标准、3 个测试设计”，听起来已经覆盖了，却说不出哪条标准没有任何测试检查。给每条标准一个编号，让每个测试用例写明它检查哪几个编号。这样几行代码就能列出没人检查的标准。

我们把这一点做进了可追溯性工具，上限也是我们自己定的。我们自己的 bundle 还没有给验收标准编号，所以本页描述的是一项决定，而不是结果。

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
- **用例的大小不会变得一致**。由智能体编写测试设计时，一个设计可能给每条标准各写一个用例，另一个设计可能把所有标准塞进一个用例。检查能找出过于拥挤的用例和缺失的标准，但无法让用例变得一样大。
- **编号必须保持稳定**。如果给一条标准重新编号，看起来就会是一条没人检查的标准加上一条不存在的标准。新标准加在末尾，不要复用编号。
- **上限 3 是我们挑的默认值**。我们不知道它是否适合你的用例。

## 证据

证据等级：推论 (`reasoned`)。论证是：标准的计数和测试设计的计数，说不出哪条标准没人检查。编号方式和这些发现都是据此写出的。我们自己的 bundle 和工具自己的需求里都没有编号的标准，也没有任何发现被报出过的记录，所以我们说不出它能找出多少缺口，也说不出人们对它会有什么反应。
