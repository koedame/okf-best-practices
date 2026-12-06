---
type: Practice
title: 决策被取代时，保留旧记录并标记
description: 删除或改写旧的决策记录，当时的决策思路就丢了。应当保留旧记录：整份被取代时，把 status 设为 deprecated 并加上 superseded_by；只有一部分被取代时，用一行写明哪些部分仍然有效。
tags: [decisions, status, lifecycle, people]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/supersede-dont-delete.md
x-okfbp-source-sha256: "4df1e6d1473749643374084c84ab414120431dab6325e9fbe6f28eed161e4bad"
---

# 决策被取代时，保留旧记录并标记

新的决策不会让旧的决策消失。人和智能体仍会通过链接、搜索和历史记录找到旧记录，他们需要一眼看出这份记录已经失效，以及该去哪里看新的。我们保留每一份被取代的决策记录，用规范定义的 `status` 和 `superseded_by` 标记，再用一行说明哪些内容仍然有效。

## 经过

我们约 220 份决策记录中，现在有 14 份标为已弃用，另有 6 份用一行说明自己只有一部分被取代。下面两个例子发生在同一段时间 (前后几周)，分别对应这两种形式。

**部分取代**。一份旧记录里有六项决策，第一项是“不把我们的文档迁移到 OKF”。不到一周，新记录推翻了这一项；其余五项讲的是如何检测过时，仍然有效。如果删掉旧记录，或者把它整体标为已弃用，这五项仍然有效的决策就看不到了。

**整体取代**。一份记录规定，某项检查要阻止工作会话结束；几天后，另一份记录取代了它，改为由同一项检查发出通知 (参见[先用工具展示问题，再考虑用它拦下工作](visibility-over-enforcement.md))。旧记录里已经没有任何内容适用。

## 我们的做法

### 整份记录被取代：deprecated 和 superseded_by

规范为 `status` 规定了三个值：`draft`、`stable` 和 `deprecated`；`superseded_by` 写一个路径，指向取代这个已弃用概念的概念 (OKF v0.3 §5.4)。我们在旧记录上同时设置这两个字段，正文不动。

```yaml
---
type: Decision
title: "Block the end of a session until documents and code agree"
description: Replaced. The end-of-session check now notifies instead of blocking.
status: deprecated
superseded_by: 0058-warn-at-session-end.md
---
```

`superseded_by` 是路径字段。不以 `/` 开头的路径，相对于所在文件的目录解析；以 `/` 开头的路径，相对于 bundle 根目录解析 (OKF v0.3 §6、§6.2)。请写成相对于旧记录的路径。我们起初写的是相对于仓库根目录的路径，两种形式都不符合；官方验证器对其中十个给出了警告，还有一个指向不存在的文件。参见 [superseded_by 需要 bundle 内的路径](../links/superseded-by-needs-bundle-paths.md)。

### 记录的一部分被取代：写明哪些仍然有效

`status` 描述的是整个概念，无法表达“决策 1 被取代，决策 2 到 6 仍然有效”。这时我们没有把旧记录标为已弃用，而是在 status 一节的开头加一行说明，并同步修改 `description`，让 index 里也能看出这一点：

```markdown
## Status

Accepted. Decision 1 (do not move documents to OKF) is replaced by
[0047 Adopt OKF for documents](0047-adopt-the-format.md). Decisions 2 to 6 still stand.
```

新记录则在自己的 status 一节里写明，它取代的是旧记录的哪一项决策。

### 移动或删除概念

这个思路适用于所有概念，不限于决策。按照规范，移动或删除概念时，要在原路径留下一个简短的 deprecated 概念 (OKF v0.3 §5.4)。这样，指向原路径的链接仍然能打开一个页面，说明发生了什么。

测试记录也遵循同样的思路。在一个带实体设备的项目中，有一项修复本意是让设备在网络上更容易被找到，但在设备上做的前后对比测试没有显示任何改善。这次运行记为失败，保留了下来。原因写了下来，修复撤掉了，下一个版本通过的那次运行就记在失败的那次旁边。任何人读这些测试记录，都能看到试过什么、为什么失败、换成了什么。见[实体设备上的每个测试，都要分别记录由谁准备、运行和判定](../trust/record-who-judged-a-physical-test.md)。

## 为什么不删除

- **决策思路仍然可读**。旧记录写明了做决定时已知什么、假定了什么。如果它还列出了没有验证的内容，读者就能看出后来是哪项假设落空了 (参见[给每份决策记录加一节“没有验证的内容”](write-down-what-you-did-not-verify.md))。
- **链接不会失效**。其他页面、提交信息和议题都按编号引用旧记录。约 100 个其他文件和 27 条提交信息都按编号引用了我们那 14 份已弃用的记录。如果删掉它们，这些引用就全都指向不存在的东西了。
- **读者可以过滤**。消费者不认识的 status 值不会被当作 stable，而 `deprecated` 会把概念排除在当前知识之外 (OKF v0.3 §5.4)。遵循 `status` 的智能体会跳过旧记录，除非有人问起历史。

## 代价与不适用的场景

- **文件变多**。被取代的记录会在 index 里越积越多。它们的 description 应当以“Replaced”开头，方便浏览 index 的读者跳过。
- **部分取代要格外留意**。那一行说明很容易忘写，检查工具也无法验证。应当把它放进新决策的评审里一起看。
- **标记很容易漏掉**。我们有些整份退役的记录，只在 status 一节里写了一句，没有 `status` 键，所以按 `status` 过滤的工具仍把它们当作当前有效。决策记录以外的情况更糟：采用这种格式以来，我们删掉了大约十个其他概念 (例如已退役机器的设计文档及其测试)，都没有在原路径留下 deprecated 页面。
- **草稿不适用**。从未被采纳的记录可以直接删除或改写，因为没有人依赖过它。

## 证据

证据等级：亲历 (`experienced`)，附有计数。两种形式我们都用过。在约 220 份决策记录中，14 份标为 `status: deprecated`，其中 12 份的 `superseded_by` 能解析到存在的文件；没有一份被删除过。上面的引用数，是删除的话会断掉多少引用，不是我们实际看到断掉的。`superseded_by` 的路径错误，是用规范的官方验证器检查我们的 bundle 时发现的：它对十份记录给出了警告，其中一份指向不存在的文件。读者打开旧记录后会不会接着去看新记录，我们没有测量。你的数字可能不同。
