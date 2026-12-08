---
type: Pitfall
title: "两套指纹机制最后做的是同一件事"
description: "我们的设计页面里存着所描述配置文件的哈希；约三天后引入的可追溯性工具，为了同样的目的又存了一份自己的代码指纹。“这个页面落后了”于是有了两种说法，我们在一小时内把 17 个页面中的 16 个迁进了这个工具。"
tags: [staleness, fingerprints, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/one-fingerprint-mechanism.md
x-okfbp-source-sha256: "2af779ca5f81ccb2785067ec9c31a8b0434ca7c089e1e72eb4769c57b90b2e5b"
---

# 两套指纹机制最后做的是同一件事

如果仓库里有两套机制都在回答“这份文档是否落后于它描述的内容？”，你就得两套都维护、两套都重新记录指纹、两套都向人解释。趁第二套还没推广开，先选定一套。

## 经过

我们维护着一个小型 bundle，里面约有 16 个设计页面，描述我们的服务是怎样配置的。每个页面都在一个扩展键里存着它所依据的配置文件的哈希。配置文件一变，哈希对不上，测试套件就失败，合并也跟着停下来，直到有人重读页面、记下新的哈希。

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

人和智能体一直在用的入口，我们没有动。配置文件变了而页面没跟上时，检查命令照样失败，只是内部改成读这个工具的指纹。记录“已重读页面”的命令也没变。变的只有存储格式，换成了这个工具的短哈希。

如果该工具无法运行、结果读不出来，或者检测被关掉，检查都不会把页面当作最新，而是拦下合并 (参见[检查工具无法运行时，结果不能是“通过”](../checks/checkers-must-fail-closed.md))。

我们否决过一个替代方案。该工具有一种架构文档类型，但这种类型要求链接到上游的需求和集成测试。我们的设计页面两样都没有，每个页面都会一直挂着好几条警告；要消掉它们，唯一的办法是为了应付检查去写上游文档。

## 代价与两套并存也无妨的场景

这次迁移动了 16 个页面，改了检查的内部实现，还换了指纹格式。而且迁移得并不彻底：还有一个页面 (一份检查清单) 也带着旧哈希，当时没有迁移。两周后，它仍然是旧哈希，检查也仍然要读两种格式。你打算淘汰的第二套机制，往往会因为最后那几个使用者而一直留着。迁移还让设计页面和这个工具的版本绑在了一起：哪个版本要改指纹的计算方式，就得等页面迁移完才能升级 (参见[工具新版本在你的 bundle 上通过检查后再采用](../versions/gate-upgrades-on-your-own-bundle.md))。

两套机制回答的如果是不同的问题，并存也没关系。基于历史、每周发一次警告的过时检测器 (参见[可以用版本历史检测过时，不必在 frontmatter 里存哈希](staleness-from-history.md))，和只对少数设计页面阻断合并的指纹，做的是不同的事，力度也不同，所以我们两套都留着。出问题的是：同一批页面、同一个问题、同样的力度，却有两套机制。

往 frontmatter 里加哈希或指纹之前，先列一下：对这些页面，现在已经有哪些机制在回答“这个页面落后了吗？”。指纹本身怎么计算，见[对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md)。

## 证据

证据等级：亲历 (`experienced`)。这件事发生过一次，涉及约 16 个页面。我们没有测量两套并存会带来多大开销。

下面这些是从提交历史里测出来的：哈希方案运行了 2.7 天之后，可追溯性工具才进入仓库；工具进来 36 分钟后，页面就迁了过去，所以两套机制在主分支上并存的时间远不到一小时。迁移前一刻，有 17 个页面带着旧哈希；16 个迁了过去，1 个留了下来。在那 2.7 天里，主分支上约五分之一的提交 (约 430 个中的约 90 个) 改到了设计页面。本页的核心主张是“同一件事用两套机制，就得两套都维护”，这一点仍然是亲历，不是测量结果。
