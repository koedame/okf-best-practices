---
type: Practice
title: "面向不断变化的规范的 Agent Skill，要把各版本的文本分开存放"
description: "在 1.0 之前，OKF 的次版本之间可能出现断裂，所以智能体可能遇到按不同版本编写的 bundle。Agent Skill 应当把每个版本的规范文本放在各自的参考文件里，只把版本检测、迁移步骤和写入者的禁令放在入口文件里。"
tags: [agents, skills, versions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/a-skill-for-a-moving-spec.md
x-okfbp-source-sha256: "2a7c74de460d9d216a23737065b9e66c9a9536cc4482e1b1e408c030f70918e4"
---

# 面向不断变化的规范的 Agent Skill，要把各版本的文本分开存放

如果你把 OKF 的说明打包成 Agent Skill (智能体按需加载的一组打包的说明)，不要把各个版本的规则合并成一份文本。让每个版本的规范放在各自的文件里，由入口文件来决定哪一个适用于智能体面前的 bundle。

## 为什么版本很重要

规范还没有到 1.0。在 1.0 之前，次版本可以包含不兼容变更，每一处都必须列在变更一节里 (OKF v0.3 §12)。从 v0.1 到 v0.3 有四处 (参见[两次升级里的四处不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md))。

bundle 可以在它根目录的 `index.md` 里用 `okf_version` 声明自己的版本 (OKF v0.3 §8.1, §12)，而消费者对未知版本的 bundle 应当尽力读取，而不是拒绝 (OKF v0.3 §12)。所以同一周里，智能体可能遇到一个 v0.2 的 bundle 和一个 v0.3 的 bundle。同一个路径字段在两者里含义不同：在 v0.3 中，不带前导 `/` 的路径从文件自己所在的目录解析 (OKF v0.3 §13.1)。把两个版本的规则混在一起的智能体，会误读其中一个。

## 我们看了什么

我们分析了一个已发布的 OKF Agent Skill。它的入口文件约 35 KB，里面有 v0.1、v0.2 和 v0.3 的规范文本、一份转换指南，以及检查 bundle 的 shell 脚本。其中有两个选择值得借鉴：

1. **每个版本的规范文本放在各自的参考文件里**，与说明分开。
2. **写入者的禁令是单独的一份编号清单**，与流程分开：不要编造数据，不要伪造人工确认，不要删除你不认识的键。

第二点与我们自己的可追溯性工具已经遵循的规则一致。我们没有采用这个 Skill，因为我们自己的检查工具和工具链已经覆盖了它所做的事。

## 布局

```text
okf-skill/
  SKILL.md                    entry file: when to use, version detection,
                              migration steps, prohibitions
  references/
    spec-v0.1.md
    spec-v0.2.md
    spec-v0.3.md
    migrate-v0.1-to-v0.2.md
    migrate-v0.2-to-v0.3.md
  checks/
    check-bundle.sh
```

入口文件的示意：

```markdown
## Which version

1. Read `okf_version` from the bundle-root `index.md`.
2. Load only `references/spec-v<version>.md`. Do not apply rules from other versions.
3. If `okf_version` is missing, treat the bundle as possibly older: a bare path
   that does not resolve from the file's directory may be tried from the bundle root.

## Upgrading a bundle

Follow `references/migrate-<from>-to-<to>.md`, then run the checker.

## Never

1. Write a fact the sources do not support.
2. Record a `human:` actor for a review that did not happen.
3. Remove or rewrite a key you do not recognize.
```

第 3 步里的回退来自规范本身：对于声明为 0.2 或更早版本、或者没有声明版本的 bundle，不带前导 `/`、又无法解析的路径字段值，可以去 bundle 根目录尝试 (OKF v0.3 §6.2)。这些禁令同样来自规范：修改现有文件的生产者必须保留未知的键 (OKF v0.3 §4.1)，而由人撰写或验证的内容，使用 `human:` 方案 (OKF v0.3 §7)。

## 代价，以及何时不要这样做

保留每个版本的文本，会让这个 Skill 变大。由于入口文件一次只加载一个参考文件，智能体的上下文里同一时间只有一个版本。每个新版本会增加一个规范文件和一份迁移说明，而入口文件只在它的版本列表上有变化。

一旦规范到达 1.0，次版本就只包含向后兼容的新增内容 (OKF v0.3 §12)。从那时起，我们把最新的 1.x 文本视为也涵盖更早的 1.x 版本所写的 bundle，所以对它们一个参考文件就够了。如果你的智能体接触的每个 bundle 都声明同一个版本，而且全都由你掌控，那么今天一个文件就够了。

## 我们怎么知道

这是 `reasoned`。它来自对一个已发布 Skill 的阅读，以及规范的版本策略。我们没有构建过这个 Skill，也没有测量使用它的智能体是否会出更少的版本错误。
