---
type: Practice
title: 把用词固定在一张表里，让测试读取“不要使用”这一列
description: 我们工具的手册里有一张含 70 个术语的表，其中 39 个带有不要使用的词，并由一个测试读取这一列。往这一列里加一个词，工具输出的所有内容就会立即按它检查，不必改动测试。一个词指两样东西时，给每种含义各设一个条目。
tags: [links, terminology, glossary, checks]
x-okfbp-nav-title: "一物一名，写在一张表里"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/one-name-per-thing-in-a-table.md
x-okfbp-source-sha256: "30bef5fcdf35ef574e5f3e696db51a7933965fa5fa8f05bca50ba23df9808963"
---

# 把用词固定在一张表里，让测试读取“不要使用”这一列

给你命名的每样东西只定一个词，并把这个选择写进一张表，表里记录要使用的词和不要使用的词。然后让测试读取第二列。只写在风格指南里的规则，要靠每个写作者记住。由测试读取的规则，一经加入，就对每个页面和每条消息生效。

## 发生了什么

我们写的一个可追溯性工具，手册里有一张术语表。表有 70 行，其中 39 行列出了不要使用的词。这些行数是写本页时数的。每一行有五项：术语所指的对象、要使用的词、英文名称、不要使用的词，以及不得改动的标识符。

有一个测试读取“不要使用的词”这一列，并用它检查工具输出的每一句话。我们往这一列里加词时，不用改测试，这个词从此就被强制执行。有一种情况要小心：正确的名称里可能含有被禁用的词。这类名称放在术语表下面的例外表里，测试会跳过它们。

我们用这种方式改过好几次用词。有一次，我们在约 240 个文件里替换了一个术语，随后的一次改动又修正了约 20 个。一周之内，三次小改动清除了表里已经排除的词。在另一个 bundle 里，会话、链接、渠道等八个日常词，每个都有多种用法。我们在一次改动中给每种含义各建一个术语表条目，共 22 个。在我们自己的 bundle 里，词汇中有两个词各有两种用法，却没有任何区分手段。一次改动在约 190 个文件里加上了语境标签或限定短语。

## 我们的做法

先有表，规则是：名称要先在表里改，才能在别处改。

```markdown
| What it names | Use | English | Do not use | Identifier that stays |
|---|---|---|---|---|
| A person reads the content and records it | **review** (reviewed, not reviewed) | Review | check, approval | `verify`, `human-reviewed` |
| One hand-off from design to implementation | **release** | Release | drop, push | `release_id` |
```

测试很短。

```text
avoid = read_column("Do not use", glossary_table)
exceptions = read_table(exceptions_table)
for each sentence the tool can print, and each page in the bundle:
    for each word in avoid:
        if word in sentence and sentence not in exceptions:
            fail(sentence, word)
```

还有三个习惯，让这张表真正起作用。

- **一种含义一个条目。** 同一个词指两样东西时，为每种含义各写一个术语表页面，并标上语境。这样，用了这个词却没说明是哪种含义的页面，就会被标为含义不明。
- **把拆开的英文名称当作信号。** 如果一个术语总是对应两个不同的英文名称，它里面就装着两个概念。手册自己的例子是一个词拆成了“decision”“notification”和“effective change”。
- **代码也要检查。** 测试还会把代码里声明的名称（类、类型、函数、方法）与表中的“代码里的名称”一列对比。

遵循这张表、且不改变含义的替换，算作细微编辑，不会把页面重置为未评审。如果替换哪怕稍微改变了含义，它就是普通编辑，页面要回到评审。

## 代价，以及什么时候不要这样做

- **这张表需要负责人。** 必须有人让“不要使用”这一列保持准确，并接受改名要从改表开始。
- **改名会牵动很多文件。** 在 240 个文件里改一个术语，diff 会很大。这些编辑是机械的，但评审者仍然要看。
- **子串匹配需要例外。** 预计会有少数正确名称含有被禁用的词。
- **小而短命的 bundle 不必这样做。** 如果五个人一个下午就能把整个 bundle 读完，一份风格说明就够了。

## 我们怎么知道

证据等级：亲历 (`experienced`)。这张表、这个测试和这些改名都是真实存在的，表的行数和每次改动涉及的文件数我们都数过。我们没有测量用词一致是否让读者更不容易困惑。测试抓到了多少错词，我们也没有计数，因为工具不记录这类数字。拆开的英文名称有多少次促使我们把两个概念分开，我们也没有统计。

保持一个事实只在一处的其他做法，见[把计数的值只写一次，并指向拥有它的页面](write-a-value-once-and-point-to-it.md)。
