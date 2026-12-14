---
type: Concept
title: 借助 OKF 的 type、frontmatter 和 x- 键，可追溯性工具得以检查、追溯和复查文档
description: 我们的可追溯性工具把文档种类、带类型的关系和指纹存放在 OKF 的 frontmatter 和 x- 键中，并据此按种类检查文档、发出复查请求；在一次回放中，需要的 305 次复查全部发出。去掉三者中的任何一项，匹配工作就会停止。关系类型、检查和过时规则都是这个工具自己定的。
tags: [adoption, traceability, tools, extensions]
x-okfbp-nav-title: "工具能用 OKF 做什么"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-tools-can-do-with-okf.md
x-okfbp-source-sha256: "5e0556e43d48dfa572fd6bf003dabc7d3bdaa8bab421778bf1dd2ec5835e0916"
---

# 借助 OKF 的 type、frontmatter 和 x- 键，可追溯性工具得以检查、追溯和复查文档

我们的可追溯性工具把需要、需求、设计、测试设计、代码和测试结果关联起来，并告诉你一处改动会波及哪些地方。它的每一项功能都建立在[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)的某个部分之上，而不运行这个工具的人照样能读懂这些文件。

本页的证据等级是实测 (`measured`)：我们从一个小型项目 bundle 的副本中逐一去掉各个部分，统计工具还能做什么。其他数字出自文中链接的各页，各页有各自的证据等级。你的数字可能不同。

![OKF 规范中的七个部分，各自让可追溯性工具承担一项工作，从按文档种类适用规则，到逐份文档迁移。](what-tools-can-do-with-okf.svg)

## 规范的每个部分让工具做什么

| 规范中的部分 | 工具用它做什么 | 实际情况 |
|---|---|---|
| `type` 让文件成为概念 (OKF v0.3 §3.2、§4.1) | 按各类文档自己的规则检查 | 一个新 bundle 收到 54 条警告：还没有一条需求有测试设计 |
| frontmatter 是 YAML 映射 (§4) | 读取带类型的关系，计算影响清单和覆盖率 | 在一次回放中，需要的 305 次复查全部发出，没有多余的 |
| `x-` 键留给生产者 (§4.1) | 存放页面、代码和测试的指纹 | 在两个仓库中，分别有 69% 和 70% 的文档改动没有改变指纹 |
| 正文链接在 bundle 内部解析 (§6、§6.4) | 把带类型的关系以普通链接写进正文 | 五个通用工具在没有这些链接时找到 3 个关系中的 0 个，有了之后找到 3 个 |
| `index.md` 的每一行带描述 (§8、§8.1) | 按 type 分组，重建每个目录的 index | 一次批量提交之后的重建涉及 83 份文档 |
| `generated` 和 `verified` 给出信任层级 (§5.2、§5.3) | 计算层级，但从不存储 | 约两周内，评审有 40 次成了历史 |
| `okf_version`，再加一个记录工具自身结构的 `x-` 键 (§8.1、§4.1) | 只迁移仍是旧结构的文档 | 一次迁移列出了约 650 份文档中的约 160 份 |

## 由 `type` 决定适用哪些规则

规范只要求 `type`，取值不作限定 (OKF v0.3 §3.2、§4.1)。这个工具固定了自己的一套 type，每条规则都针对这些 type 来写：

```text
requirement-refines-need      error   Requirement --refines--> Need
requirement-has-system-test   error   Requirement <--verifies-- System Test Design
```

需求有覆盖的义务，决策记录没有。在一个有 84 份文档的新 bundle 中，54 条需求都还没有测试设计，所以检查工具给出了 54 条警告 ([从零开始一个 bundle](starting-from-nothing.md))。

## YAML frontmatter 让关系成为数据

frontmatter 是 YAML 映射 (OKF v0.3 §4)，所以关系就是程序可以读取的值。每个关系只写一次，写在下游的页面上 ([链接只写一个方向](../links/write-links-in-one-direction.md))：

