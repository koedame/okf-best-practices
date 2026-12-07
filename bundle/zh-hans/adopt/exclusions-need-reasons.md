---
type: Practice
title: 把无法加 frontmatter 的 Markdown 列入排除表，并写明理由
description: 有些 Markdown 文件一加 OKF frontmatter 就会出问题。把这些文件逐个列出 (或写成模式)，每条附一行理由，并让检查工具报告文件已不存在的条目，这张表才不会慢慢失效。
tags: [adoption, checks, exclusions]
x-okfbp-nav-title: "排除表与理由"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/exclusions-need-reasons.md
x-okfbp-source-sha256: "ac5e17dab8024e609d432d47f29c70aa9345d22d4dd5781aefbb540df756e7e5"
---

# 把无法加 frontmatter 的 Markdown 列入排除表，并写明理由

bundle 里有些 `.md` 文件不能加 OKF frontmatter。把这些文件逐个列进一张表 (或者写一个匹配它们的模式)，每条附一行理由，并让检查工具标出文件已经不存在的条目。没有这张表，有意不加的文件和被遗忘的文件看起来一模一样。

## 经过

迁移约 360 个页面时，我们发现有四类 Markdown 文件一加上 `type`、`title` 和 `description`，就会让别的东西坏掉：

| 类别 | frontmatter 为什么会出问题 |
|---|---|
| 被复制到别处的模板 | 模板会被复制进智能体的提示词，frontmatter 也会跟着进入提示词。 |
| 脚本每次运行都会重写的报告 | 下一次运行会覆盖文件，frontmatter 随之消失。这个文件是输出，不是供人查阅的知识。 |
| 固定的基准测试输入 | 任务文本和评分表用自身字节的哈希固定。加上 frontmatter 会改变输入，等于悄悄生成了一个新版本的基准测试。 |
| 从别处原样复制的文件 | 副本已经带着原文件的 frontmatter。再加 `type`，它就不再是精确的副本。 |

规范允许这些文件保持原样：没有非空 `type` 的 `.md` 文件不是概念，消费者会跳过它 ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。但验证器应当对这类文件发出警告 (OKF v0.3 §3.2)。我们运行官方验证器时，它报告了约 340 条这样的警告。其中大部分来自脚本生成的报告 (约 300 条)，其余来自基准测试的输入和结果 (约 40 条)、模板 (3 条) 和原样复制的文件 (2 条)。几百条意料之中的警告，会淹没真正要紧的那一条：有人忘了迁移的某个新页面。

## 我们的做法

我们的检查工具要求每个页面都有 `type`、`title` 和 `description`。它从配置中读取一张排除表：精确路径放在一个映射里，模式放在另一个映射里，每个条目的值就是理由：

```yaml
excluded_paths:
  team/templates/handoff-prompt.md: "Copied into agent prompts; frontmatter would end up in the prompt"
excluded_globs:
  "reports/*/generated/*.md": "Rewritten by the build script on every run"
  "benchmarks/*/task.md": "Benchmark input pinned by a content hash; frontmatter would change the input"
  "vendor/upstream/*.md": "Verbatim copy of an upstream file, including its own frontmatter"
```

检查工具跳过匹配某个条目的文件；其余 `.md` 文件只要缺少这三个键，检查就失败。理由就是条目的值，所以不写理由就没办法添加路径。

检查工具还会报告文件已经不存在的精确路径条目：

```
exclusion table: team/templates/handoff-prompt.md no longer exists. Remove this line.
```

不再匹配任何文件的模式，也会以同样的方式报告：

```
exclusion table: reports/old/generated/*.md matches no page. Remove this line.
```

没有这些报告，表的末尾会越拖越长，堆满早已删除的文件，谁也分不清哪些排除还有必要。

## 代价与不适用的场景

- **被排除的文件对 OKF 消费者不可见**。它们不是概念，不会出现在 index 里，读取 bundle 的工具也看不到它们。对生成的报告和基准测试输入来说，这正是我们想要的。
- **模式可能匹配过宽**。`reports/*/generated/*.md` 这样的模式，也会豁免有人放进那个文件夹的手写页面。模式只用于只有工具才会写入的文件夹。
- **多一个要评审的文件**。每个新条目都要附上评审者可以质疑的理由。

如果你的 bundle 里没有这类文件，就不需要这张表。也可以容忍验证器的警告、不建这张表，但这样一来，提醒你某个页面被遗忘的那条警告也就看不到了。工具按自己的格式读取、而且根本不必放在 bundle 里的文件，最好放在外面；见[决定哪些留在外面](decide-what-stays-outside.md)。

## 证据

证据等级：实测 (`measured`)。我们在一份文档副本上做了测量：约 3,000 个 Markdown 文件，分布在多个 bundle 中，其中约 1,700 个是概念；排除表有 7 个条目 (3 个精确路径，4 个模式)。

- **这张表把被遗忘的页面和意料之中的文件区分开**。排除表保持原样时，我们的检查工具报告 0 个问题，官方验证器报告约 340 条警告。接着我们随机选一个概念，去掉它的 frontmatter，再把两者各运行一次；这样重复 20 次，每次换一个页面。每一次，验证器都把被遗忘的页面列为约 340 条同类警告中的 1 条，而我们的检查工具恰好报告 1 个问题，并指出了这个页面。把排除表清空后，我们的检查工具也报告了约 340 个问题，被遗忘的页面同样只是其中 1 个。
- **失效条目会被报告**。我们添加了一个指向不存在文件的精确路径，以及一个不匹配任何文件的模式。检查工具两条都报告了，各自附上要删除的那一行。
- **每个条目都有理由**。从排除表的历史看，7 个条目从添加当天起就都带着理由：3 个是迁移第一天添加的，4 个模式是后来加的。至今还没有删除过任何条目，所以失效条目的报告从未在真实的表上触发过；说它有效，依据只是上面的测试。

数字取决于你的 bundle 里有多少生成的文件和固定不变的文件。这四类文件都是我们迁移时遇到的。
