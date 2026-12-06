---
type: Pitfall
title: "两套指纹机制最后做的是同一件事"
description: "我们的设计页面里存着所描述配置文件的哈希，而约三天后引入的可追溯性工具为同一目的又保存了自己的代码指纹。这样，“这个页面落后了”就有了两种说法，于是我们在一小时之内把 17 个页面中的 16 个迁进了该工具。"
tags: [staleness, fingerprints, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/one-fingerprint-mechanism.md
x-okfbp-source-sha256: "eaa21149df3b769447bee2625ce988fc742b8bb2be5aef03880c7d0cba442612"
---

# 两套指纹机制最后做的是同一件事

如果仓库里有两套机制都在回答“这份文档是否落后于它所描述的内容？”，你就得同时维护两套、两套都要重新记录指纹、两套都要向人解释。在第二套铺开之前，先选定一套。

## 经过

我们有一个小型 bundle，约 16 个设计页面，描述我们的服务如何配置。每个页面都在扩展键里存着其依据的配置文件的哈希。某个配置文件变化、哈希对不上时，测试套件就会失败，合并也随之停下，直到有人重读页面并记下新的哈希。

几天后，我们为代码文档引入了一个可追溯性工具。它同样在每份文档的 frontmatter 里记录所描述代码的指纹，并在代码变化时报告漂移。两者做的是同一件事。哈希方案上线约三天后，我们发现手上有：

- frontmatter 里两个位置的两种指纹，
- 两条用来记录“我重读过，它仍然正确”的命令，
- 同一类问题的两条失败消息，措辞还不一样。

## 我们的做法

我们把这 16 个设计页面作为文档节点迁进可追溯性工具，正文没有改动。frontmatter 里我们自己的哈希换成了该工具的指纹：

```yaml
# before: our own hash in an extension key
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged, and which files configure them.
sources:
  - id: queue-config
    resource: ../../deploy/queue.yaml
x-acme-sha256: "e3b0c44298fc1c14"
---
```

```yaml
# after: one fingerprint, owned by the traceability tool
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged, and which files configure them.
x-acme-id: queue-layout
x-acme-fingerprint: "sha256:5d1c09a7e2b4f318"
---
```

人和智能体已经在用的入口保持不变。配置文件变化而对应页面没有跟上时，检查命令照样失败，只是内部改为读取该工具的指纹。记录“已重读页面”的命令也没变。变的只是存储格式，换成了该工具的短哈希。

如果该工具无法运行、结果读不出来，或者检测被关掉，检查都不会把页面当作最新，而是拦下合并 (参见[检查工具无法运行时，结果不能是“通过”](../checks/checkers-must-fail-closed.md))。

我们否决过一个替代方案。该工具有一种架构文档类型，但这种类型要求链接到上游的需求和集成测试。我们的设计页面两样都没有，每个页面都会一直挂着好几条警告；要消掉它们，唯一的办法是为了应付检查去写上游文档。

## 代价与两套并存也无妨的场景

这次迁移涉及 16 个页面、检查内部的一处改动和指纹格式的变化。而且迁移并不彻底：还有一个页面 (一份检查清单) 也带着旧哈希，当时没有迁移。两周后，它仍然是旧哈希，检查也仍然要读两种格式。打算淘汰的第二套机制，往往会为了最后几个使用者留下来。迁移还让设计页面与该工具的版本绑在了一起：如果某个版本改变了指纹的计算方式，必须先迁移页面，才能升级到该版本 (参见[工具新版本在你的 bundle 上通过检查后再采用](../versions/gate-upgrades-on-your-own-bundle.md))。

如果两套机制回答的是不同的问题，两套并存也没有问题。基于历史、每周发警告的过时检测器 (参见[可以用版本历史检测过时，不必在 frontmatter 里存哈希](staleness-from-history.md))，和只为少数设计页面阻断合并的指纹，以不同的力度做着不同的事，我们两套都保留了。问题出在用两套机制、以同样的力度、为同一批页面回答同一个问题。

给 frontmatter 加哈希或指纹之前，先列出现在已经有哪些机制在为这些页面回答“这个页面落后了吗？”。指纹本身怎么计算，见[对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md)。

## 证据

证据等级：亲历 (`experienced`)。这件事发生过一次，涉及约 16 个页面。我们没有测量两套并存会带来多大开销。

以下部分是从提交历史测得的：哈希方案运行了 2.7 天之后，可追溯性工具才进入仓库；工具进来 36 分钟后，页面就迁了过去，所以两套机制在主分支上并存的时间远不到一小时。迁移前一刻，有 17 个页面带着旧哈希；16 个迁了过去，1 个留了下来。在那 2.7 天里，主分支上约五分之一的提交 (约 430 个中的约 90 个) 改到了设计页面。本页的核心主张，即同一件事用两套机制就得两套都维护，仍然是亲历，不是测量结果。