```yaml
x-acme-relations:
  - type: refines
    target: ARCH-0003
    checked_fingerprint: 9c1d0e7a2b4f6a10
```

工具据此算出反方向的关系、影响清单 (一个改动过的文件会波及哪些文档和测试) 以及覆盖率表。在三个项目的真实历史中取约 220 个时间点回放，约 13,000 个指向代码、来源和测试的引用里，没有漏掉一处改动，也没有多报一处。在工具自身文档的约 400 次编辑中，需要的 305 次复查全部发出。

## 只有工具需要的东西放在 `x-` 键里

今后的版本不会定义 `x-` 键，消费者不得拒绝它们，生产者必须保留它们 (OKF v0.3 §4.1、§11)。这个工具在这里放了几十个键，例如某份文档负责的代码路径、它的测试以及各种指纹。参见[工具的值放在规范后来版本定义的普通键下，验证器 4 次中 4 次发出警告，放在 x- 键下则 4 次中 0 次；约 620 个非 OKF 的 frontmatter 块里没有这样的键](../extensions/keep-tool-data-in-extension-keys.md)。

```yaml
x-acme-paths: [src/retry/]
x-acme-fingerprint: 4c7d0e9a12b3f655
```

指纹覆盖 `type`、`title`、`description` 和规范化后的正文。在两个仓库的约 8,700 次和约 7,200 次文档改动中，分别有 69% 和 70% 没有改变指纹 ([对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md))。

## 正文链接把关系带给其他所有读者

通用工具根据正文链接和具名的路径字段构建关系图，不读 `x-` 键 (OKF v0.3 §6.2、§6.4)。所以这个工具把同样的关系写在正文末尾的两个标记之间，并且不把这一块算进指纹：

```markdown
<!-- acme-generated-links: start -->
- Refines: [ARCH-0003 Job processing](../architecture/ARCH-0003.md)
<!-- acme-generated-links: end -->
```

关系只存在 `x-` 键里时，五个通用工具在 3 个关系中一个也没找到；加上这一块之后，3 个都找到了。能搜索的智能体两种情况下都答对了，因为 ID 是普通文本 ([通用工具会忽略你的扩展键](../limits/generic-tools-ignore-your-extensions.md))。

## 由工具重建 `index.md`

index 的行采用 `* [Title](url) - description` 的形式；生产者重新生成根 index 时，必须保留它的 frontmatter (OKF v0.3 §8、§8.1)。这个工具根据文档写出每个目录的 index，每种 type 一个标题：

```markdown
# Design

* [DES-0012 Retry queue](DES-0012-retry-queue.md) - Failed jobs wait in a queue and are retried with a growing delay.
```

在一个新 bundle 中，有一次批量提交跳过了重建，主分支上的检查因此失败；随后的重建涉及 83 份文档，占这个 bundle 文档改动的 41.3% ([从零开始一个 bundle](starting-from-nothing.md))。

## 信任层级由 `generated` 和 `verified` 得出

只有时间不早于 `generated.at` 的 `verified` 事件才算数。有当前有效的 `human:` 事件，页面就是 human-reviewed；有其他当前有效的事件，就是 machine-confirmed；一个也没有，就是 unverified (OKF v0.3 §5.2、§5.3、§7)：

```yaml
generated: { by: team:acme, at: "…" }
verified:
  - { by: "human:docs-lead", at: "…" }   # older than generated.at, so history
```

每次有实质性的编辑，工具都会更新 `generated.at`，需要时再计算层级。结合 `status` (§5.4)，违反规则的 `draft` 页面得到警告，`stable` 页面则得到错误 ([三个状态值](../trust/three-status-values.md))。在工具自身的文档上，约两周内评审有 40 次成了历史 ([智能体重写页面后，人工评审就成了历史](../trust/ai-edits-demote-human-review.md))。

## 两个版本号

根 index 声明 `okf_version` (OKF v0.3 §8.1)，而在 1.0 之前，次版本也可能带来不兼容变更 (§12)。工具创建 bundle 时写入 `okf_version`。另外，每份文档都在一个 `x-` 键里记录工具自身的结构版本，这样升级时只迁移仍是旧结构的文档：

