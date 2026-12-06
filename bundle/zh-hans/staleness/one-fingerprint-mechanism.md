---
type: Pitfall
title: "两套指纹机制最终做着同一份工作"
description: "我们的设计页面带有它们所描述的配置文件的哈希，而我们随后采用的可追溯性工具为同一目的保存了自己的代码指纹。几天之内，我们就有了两种说“这个页面落后了”的方式，于是我们把页面迁到该工具里，只保留一套。"
tags: [staleness, fingerprints, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/one-fingerprint-mechanism.md
x-okfbp-source-sha256: "2271e0a4cd7d90c3ef4e9bdb3a936f2a3b4ae85ba3d6c295b0de7323522550b2"
---

# 两套指纹机制最终做着同一份工作

如果你的仓库里有两套机制都在回答“这个文档是否落后于它所描述的内容？”，你就得同时维护两者、同时 stamp 两者、同时解释两者。在第二套机制蔓延之前，先选定一套。

## 发生了什么

我们有一个小型的设计页面 bundle，约 16 个页面，描述我们的服务是怎样配置的。每个页面在一个扩展键里带着它所依据的配置文件的哈希。当某个配置文件变化、哈希不再匹配时，测试套件就失败，合并也随之停下，直到有人重新读过页面并记录下新的哈希。

几天之后，我们为代码文档采用了一个可追溯性工具。它同样在每个文档的 frontmatter 里记录该文档所描述代码的指纹，并在代码变化时报告漂移。这是同一份工作。哈希方案上线大约三天后，我们发现自己手里有：

- frontmatter 里两个位置上的两种指纹，
- 两条用来记录“我重读过，它仍然正确”的命令，
- 同一类问题的两条失败消息，措辞还不一样。

## 我们做了什么

我们把这 16 个设计页面作为文档节点迁进了可追溯性工具，正文文字没有改动。frontmatter 从我们自己的哈希，换成了该工具的指纹：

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

我们保留了人和智能体已经在用的入口。检查命令仍然会在配置文件变化而其页面没有跟上时失败，只是现在它在内部读取的是该工具的指纹。记录“已重读页面”的命令也没变。变的只是存储格式，换成了该工具的短哈希。

如果该工具无法运行、读不了它的结果，或者检测被关掉了，检查就不会把页面当作最新的。它会拦下合并 (参见[检查工具无法运行时，结果不能是“通过”](../checks/checkers-must-fail-closed.md))。

我们否决了一个替代方案。该工具有一种架构文档类型，但这种类型期望链接到上游的需求和集成测试。我们的设计页面两者都没有，所以每个页面都会永久显示好几条警告，而让它们安静下来的唯一办法，就是为了检查而去写上游文档。

## 代价，以及何时两套也可以

这次迁移涉及 16 个页面、检查内部的一处改动，以及指纹格式的变化。它还把设计页面与该工具的版本绑在了一起：如果某个发布版本改变了指纹的计算方式，就必须等到页面迁移完才能采用 (参见[只有在新版本通过你自己的 bundle 时才采用新工具版本](../versions/gate-upgrades-on-your-own-bundle.md))。

如果两套机制回答的是不同的问题，两套也没问题。一个每周发出警告的、基于历史的过时检测器 (参见[过时可以从历史推出，而不必在 frontmatter 里放哈希](staleness-from-history.md))，和一个为少数设计页面阻断合并的指纹，是在以不同的力度做不同的工作，我们两者都保留了。问题在于，用两套机制、以同样的力度，为同样的页面回答同一个问题。

在你给 frontmatter 添加哈希或指纹之前，先列出目前已有哪些东西在为这些页面回答“这个页面落后了吗？”。如何构建指纹本身，见[对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md)。

## 我们怎么知道

这是 `experienced`。它发生过一次，涉及约 16 个页面这一组，并且在几天之内就被发现。我们没有测量两者并存会花多少代价。
