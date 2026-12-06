---
type: Practice
title: 改动结构时，在同一次变更里写好更新日志
description: log.md 里每次结构变更写一行散文，放在日期标题下，最新的在前，而且这一行要写在变更本身里。我们把这一步放在变更清单的最后，并用检查拒绝带 frontmatter 的文件和顺序错误的标题。
tags: [log, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/write-the-log-in-the-same-change.md
x-okfbp-source-sha256: "1f82d3108e50a9e593f45da8187a88798f5a581561e805bcfaf8314b7b74c398"
---

# 改动结构时，在同一次变更里写好更新日志

有了 `log.md`，读者不用翻版本控制的历史，就能知道 bundle 里什么时候改了什么。我们每次结构变更写一行，而且就写在做这次变更的同一次变更里。这是我们定下并遵守的规则，效果没有测量过。

## 规范的规定

`log.md` 与 `index.md` 一样是保留名称：生产者不得把它用作概念，消费者也不得把它当作概念 (OKF v0.3 §3.1)。它可以放在 bundle 的任何一层，必须使用 `## YYYY-MM-DD` 形式的日期标题，最新的日期在最上面。条目用散文书写；每条以 `**Update**` 这样的粗体词开头，是一种约定俗成的写法。`log.md` 不带 frontmatter (OKF v0.3 §9)。

## 我们的做法

我们为设计页面的 bundle 维护一份更新日志，这些页面描述我们的系统是怎样搭起来的。每个条目一行，以 `**Update**`、`**Fix**` 或 `**Remove**` 开头，说明改了什么、影响了哪些页面。这份更新日志已经积累了约 270 条。

```markdown
## YYYY-MM-DD

* **Update** Moved session storage from the database to the cache; the session page now lists the cache as a dependency.
* **Fix** The backup page gave the wrong retention period; it is 14 days, not 30.

## YYYY-MM-DD

* **Remove** Deleted the legacy export job. Its page stays at the old path with status deprecated and points to its replacement.
```

最后一个条目遵循了[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)的另一条规则：删除或移动概念时，要在旧路径留下一个简短的已弃用概念 (OKF v0.3 §5.4)。更新日志里的这一行说明了这个占位页为什么存在。

写更新日志是我们结构变更清单的最后一项：更新页面、刷新页面的指纹、在更新日志里加一行。这一行本身没有检查，但它与刷新指纹一起完成。页面与它描述的文件不一致时，测试会失败，逼着写作者刷新指纹。这样，有强制的那一步就会提醒写作者完成没有强制的那一步。

格式由我们自己写的检查工具强制执行：

```text
design/log.md: log.md cannot have frontmatter (OKF v0.3 §9)
design/log.md: headings must be YYYY-MM-DD dates, newest first (OKF v0.3 §9)
```

这项检查只看标题，发现不了写在第一个标题之上的条目，而这些条目根本没有日期。我们就发现过 17 行这样的内容；参见[我们的更新日志里，五分之一的行记录的是“没有变化”](log-noise.md)。

## 为什么要在同一次变更里写

道理很简单。做变更的人，是当时唯一知道改了什么、为什么改的人。事后再写，只能凭记忆或看 diff，而 diff 只说明改了什么，不说明为什么。在同一次变更里写，这一行也会落在变更合入当天的日期标题下，标题上的日期就是准确的。

## 代价与不适用的场景

每次结构变更写一行。机械性的变更一多，代价就会上升。在我们的更新日志里，约每五行就有一行记录的是指纹刷新，内容并无变化；参见[我们的更新日志里，五分之一的行记录的是“没有变化”](log-noise.md)。

如果 bundle 的每个读者都能看到版本控制历史，而且确实会去看，你也许不需要更新日志。规范允许 bundle 以 tar 或 zip 归档的形式分发，或者作为更大仓库的子目录存在 (OKF v0.3 §3)。这些情况下，历史不一定会随 bundle 一起分发，读者手里就只有更新日志。

## 证据

证据等级：推论 (`reasoned`)。我们定下这条规则，做了格式检查，并按规则写了约 270 条。我们没有测量读者多久用一次更新日志，也没有测量在同一次变更里写的条目是否比事后补写的更准确。
