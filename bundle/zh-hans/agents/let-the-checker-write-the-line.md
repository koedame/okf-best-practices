---
type: Practice
title: "让检查工具打印出要添加的那一行"
description: "编写 OKF 页面的智能体会漏写 index 条目、使用不在我们 type 词表里的类型名，并且从错误的基准写相对路径。我们的检查工具直接打印出缺失的那一行，于是修复变成了复制，而不是一次判断。"
tags: [agents, checks, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-the-checker-write-the-line.md
x-okfbp-source-sha256: "98bf522170edc9b56c7b0555080314d8f5ddd86eb261d8ae9081bd225e6d9404"
---

# 让检查工具打印出要添加的那一行

当智能体把 OKF 页面的形态弄错时，最可靠的修复办法，是让检查工具打印出改正后的那一行。书面规则并不总是在关键时刻被读到。检查工具的输出，就摆在智能体犯错的那一刻、在它眼前。

## 发生了什么

我们的许多页面是智能体写的。它们在 OKF 形态上犯的错误很小，而且反复出现：

- **漏写 index 条目**。页面写好了，但没有任何 `index.md` 列出它，所以没有任何入口通向它。
- **使用不在我们 type 词表里的类型名**。规范接受任何 `type` 值 (OKF v0.3 §4.1)。我们维护一份简短的固定清单，而智能体写出了清单之外的值。
- **从错误的基准写相对路径**。路径字段写成了从 bundle 根目录出发，而不是从页面自己所在的目录出发。

第三个很容易弄错。不以 `/` 开头的路径，从包含它的文件所在的目录解析，以 `/` 开头的路径则从 bundle 根目录解析 (OKF v0.3 §6)。在 v0.2 下，路径字段里的裸路径是从 bundle 根目录读取的，所以较早的示例教出了错误的习惯 (OKF v0.3 §13.1)。

仅靠书面规则没能防止这些错误：智能体不会在每种情形下都读每一条规则。

## 我们做了什么

我们让每项检查都打印出该写什么，而不只是哪里有问题。

对于没有任何 index 列出的页面，检查工具从该页面向 bundle 根目录往上走，取遇到的第一个 `index.md`，用页面自己的 `title` 和 `description`，按 index 的格式打印出要添加的那一行 (OKF v0.3 §8)：

```text
unreachable: guides/rotate-keys.md is not listed in any index.
  add this line to guides/index.md:
  * [Rotate signing keys](rotate-keys.md) - Replace the signing key and revoke the old one without downtime.
```

对于从错误基准写出的 `superseded_by`，它打印出应当从页面所在目录写的路径 (`superseded_by` 是路径字段，OKF v0.3 §6.2)：

```text
superseded_by: decisions/0042-queue.md points to "decisions/0057-queue.md",
  which resolves to decisions/decisions/0057-queue.md (not found).
  write: superseded_by: 0057-queue.md
```

对于 type 词表之外的类型，它会失败并列出允许的值，同时说明如果确实想要这个新类型，应当在哪里添加。

那份告诉写作者如何满足这些检查的简短参考页面，是一张与检查工具消息内容相同的表，所以两者不会教出不一样的东西。

## 代价，以及何时没有帮助

检查工具必须知道得足够多，才能写出那一行。要打印 index 条目，每个页面都得有 `title` 和 `description`，这之所以可行，只是因为我们对两者都做了要求 (参见[要求三个键](../frontmatter/require-three-keys.md))。

它只在修复是机械性的地方有帮助。检查工具能打印出 index 条目，却写不出一段好的 `description`；这仍然需要有人去读页面 (参见[读完再写描述](../frontmatter/write-descriptions-by-reading.md))。不要让打印出来的修复替代一个判断。如果正确答案取决于页面的含义，检查工具就应当指出哪里有问题，然后到此为止。

同样的思路也适用于整个 index 检查；参见[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)。

## 我们怎么知道

这是 `experienced`。这些错误是在智能体写页面时发生的，我们为此构建了打印出来的修复。我们没有统计前后的错误数量，所以说不出这些打印出来的行把错误减少了多少。
