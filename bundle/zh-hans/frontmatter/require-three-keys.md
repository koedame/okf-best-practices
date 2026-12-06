---
type: Practice
title: 要求 title 和 description，而不只是 type
description: 规范只要求 type，但 index 的每一行是由 title 和 description 构成的。在你自己的 bundle 里把这三个键都设为必需，并拒绝缺少它们的页面，页面的每一种出错方式给出不同的提示。
tags: [frontmatter, index, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/require-three-keys.md
x-okfbp-source-sha256: "a8fb83679b6c9866a8cdc60da492e8dd7c35254e0244488f569c2848a972060a"
---

# 要求 title 和 description，而不只是 type

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)只要求一个 frontmatter 键，即 `type`。我们要求三个：`type`、`title` 和 `description`，因为我们想读的 index 就是由标题和描述构成的。这是我们选定并强制执行的规则，不是测量出来的。

## 规范要求什么

规范明确指出 `type` 就够了："`type` is the only key that is always required. A concept that has only `type` is fully conformant" (OKF v0.3 §4.1)。`title`、`description`、`resource` 和 `tags` 是可选的 (OKF v0.3 §4.1)。

同一份规范把 index 描述为一组形如 `* [Title](url) - description` 的行，并说每个条目应当包含该概念的 `description` (OKF v0.3 §8)。所以它所推荐的 index 需要两个它并不要求的键。如果页面没有 `description`，写它那一行 index 的人就得自己编一句，而编出来的一行，正是会误导读者的那种行。

我们选这三个键，还因为从 v0.1 到 v0.3 的不兼容变更没有触及它们。那些变更涉及时间戳、引用、路径解析和 trust tier (OKF v0.3 §13.1, Appendix B.1)。

## 我们做了什么

我们 bundle 中的每个概念都带有这么多 frontmatter。`tags` 仍是可选的。

![规范只要求 type；title 和 description 是 index 每一行的构成部分。](require-three-keys.svg)

```markdown
---
type: Playbook
title: Rotate the signing key
description: Replace the signing key every 90 days and keep the old key valid for seven days so running clients can switch.
tags: [security, keys]
---
```

我们写的检查工具会拒绝任何违反这条规则的页面。它把页面可能出错的方式区分开来，因为每一种的修法都不同：

```text
how-to/rotate-keys.md: no frontmatter. Add type, title and description between --- lines at the top. type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/restore-backup.md: frontmatter has no type. Add a type line; type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/old-notes.md: frontmatter is not a YAML mapping (line 3: mapping values are not allowed here)
how-to/purge-cache.md: frontmatter is missing description
```

没有 frontmatter 的页面需要补上整个块。有 frontmatter 但没有 `type` 的页面需要补一行。YAML 无法解析的页面，需要先修语法，而规范要求 frontmatter 必须能解析为 YAML 1.2 映射 (OKF v0.3 §4)。如果只给一条笼统的“frontmatter 无效”，会让写作者找错地方。检查工具的测试就以这些情形命名，所以测试同时也是这条规则的规范；见[测试名称就是规范](../checks/test-names-as-specification.md)。

有些 Markdown 文件不是概念，也应当保持这样：`README.md`、给智能体的指令文件。规范允许它们不带 `type` 放在 bundle 里 (OKF v0.3 §3.2)。我们把它们列在一张排除表里，每个都写明理由，这样检查工具是有意跳过它们，而不是碰巧跳过；见[排除要有理由](../adopt/exclusions-need-reasons.md)。

## 代价，以及何时不要这样做

主要的代价是描述。每个页面都需要一句有人读完之后写下的话，而我们迁移约 360 个现有页面时，是逐页写下这些句子的。见[读完再写描述](write-descriptions-by-reading.md)。

这是针对生产者的规则。把它用在你写的 bundle 上，不要用在你读的 bundle 上：消费者不得因为缺少某个可选的键而拒绝一个概念 (OKF v0.3 §11)。如果你的工具读取别人的 bundle，缺少 `title` 时就回退到文件名，缺少 `description` 时就用空的描述。

如果没有人读你的 index，或者页面及其元数据是由生成器从一个已经有标题和摘要的来源一起写出来的，就跳过这条规则。这两种情况下，额外的键只增加工作量，并不增加读者。

## 我们怎么知道

本页的 evidence level 是 `reasoned`。我们从规范的 index 格式 (OKF v0.3 §8) 推出这条规则，并用一项检查来强制执行它。我们没有测量要求写描述是否改变了人或智能体找到页面的速度。在一次相关的测试中，把页面改成 OKF 的形态，并没有改变 LLM 智能体答对的问题数；见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)。这条规则带给我们的，是一个每个页面都出现在其中、并附有描述它的一句话的 index。
