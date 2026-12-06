---
type: Pitfall
title: 链接不是依赖
description: 把页面之间的每个链接都当作过时依赖后，链接带来的警告是基线的约 14 倍，召回率只提高了 2.6 个百分点。链接只用于阅读，依赖另行声明。
tags: [links, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/links-are-not-dependencies.md
x-okfbp-source-sha256: "61ef47f38be006bc258f36f6f6b5b7db556b94c34d668a650363e5f5e1b9787c"
---

# 链接不是依赖

链接告诉读者接下来去哪里看，但并不意味着目标一变，链接它的页面就过时了。我们让链接参与过时检测后，链接带来的警告是不算链接时的约 14 倍，新发现的问题却几乎没有增加。

## 经过

我们想做一个过时检测器：页面所描述的文件一有变化，就标记这个页面，直到有人编辑它为止。为了测试，我们回放了约五个月的历史 (约 2,200 次提交，约 220 个页面)，比较了两种条件。

- **忽略链接**。页面只依赖正文中写出了真实路径的仓库文件，例如脚本、配置等。其他页面不算依赖。
- **把链接当作依赖**。在上一种条件的基础上，把对其他页面的每次提及都改成链接，并沿着链接传递地追踪依赖。如果页面 A 链接到页面 B，而 B 依赖的某个文件变了，A 也会被标记。

一条警告对应一个时间段：从某个依赖发生变化的提交开始，到页面再次被编辑为止。基准真相是约 1,400 个配对，每个配对都满足：依赖发生了变化，并且 14 天内有一次单独的提交修正了页面，而这次提交删除的行里提到了这个依赖。

![沿着链接追踪后，警告增加到基线的约 14 倍，召回率只从 54.2% 提高到 56.8%。](links-are-not-dependencies.svg)

| | 忽略链接 | 把链接当作依赖 |
|---|---|---|
| 召回率 (依赖变化时被标记的配对比例) | 54.2% | 56.8% |
| 发出的警告 | 约 1,900 | 约 1,900 + 约 26,000 |

多出来的警告来自枢纽页面。少数页面被许多页面链接 (概览页面和广泛使用的操作指南页面)，而且经常改动，每一次改动都会传给所有链接到它们的页面。

基线本身也不安静。我们随机抽读了 40 条基线警告，其中 4 条 (10%) 指向的文字确实已经错误或不完整。有用的警告本来就只占这么一点，警告总数再增加到 14 倍，它们就被淹没了。

## 我们的做法

链接只留给读者用，依赖在别处声明。

规范为这种做法留了余地。按规范，链接“断言一种无类型的、有方向的关系”([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))，只说明一个页面指向另一个页面，不说明原因。bundle graph 由链接和路径字段构成 (OKF v0.3 §6.4)，`sources` 就是路径字段之一 (OKF v0.3 §5.1、§6.2)。页面复述某个文件的内容时，我们用 `sources` 声明：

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

指向 `job-queue.md` 的链接仍然只是链接，只有 `runner.yaml` 的变化才会让这个页面过时。bundle 之外的来源要写成完整的 URL：解析后落在 bundle 根目录之外的值属于外部值，消费者不得把它当作本地文件读取 (OKF v0.3 §6)。

检测器也按同样的方式划分：

```text
for page in bundle:
    deps = declared_sources(page) or file_paths_in_body(page)
    # pages reached by links are not added to deps
    base = last_commit_that_edited(page)
    for dep in deps:
        if changed_since(dep, base):
            warn(page, dep)
```

如果一份文档确实依赖另一份文档，我们的可追溯性工具会把这种依赖记录为扩展键里的带类型链接，而不是正文链接。见[每个关系只写一次，从下游指向上游，反向由工具计算](write-links-in-one-direction.md)。

## 代价与不适用的场景

- 放弃了链接本可以带来的 2.6 个百分点召回率。
- 必须有人写 `sources`，或者让检测器从正文里读出文件路径。只写文件名、不带目录的提及 (`runner.yaml`) 会被漏掉，在我们的回放中约有 120 个配对因此漏掉。
- 如果某些页面只是对所链接页面的简短摘要，目标页面一改，它们可能真的会失效。这少数几个依赖要显式声明，不要为整个 bundle 打开链接传播。

## 证据

证据等级：实测 (`measured`)。在我们自己的历史上测了一次：对约五个月内约 2,200 次提交、约 220 个页面做了一次回放，对照约 1,400 个基准真相配对。当时这些页面遵循的是 OKF v0.2。10% 的精确率来自对 40 条警告的抽样阅读。

你得到的倍数取决于枢纽页面有多少、改动有多频繁。没有枢纽页面的 bundle，增幅可能小得多。但趋势应该不变：沿无类型链接做传递传播，警告增加的速度会快于真正例增加的速度。
