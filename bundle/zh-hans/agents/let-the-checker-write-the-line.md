---
type: Practice
title: "让检查工具打印出要添加的那一行"
description: "智能体编写 OKF 页面时，会漏写 index 条目、使用我们 type 词表以外的类型名、从错误的基准目录写相对路径。我们的检查工具直接打印出缺失的那一行，修复时复制即可，不需要判断。"
tags: [agents, checks, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-the-checker-write-the-line.md
x-okfbp-source-sha256: "3e6808fcf8d9bef0fb7326683101333e07bea09f9d206815828f95c03d936332"
---

# 让检查工具打印出要添加的那一行

智能体把 OKF 页面的形态写错时，最可靠的修复办法，是让检查工具打印出改正后的那一行。书面规则不一定在关键时刻被读到，而检查工具的输出就在智能体犯错的那一刻出现在它眼前。

## 经过

我们的许多页面是智能体写的。它们在 OKF 形态上犯的错误都很小，但反复出现：

- **漏写 index 条目**。页面写好了，却没有任何 `index.md` 列出它，所以没有任何入口能通向它。
- **使用词表以外的类型名**。规范接受任意 `type` 值 (OKF v0.3 §4.1)。我们维护一份简短的固定清单，而智能体写出了清单以外的值。
- **从错误的基准目录写相对路径**。路径字段从 bundle 根目录写起，而不是从页面自己所在的目录写起。

第三种错误很容易犯。不以 `/` 开头的路径，从所在文件的目录解析；以 `/` 开头的路径，从 bundle 根目录解析 (OKF v0.3 §6)。在 v0.2 中，路径字段里的裸路径是从 bundle 根目录读取的，所以较早的示例会让人养成错误的习惯 (OKF v0.3 §13.1)。在检查工具打印改正后的路径之前，我们决策记录里的 11 个 `superseded_by` 值中，有 10 个是从错误的基准目录写的，出自四项不同的工作。检查工具开始打印之后，16 个值中没有一个写错。

光靠书面规则防不住这些错误：智能体不会在每种情况下都去读每一条规则。

## 我们的做法

我们让每项检查都打印出应该写什么，而不只是指出哪里错了。

页面没有被任何 index 列出时，检查工具从页面所在位置往 bundle 根目录方向找，取遇到的第一个 `index.md`，用页面自己的 `title` 和 `description`，按 index 的格式打印出要添加的那一行 (OKF v0.3 §8)：

```text
unreachable: guides/rotate-keys.md is not listed in any index.
  add this line to guides/index.md:
  * [Rotate signing keys](rotate-keys.md) - Replace the signing key and revoke the old one without downtime.
```

`superseded_by` 从错误的基准目录写起时，检查工具打印出从页面所在目录写起的正确路径 (`superseded_by` 是路径字段，OKF v0.3 §6.2)：

```text
superseded_by: decisions/0042-queue.md points to "decisions/0057-queue.md",
  which resolves to decisions/decisions/0057-queue.md (not found).
  write: superseded_by: 0057-queue.md
```

类型不在词表里时，检查失败并列出允许的值，同时说明如果确实要用这个新类型，应该到哪里添加。

告诉写作者如何通过这些检查的简短参考页面，是一张与检查工具消息内容相同的表。两者靠人工保持一致：type 清单旁边有一条备注，要求在同一次提交里修改这张表。没有任何检查核对两者是否一致，所以它们可能逐渐对不上。

## 代价与没有帮助的场景

检查工具要掌握足够的信息，才写得出那一行。要打印 index 条目，每个页面都必须有 `title` 和 `description`；之所以做得到，是因为我们要求这两个键都必须写 (参见[要求三个键](../frontmatter/require-three-keys.md))。

这种做法只对机械性的修复有帮助。检查工具能打印出 index 条目，却写不出好的 `description`；这仍然需要有人去读页面 (参见[读完再写描述](../frontmatter/write-descriptions-by-reading.md))。不要用打印出来的修复代替判断。如果正确答案取决于页面的含义，检查工具就应该只指出哪里有问题，到此为止。

同样的思路也适用于整个 index 检查；参见[检查每个概念能否从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)。

## 证据

证据等级：亲历 (`experienced`)。这些错误是在智能体写页面时出现的，我们因此做了打印修复内容的功能。有一种错误可以比较前后数量：从错误基准目录写的 `superseded_by`，从 11 个值中有 10 个，变成了 16 个值中没有一个。那 10 个来自一次迁移中的四项工作，之后只有一个值是人工写的，所以这只能说明这种错误不再出现，说不出打印出来的这一行让它减少了多少。index 检查从第一天起就会打印要补的那一行，所以没有更早的时期可以比较。从那以后，在有 index 的 bundle 里，有 4 个页面没有 index 条目就进入了主分支，其中 3 个在一分钟内得到修复。词表以外的类型名从未进入主分支，所以无法统计。在我们保留的两天测试日志里，检查工具报告的 30 次失败中有 29 次是指纹漂移，每条消息都附带了要运行的命令。你的数字可能不同。
