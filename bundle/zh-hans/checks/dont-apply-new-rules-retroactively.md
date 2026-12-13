---
type: Practice
title: "新规则只用于新页面，不追溯已有页面"
description: "我们要求决策记录写出“我们没有验证的内容”一节时，检查工具只检查带有这一节的记录，不动较早的记录。新规则如果让所有现有页面都失败，一个决定就会变成一场清理工程，或者变成一条没人肯启用的规则。"
tags: [checks, rules, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-apply-new-rules-retroactively.md
x-okfbp-source-sha256: "c304aa0422667767f7bf924ec8a1c8296e6ffb03c019e9c25cd5c54626f75bea"
---

# 新规则只用于新页面，不追溯已有页面

给检查工具加规则时，只让它从现在起生效。规则出现之前写的页面，不应当因为它而开始失败。否则新规则第一次运行就会让整个 bundle 变红，你只能二选一：一次性重写历史，或者关掉规则。

## 背景

我们在决策记录的模板里加了一节“What we did not verify” (我们没有验证的内容)。决策依赖的每个顾虑各占一项，每一项必须包含下面两对内容中的一对：

- *怎么检查的*和*发现了什么*，或者
- *为什么不检查就继续*和*出现什么情况时要回头再看*。

检查工具会强制这一点。两对都没有、只有半对，或者还留着模板里尖括号占位文字的条目，都会失败。

当时已经有许多决策记录写于这一节出现之前，它们都没有这一节。

## 我们的做法

规则只对带有这一节的记录生效：

```text
check_unverified_section(record):
    if record.path is the template:
        return []                                  # the template is the example, not a record
    section = find_heading(record, "What we did not verify")
    if section is None:
        return []                                  # written before the rule; not checked
    problems = []
    for item in items(section):
        if has_placeholder(item):
            problems.append("placeholder text left from the template")
        elif not (has_pair(item, "checked", "found") or has_pair(item, "not checked because", "revisit when")):
            problems.append("needs either how-checked + result, or why-not + revisit-when")
    return problems
```

新记录从模板创建，所以带有这一节，会被检查。旧记录不受影响。模板本身不检查，因为它故意写满了占位文字。

```text
$ check-bundle decisions/
decisions/move-backups-offsite.md: "What we did not verify", item 2:
  needs either how-checked + result, or why-not + revisit-when
decisions/adopt-queue.md: "What we did not verify", item 1:
  placeholder text left from the template
2 problems
```

## 为什么不追溯到所有记录

- **旧记录写下时并没有错**。它们遵循的是当时的模板。现在让它们失败，等于把我们规则的变化报告成了它们内容的缺陷。
- **补写不是随手改几行**。给旧决策补写“我们没有验证的内容”，就得还原作者当时知道什么。批量补写，得到的只是看起来像记录的猜测。
- **处处报错的规则往往会被关掉**。第一次运行就报出几百个问题，最省事的做法是放宽规则。限定范围，规则才能在要紧的地方保持严格。

旧记录如果因为别的原因被编辑，作者可以顺手加上这一节，此后它就会被检查。

## 代价与不适用的场景

- **bundle 不再整齐划一**。新旧记录结构不同，读者和工具都得兼顾两种。读者看这一节在不在，就能知道手上是哪一种。
- **“有这一节才检查”可以被绕开**。不用模板、也不写这一节的新记录不会被检查。这在我们这里真的发生了：规则生效后第一周写的 8 条决策记录中，有 3 条没有这一节，因而从未被检查。如果这一点很重要，就再加一条规则：用日期或版本键，要求晚于该规则的记录必须有这一节。

如果没有这条规则，旧页面真的会造成危害，那就追溯适用：缺少 `type` 的页面对消费者不可见 ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))、链接损坏、密钥泄露。这些是缺陷，不是风格问题。

## 证据

证据等级：推论 (`reasoned`)。这是一项设计决定，依据是追溯适用需要的工作量。我们没有试过追溯的做法，也没有测量结果。

下面这部分根据提交历史做过测量。规则加入时约有 210 条决策记录，没有一条带这一节，所以追溯适用的规则第一次运行就会让每一条都失败。一周后约有 220 条记录；其中 6 条带这一节（新增的 8 条中有 5 条，另有 1 条旧记录），全部通过了检查，而规则生效后写的 8 条记录中，有 3 条没有这一节，因而从未被检查。我们还在使用同一个可追溯性工具的约 25 个项目 bundle 里，统计了每一次把某项发现关掉或降为提示信息的改动。约三周里共有 8 次。其中 3 次的原因，是一项新检查让它加入之前写的内容失败了。这 3 次中有 2 次是同一项新检查，被两个 bundle 相隔一天各自关掉。这个数太小，排除不了偶然。本页的核心主张是“让每个旧页面都失败的规则，会变成一项清理工程，或者被关掉”，这一点仍然属于推论。这一节本身以及它为什么值得写，见[写下你没有验证的内容](../people/write-down-what-you-did-not-verify.md)。在采用阶段用同样思路对待旧内容的做法，见[混合 bundle 也符合规范](../adopt/mixed-bundles-are-valid.md)。
