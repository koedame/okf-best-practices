---
type: Practice
title: 在改动结构的同一次变更里写下更新日志的那一行
description: 把 log.md 写成每次结构变更一行的散文，放在按日期分组的标题下，最新的在前，并在变更本身里写下这一行。我们把它放在变更清单的最后，检查会拒绝 frontmatter 和顺序错误的标题。
tags: [log, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/write-the-log-in-the-same-change.md
x-okfbp-source-sha256: "1f82d3108e50a9e593f45da8187a88798f5a581561e805bcfaf8314b7b74c398"
---

# 在改动结构的同一次变更里写下更新日志的那一行

`log.md` 告诉读者 bundle 里改了什么、什么时候改的，读者不必去翻版本控制的历史。每次结构变更我们写一行，并且在做出这次变更的同一次变更里写。这是我们定下并遵守的规则，不是测量过效果的结论。

## 规范怎么说

`log.md` 与 `index.md` 一样是保留名称：生产者不得把它用作概念，消费者不得把它当作概念 (OKF v0.3 §3.1)。它可以出现在 bundle 的任何一层。它必须使用 `## YYYY-MM-DD` 形式的日期标题，最新的日期在最上面。条目是散文；每条以 `**Update**` 这样的粗体词开头是一种约定。`log.md` 不带 frontmatter (OKF v0.3 §9)。

## 我们做了什么

我们为设计页面的 bundle 维护一份更新日志，这些页面描述我们的系统是如何搭建的。每个条目是一行，以 `**Update**`、`**Fix**` 或 `**Remove**` 开头，说明改了什么、影响了哪些页面。这份更新日志积累了约 270 条。

```markdown
## YYYY-MM-DD

* **Update** Moved session storage from the database to the cache; the session page now lists the cache as a dependency.
* **Fix** The backup page gave the wrong retention period; it is 14 days, not 30.

## YYYY-MM-DD

* **Remove** Deleted the legacy export job. Its page stays at the old path with status deprecated and points to its replacement.
```

最后一个条目遵循[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)的另一条规则：删除或移动概念时，在旧路径留下一个简短的已弃用概念 (OKF v0.3 §5.4)。更新日志里的这一行说明这个占位页为什么存在。

这一行是我们结构变更清单的最后一项：更新页面、刷新它们的指纹、在更新日志里加一行。这一行本身不受检查。它与指纹的刷新同时进行，而每当页面与它所描述的文件不一致时，会有一个失败的测试强制刷新指纹，所以被强制执行的那一步会提醒写作者去做没有被强制执行的那一步。

我们编写的一个检查工具强制执行格式：

```text
design/log.md: log.md cannot have frontmatter (OKF v0.3 §9)
design/log.md: headings must be YYYY-MM-DD dates, newest first (OKF v0.3 §9)
```

这项检查只看标题。它注意不到写在第一个标题之上的条目，那些条目根本没有日期。我们发现过 17 行这样的内容；参见[更新日志里的噪声](log-noise.md)。

## 为什么要在同一次变更里写

道理很简单。变更的作者是此刻唯一知道改了什么、为什么改的人。之后再写的这一行，要凭记忆或凭 diff 来写，而 diff 只说明改了什么，不说明为什么。在同一次变更里写，也会把它归到这次变更落地的日期之下，让各个标题保持真实。

## 代价，以及何时不要这样做

每次结构变更一行。当许多变更是机械性的时候，代价会上升。在我们的更新日志里，约每五行有一行记录的是指纹刷新、内容并无变化；参见[更新日志里的噪声](log-noise.md)。

如果 bundle 的每个读者都有版本控制历史并且会去读它，你也许不需要更新日志。规范允许 bundle 以 tar 或 zip 归档的形式流转，或者作为更大仓库的子目录 (OKF v0.3 §3)。在这些形式下，历史可能不会随之流转，读者手里就只有更新日志。

## 我们怎么知道

证据等级是 reasoned。我们定下这条规则，建好格式检查，并按它写了约 270 条。我们没有测量读者使用更新日志的频率，也没有测量在同一次变更里写下的条目是否比事后写的更准确。
