---
type: Practice
title: "让检查工具打印出要添加的那一行"
description: "智能体编写 OKF 页面时，会漏写 index 条目、使用我们 type 词表以外的类型名、从错误的基准目录写相对路径。我们的检查工具直接打印出缺失的那一行，修复时复制即可，不需要判断。"
tags: [agents, checks, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/let-the-checker-write-the-line.md
x-okfbp-source-sha256: "377e939b364319dec577c21d718204a507457cc4e52c96b8aae9a085f6ce41fe"
---

# 让检查工具打印出要添加的那一行

智能体把 OKF 页面的形态写错时，最可靠的办法是让检查工具直接打印出改好的那一行。写成文字的规则，智能体到了关键时刻未必会读；检查工具的输出却在它犯错的当下就摆在面前。

## 经过

我们有许多页面是智能体写的。它们在 OKF 形态上犯的错都不大，却一再出现：

- **漏写 index 条目**。页面写好了，但没有哪个 `index.md` 列出它，也就没有任何入口能找到它。
- **使用词表以外的类型名**。规范接受任意 `type` 值 (OKF v0.3 §4.1)。我们维护一份简短的固定清单，而智能体写出了清单以外的值。
- **从错误的基准目录写相对路径**。路径字段从 bundle 根目录写起，而不是从页面自己所在的目录写起。

第三种错误很容易犯。不以 `/` 开头的路径，从所在文件的目录解析；以 `/` 开头的路径，从 bundle 根目录解析 (OKF v0.3 §6)。在 v0.2 中，路径字段里的裸路径是从 bundle 根目录读取的，所以较早的示例会让人养成错误的习惯 (OKF v0.3 §13.1)。检查工具还不会打印改正后的路径时，我们决策记录里共有 11 个 `superseded_by` 值，其中 10 个的基准目录写错了，出自四项不同的工作。检查工具开始打印之后，16 个值没有一个写错。

光靠书面规则防不住这些错误：智能体不会在每种情况下都去读每一条规则。

## 我们的做法

我们让每项检查都打印出应该写什么，而不只是指出哪里错了。

如果某个页面不在任何 index 里，检查工具会从页面所在位置逐级往 bundle 根目录找，取找到的第一个 `index.md`，再用页面自己的 `title` 和 `description`，按 index 的格式打印出要添加的那一行 (OKF v0.3 §8)：

```text
unreachable: guides/rotate-keys.md is not listed in any index.
  add this line to guides/index.md:
  * [Rotate signing keys](rotate-keys.md) - Replace the signing key and revoke the old one without downtime.
```

如果 `superseded_by` 的基准目录写错了，检查工具会打印出以页面所在目录为基准的正确写法 (`superseded_by` 是路径字段，OKF v0.3 §6.2)：

```text
superseded_by: decisions/0042-queue.md points to "decisions/0057-queue.md",
  which resolves to decisions/decisions/0057-queue.md (not found).
  write: superseded_by: 0057-queue.md
```

如果类型不在词表里，检查会失败并列出允许的值，同时说明真要用这个新类型的话，该到哪里添加。

我们还有一个简短的参考页面，告诉写作者怎样通过这些检查。它就是一张表，内容与检查工具的消息相同。两者靠人工同步：type 清单旁边有一条备注，要求在同一次提交里一并修改这张表。没有任何检查会核对两者是否一致，所以时间长了可能对不上。

## 代价与没有帮助的场景

检查工具得掌握足够的信息，才写得出那一行。要打印 index 条目，每个页面都必须有 `title` 和 `description`；我们做得到，只是因为我们规定这两个键都必须写 (参见[要求三个键](../frontmatter/require-three-keys.md))。

这种做法只在修复是机械性的时候有用。检查工具能打印出 index 条目，却写不出好的 `description`，那还得有人去读页面 (参见[读完再写描述](../frontmatter/write-descriptions-by-reading.md))。不要拿打印出来的修复代替判断。如果正确答案取决于页面讲的是什么，检查工具就只应指出哪里不对，到此为止。

同样的思路也适用于整个 index 检查；参见[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)。

## 证据

证据等级：亲历 (`experienced`)。这些错误是智能体写页面时出现的，我们针对它们让检查工具打印修复内容。有一种错误可以比较前后数量：从错误基准目录写的 `superseded_by`，从 11 个值中有 10 个，变成了 16 个值中没有一个。那 10 个来自一次迁移中的四项工作，之后只有一个值是人手写的，所以这只能说明这种错误不再出现了，说明不了打印出来的那一行让它减少了多少。index 检查从第一天起就会打印要补的那一行，所以没有更早的时期可以比较。从那以后，在有 index 的 bundle 里，有 4 个页面没有 index 条目就进入了主分支，其中 3 个在一分钟内得到修复。词表以外的类型名从未进入主分支，所以无法统计。在我们保留的两天测试日志里，检查工具报告的 30 次失败中有 29 次是指纹漂移，每条消息都附带了要运行的命令。

我们还尝试在一次小测试中重现这些错误，但没能重现。我们让一个智能体往一个小 bundle 里添加一份取代旧决定的决策记录，以及一个操作指南页面。这个 bundle 里有一个从错误基准目录写的旧示例。六种设置各运行五次：任务里是否点名规则文件，再分别配上不用检查工具、用只指出问题的检查工具、用打印出那一行的检查工具。30 次运行中，没有漏写 index 条目，没有词表以外的类型，也没有从错误基准目录写的路径。智能体照着旁边页面的形态来写。所以这个测试没法比较打印那一行和只指出问题有什么差别。我们的错误发生在把旧记录迁移成新形态的时候，那时旁边的示例都是旧的。你的数字可能不同。
