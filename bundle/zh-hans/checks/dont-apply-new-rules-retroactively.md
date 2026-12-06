---
type: Practice
title: "把新规则用于新页面，而不是你已有的每个页面"
description: "当我们要求决策记录写出“我们没有验证的内容”一节时，检查工具只对含有这一节的记录执行，较早的记录不受影响。一条让所有现有页面都失败的新规则，会把一个决定变成一场清理工程，或者变成一条没人启用的规则。"
tags: [checks, rules, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-apply-new-rules-retroactively.md
x-okfbp-source-sha256: "1d3f79f7be40f56f21860c9b3138efcf14496c97cbf33e51583d3ddf81250700"
---

# 把新规则用于新页面，而不是你已有的每个页面

给检查工具加规则时，把范围限定为从现在起适用。在规则出现之前写的页面，不应当因为它而开始失败。否则，新规则第一次运行就会让整个 bundle 变红，你只能要么一次性重写历史，要么把规则关掉。

## 情形

我们在决策记录的模板里加了一节：“What we did not verify”（我们没有验证的内容）。决策所依赖的每个顾虑对应一项，每一项必须包含下面两对中的一对：

- *我们怎么检查的*和*我们发现了什么*，或者
- *为什么不检查就继续*和*什么情况会让我们回头再看*。

检查工具强制执行这一点。两对都没有的条目、只有半对的条目，以及仍然保留着模板中尖括号占位文字、没有填写的条目，都会失败。

当时，我们有许多在这一节出现之前写的决策记录，它们都没有这一节。

## 我们怎么做

规则只在存在这一节的地方适用：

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

新记录由模板创建，因此带有这一节并会被检查。旧记录不受影响。模板本身被排除在外，因为它故意塞满了占位文字。

```text
$ check-bundle decisions/
decisions/move-backups-offsite.md: "What we did not verify", item 2:
  needs either how-checked + result, or why-not + revisit-when
decisions/adopt-queue.md: "What we did not verify", item 1:
  placeholder text left from the template
2 problems
```

## 为什么不对所有记录适用

- **旧记录在写下时并没有错。** 它们遵循的是当时的模板。现在让它们失败，是把我们规则的变化报告成了它们内容的缺陷。
- **补写不是一次快速的编辑。** 为一个旧决策补写“我们没有验证的内容”，意味着要还原作者当时知道什么。批量去做，得到的是看起来像记录的猜测。
- **处处失败的规则往往会被关掉。** 如果第一次运行就报告几百个问题，最容易的办法是削弱这条规则。限定范围能让它在要紧的地方保持严格。

如果旧记录因为别的原因被编辑，作者可以加上这一节，从此它就会被检查。

## 代价，以及什么时候不该这样做

- **bundle 变得不整齐。** 新旧记录形状不同，读者或工具得兼顾两种。读者可以根据这一节是否存在，判断自己看的是哪一种。
- **“按是否存在来限定范围”可以被绕开。** 一条没有使用模板、也没有这一节的新记录不会被检查。如果这很重要，就再加一条规则，用日期或版本键要求比规则更新的记录必须有这一节。

当旧页面在没有这条规则时确实有害，就对它们追溯适用：缺少 `type` 导致页面对消费者不可见（[OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）、损坏的链接、泄露的密钥。这些是缺陷，不是风格问题。

## 我们怎么知道

这是一项设计决定，由追溯适用所需要的工作量推理得出。我们没有尝试追溯的版本并测量结果。这一节本身以及它为什么值得有，见[写下你没有验证的内容](../people/write-down-what-you-did-not-verify.md)。采用阶段对待旧内容的同类做法见[混合 bundle 是有效的](../adopt/mixed-bundles-are-valid.md)。
