---
type: Pitfall
title: 链接不是依赖
description: 当我们把页面之间的每个链接都当作过时依赖时，链接带来的警告数量是基线的约 14 倍，召回率只提高了 2.6 个百分点。链接留给阅读用，依赖另行声明。
tags: [links, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/links-are-not-dependencies.md
x-okfbp-source-sha256: "61ef47f38be006bc258f36f6f6b5b7db556b94c34d668a650363e5f5e1b9787c"
---

# 链接不是依赖

链接告诉读者下一步去哪里。它并没有告诉工具：目标一变，链接它的页面就过时了。当我们让链接承担过时检测的职责时，链接带来的警告是没有链接时的约 14 倍，而几乎没有多发现任何新问题。

## 发生了什么

我们想做一个过时检测器：当页面所描述的文件发生变化时，把这个页面标记出来，直到有人编辑它。我们回放了约五个月的历史 (约 2,200 次提交，约 220 个页面)，在两种条件下测试它。

- **忽略链接**。页面只依赖其正文中出现了真实路径的仓库文件：脚本、配置等。其他页面不计入。
- **把链接当作依赖**。同上，另外把对其他页面的每次提及都变成链接，并沿着链接传递地追踪依赖。如果页面 A 链接到页面 B，而 B 之下的某个文件改变了，A 也会被标记。

一条警告是一个时段：从某个依赖变化的那次提交，到页面再次被编辑为止。基准真相是约 1,400 个配对：依赖发生了变化，并且在 14 天内，页面在一次单独的提交中被修正，而该提交删除的行里写到了这个依赖。

![沿着链接追踪，警告数量增加到基线的约 14 倍，召回率只从 54.2% 提高到 56.8%。](links-are-not-dependencies.svg)

| | 忽略链接 | 把链接当作依赖 |
|---|---|---|
| 召回率 (依赖变化时被标记的配对比例) | 54.2% | 56.8% |
| 发出的警告 | 约 1,900 | 约 1,900 + 约 26,000 |

多出来的警告是通过枢纽页面传来的。有少数页面被许多其他页面链接 (概览页面和被广泛使用的操作指南页面)，它们经常改动，而每个链接到它们的页面都继承了每一次改动。

基线本身也并不安静。我们随机读了 40 条基线警告，其中 4 条 (10%) 指向的文字已经变得错误或不完整。把这个比例乘以 14，有用的警告就会被淹没。

## 我们做了什么

我们让链接留给读者使用，并在另一个地方声明依赖。

规范给我们留出了这样做的余地。链接“断言一种无类型的、有方向的关系”([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。它说明一个页面指向另一个页面，但不说明原因。bundle graph 由链接加路径字段构成 (OKF v0.3 §6.4)；`sources` 就是其中一个路径字段 (OKF v0.3 §5.1、§6.2)。当页面复述某个文件时，我们使用 `sources`：

```yaml
---
type: Design Record
title: Job runner limits
description: How many jobs each runner takes, and where that number is set.
sources:
  - id: runner-config
    resource: https://git.example.com/acme/ops/blob/main/config/runner.yaml
---

The runner takes four jobs at a time. See [How jobs are queued](../concepts/job-queue.md) for the order.
```

指向 `job-queue.md` 的链接仍然只是链接。只有 `runner.yaml` 才会让这个页面过时。bundle 之外的来源要写成完整的 URL：解析后落在 bundle 根目录之外的值属于外部值，消费者不得把它当作本地文件来读 (OKF v0.3 §6)。

检测器遵循同样的划分：

```text
for page in bundle:
    deps = declared_sources(page) or file_paths_in_body(page)
    # pages reached by links are not added to deps
    base = last_commit_that_edited(page)
    for dep in deps:
        if changed_since(dep, base):
            warn(page, dep)
```

当一份文档确实依赖另一份文档时，我们的可追溯性工具把它记录为扩展键中带类型的链接，而不是正文链接。参见[每个关系只写一次，从下游指向上游，反向由工具计算](write-links-in-one-direction.md)。

## 代价，以及何时不要这样做

- 你放弃了链接本可以带来的 2.6 个百分点的召回率。
- 必须有人写 `sources`，或者让检测器从正文里读出文件路径。只用文件名提及的路径 (`runner.yaml`，不带目录) 会被漏掉：在我们的回放中约有 120 个配对。
- 如果你的页面是对所链接页面的简短摘要，目标页面的改动可能确实会让它们失效。请显式声明这少数几个依赖，而不要为整个 bundle 打开链接传播。

## 我们怎么知道

证据等级是 measured：在我们自己的历史上测了一次，对约五个月内约 2,200 次提交、约 220 个页面做了一次回放，对照约 1,400 个基准真相配对。当时这些页面遵循的是 OKF v0.2。10% 的精确率来自对 40 条警告的抽样阅读。

你得到的倍数取决于你有多少枢纽页面，以及它们改动得多频繁。没有枢纽的 bundle，增幅可能小得多。方向应该是一致的：通过无类型链接做传递传播，增加警告的速度快于增加真正例的速度。
