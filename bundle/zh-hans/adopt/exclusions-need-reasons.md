---
type: Practice
title: 把无法加 frontmatter 的 Markdown 放进附有理由的排除表
description: 有些 Markdown 文件一加 OKF frontmatter 就会出问题。把每个这样的文件或一个模式，连同一行理由一起列出来，并让检查工具报告文件已不存在的条目，这样这张表就不会烂掉。
tags: [adoption, checks, exclusions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/exclusions-need-reasons.md
x-okfbp-source-sha256: "5a81bed5e4323423ae94da99587b92029b673a2a05a0261f8a06697e3fd81253"
---

# 把无法加 frontmatter 的 Markdown 放进附有理由的排除表

bundle 里有些 `.md` 文件不能加 OKF frontmatter。把每一个，或者匹配它们的模式，连同一行理由放进一张表里，并让你的检查工具标出文件已经不存在的条目。没有这张表，有意不加的文件和被遗忘的文件看起来是一样的。

## 发生了什么

迁移约 360 个页面时，我们发现有四类 Markdown 文件，加上 `type`、`title` 和 `description` 会让某些东西坏掉：

| 类别 | 为什么 frontmatter 会让它出问题 |
|---|---|
| 被复制到别处的模板 | 模板会被复制进智能体的提示词。frontmatter 会跑到提示词里面。 |
| 脚本每次运行都会重写的报告 | 下一次运行会覆盖文件，所以 frontmatter 会消失。这个文件是输出，不是用来查阅的知识。 |
| 固定的基准测试输入 | 任务文本和评分表用它们字节的哈希固定。加上 frontmatter 会改变输入，悄悄生成基准测试的一个新版本。 |
| 从别处原样复制的文件 | 副本已经带着原文件的 frontmatter。加上 `type` 意味着它不再是一份精确的副本。 |

规范允许这些文件保持原样：没有非空 `type` 的 `.md` 文件不是概念，消费者会跳过它 ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。但验证器应当对这类文件发出警告 (OKF v0.3 §3.2)。我们运行官方验证器时，它报告了约 340 条这样的警告，每一条都来自脚本生成的报告。几百条预料之中的警告，会把真正重要的那一条淹没：某个有人忘了迁移的新页面。

## 我们做了什么

我们的检查工具要求每个页面都有 `type`、`title` 和 `description`。它从配置中读取一张排除表，精确路径放在一个映射中，模式放在另一个映射中，每个条目的值就是理由：

```yaml
excluded_paths:
  team/templates/handoff-prompt.md: "Copied into agent prompts; frontmatter would end up in the prompt"
excluded_globs:
  "reports/*/generated/*.md": "Rewritten by the build script on every run"
  "benchmarks/*/task.md": "Benchmark input pinned by a content hash; frontmatter would change the input"
  "vendor/upstream/*.md": "Verbatim copy of an upstream file, including its own frontmatter"
```

匹配某个条目的文件会被跳过。其他每个缺少这三个键的 `.md` 文件都会让检查失败。理由就是每个条目的值，所以不写理由，就没有地方可以添加路径。

检查工具还会报告文件已经不存在的精确路径条目：

```
exclusion table: team/templates/handoff-prompt.md no longer exists. Remove this line.
```

没有这一条，这张表后面会拖出一条尾巴，全是早就删掉的文件的条目，没有人能分清哪些排除仍然需要。我们的检查工具只对精确路径这样做；不匹配任何文件的模式不会被报告，这是让模式保持很少的又一个理由。

## 代价，以及何时不要这样做

- **被排除的文件对 OKF 消费者不可见。** 它们不是概念，所以不会出现在 index 里，读取 bundle 的工具也看不到它们。对于生成的报告和基准测试输入，这正是我们想要的。
- **模式会匹配过头。** 像 `reports/*/generated/*.md` 这样的模式，也会让有人放进那个文件夹的手写页面被豁免。让模式只对应那些只有工具才会写入的文件夹。
- **多一个要评审的文件。** 每个新条目都需要一个评审者可以提出异议的理由。

如果你的 bundle 里没有这类文件，就不需要这张表。如果你愿意忍受验证器的警告，也可以跳过它，但这样你就失去了告诉你某个页面被遗忘的那条警告。工具按自己的格式读取、并且根本不需要放在 bundle 里的文件，最好留在外面；见[决定哪些留在 bundle 之外](decide-what-stays-outside.md)。

## 我们怎么知道

`experienced`。这四类文件都是我们在迁移时遇到的，仓库里有约 3,000 个 Markdown 文件，分布在多个 bundle 中。约 340 条验证器警告的数字来自官方验证器的一次运行。我们没有统计过失效条目报告触发的频率。