```yaml
x-acme-shape-version: "3"
```

在 24 个可追溯性 bundle 中，有 23 个的文档带有 2 到 94 种不同的版本值。有一次迁移，检查列出了工具约 650 份文档中的约 160 份 ([给每份文档记录它的结构版本](../extensions/version-your-document-shape.md))。

## 去掉一个部分，对应的工作就停下

我们复制了一个有 33 份文档的项目 bundle，每次从所有文档中去掉一个部分，然后统计工具做了什么。每次运行两遍，输出都相同。

| 从所有文档中去掉的部分 | 工具认得的文档 | 规则的适用对象 | 一处改动波及的文档和测试 | 改动全部 33 份文档后的复查 |
|---|---|---|---|---|
| 不去掉 | 33 | 50 | 21 | 27 |
| `type` | 0 | 0 | 无结果 | 0 |
| `x-` 键里的关系 | 33 | 50 | 0 | 0 |
| `x-` 键里的指纹 | 33 | 50 | 21 | 0 |
| 整个 frontmatter | 0 | 0 | 无结果 | 0 |

没有 `type` 时，即使 ID 键还在，工具也不把文件算作文档。没有关系键时，尽管正文仍以链接的形式列着同样的关系，工具也找不到任何波及范围。没有指纹时，工具把全部 33 份文档和约 70 个链接都标为未检查，再也挑不出改动波及的那 27 份。

## 在 OKF 之前，我们用的是自己的格式

起初，我们把这些信息存放在一种自定义的 YAML 格式里，用自己写的代码检查。后来发现想要的东西在 OKF 里都能做到，于是迁了过来。用自己的格式，每一个读取它的程序都得自己写；而能读 Markdown 和 YAML 的东西，都能读 OKF bundle。工具自身的需求用一句话写明了理由：文档遵循 OKF，是为了和为其他目的编写的文档共用一种格式。我们没有保留旧格式时期的任何统计，所以本页不对两者作比较。

## 规范没有给工具的东西

- **关系类型**。链接没有类型 (OKF v0.3 §2)，带类型的关系被推迟了 (§12.2)。工具的四种关系类型是它自己定的，而且官方验证器不会报告 `x-` 键里损坏的路径。
- **过时**。没有存放内容哈希的标准键 (§4.1、§5)。指纹和复查是工具自己的工作。
- **规则**。规范只要求 `type`。工具的检查工具运行 130 多项检查，没有一项来自规范；符合性 (§11) 只是底线。
- **更好的检测或回答**。在我们的测试中，把文档改成 OKF 形态，既没有改善过时检测，也没有提高 LLM 回答的准确率 ([收益与代价](benefits-and-costs.md))。

还有哪些事留给你决定，见[规范留给你的事项](what-the-spec-leaves-to-you.md)。如果上面这些部分你一个都用不上，请读[何时不该使用 OKF](when-not-to-use-okf.md)。

## 证据

就标题而言，本页的证据等级是实测 (`measured`)。我们从一个有 33 份文档的 bundle 的副本中，分别去掉 `type`、关系键、指纹或整个 frontmatter。我们统计了工具认得的文档、规则的适用对象、从两个顶层需要出发的波及范围，以及改动每份文档后的复查。每去掉一项，对应的工作都降到零。这只是一个工具、一个 bundle；别的工具可能读的是别的键。

第一张表中规范各部分与工具功能的对应关系，来自阅读工具的文档、配置和代码；其他数字来自文中链接的页面。回放结果来自工具自己对一次运行的记录，那是在工具早期做的，我们没有重新运行。回放只能检测到被某份文档引用的文件的改动 (改动代码的 221 次提交中，有 12 次没有改到任何被引用的文件)；其中文档的部分只覆盖工具自身的文档，由一个团队编写。我们没有统计：缺了规范的这些部分，团队得到的会不会更少；人们多常使用影响清单；以及旧格式的任何情况。
