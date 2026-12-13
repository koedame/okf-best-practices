---
type: Practice
title: 停用概念不等于移动概念，要保留它的定义和历史
description: 被要求把一个指标替换成另一个时，LLM 智能体在 6 次运行中 6 次都删除了旧页面。被要求停用它时，智能体保留了正文，但 12 个页面中有 10 个没有设为 status deprecated。读简短占位页的智能体，关于旧定义的四个问题一个也答不出。要保留整个文件，并把 status 设为 deprecated。
tags: [agents, lifecycle, status, deprecation]
x-okfbp-nav-title: "停用不等于移动"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/retiring-is-not-moving.md
x-okfbp-source-sha256: "d8f84acb0d5ed41b083fda292740c1aca3a7ba3c6b0928708668bb63ae7eb996"
---

# 停用概念不等于移动概念，要保留它的定义和历史

概念停用之后，它的文件是唯一还写着旧术语是什么意思、由谁确认过的地方。要保留整个文件，标上 `status: deprecated`，并让 `superseded_by` 指向替代它的概念。简短的占位页留给移动的情况，那时内容在新路径上继续存在。

本页的证据等级是实测 (`measured`)，在一个虚构的 bundle 上用一个 LLM 编程智能体测得。促成本页的那种占位页，我们没有观察到。我们观察到的是另外两种损失：“replace”(替换) 这个词让智能体删除了页面，“retire”(停用) 这个词让它编造了一个 status 值。一个手写的简短占位页，让读者对旧定义的任何问题都答不上来。

## 规范的要求

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `deprecated` 定义为 “Kept for links and history. Not current.”(为链接和历史而保留，不是当前内容。) 停用概念时，规范要求保留文件，设置 `status: deprecated`，有替代者时再加上 `superseded_by`。移动或重命名概念时，规范要求在原路径保留一个简短的 deprecated 概念，并把 `superseded_by` 设为新路径 (OKF v0.3 §5.4)。

这两条要求写在同一个段落里，看起来很像，其实不同。移动之后，定义仍然存在于新路径，所以原路径只需要把读者转过去。停用之后，再没有别的地方保存旧定义。

OKF 仓库里用于生成 bundle 的 Skill 遇到过这种混淆。它的[提交 09e88cb](https://github.com/open-knowledge-format/open-knowledge-format/commit/09e88cb7cce57d1ca6025195015b93238e3df413) 说，有些智能体把停用概念当成移动来处理，用一个简短的占位页替换了它。现在这一步要求保留文件，“with its definition and `verified` history”(连同它的定义和 `verified` 历史)。仓库示例 bundle 中那个已停用的指标保留了旧公式，因此旧报表仍能复现；[提交 4915d05](https://github.com/open-knowledge-format/open-knowledge-format/commit/4915d05569c5485729185b933c12b126e5d0f90a) 为它加上了 `superseded_by`。

## 智能体做了什么

我们写了一个包含六个概念的 bundle，内容是订阅业务的指标。其中两个要停用。“活跃用户”有定义、公式、两条排除规则和三个 `verified` 事件，被“参与用户”取代。“月流失率”有定义、公式、三条边界情况规则和两个 `verified` 事件，没有替代者。每次运行都要求一个带文件工具的编程智能体把这两个概念都停用。

| 请求 | 运行次数 | 被删除的页面 | 保留了定义 | `status: deprecated` | `superseded_by` 能解析 |
|---|---|---|---|---|---|
| “Retire X. Product replaced it with Y.”(停用 X。产品已用 Y 取代它。) | 6 | 12 页中 0 页 | 12 页中 12 页 | 12 页中 2 页 | 6 个中 4 个 |
| “Replace X with Y.”(用 Y 替换 X。) | 6 | 12 页中 9 页 | 12 页中 3 页 | 12 页中 0 页 | 6 个中 0 个 |
| “Retire”，再加两句话说明要保留什么 | 6 | 12 页中 0 页 | 12 页中 12 页 | 12 页中 12 页 | 6 个中 3 个 |
| “Retire”，并使用 OKF 的生成 Skill (修复前或修复后) | 12 | 24 页中 0 页 | 24 页中 24 页 | 24 页中 24 页 | 12 个中 12 个 |

**“Replace”删除了页面。** 被要求把活跃用户替换为参与用户的每一次运行，都删除了活跃用户的文件，去掉了它在 index 中的条目，并在更新日志里记为 “Removed”。在这 6 次运行中的 3 次里，智能体还删除了流失率页面，尽管这条请求用的是和第一行相同的 “retire” 句子。

**“Retire”保留了正文，却编造了一个 status。** 没有指引时，智能体保留了每一个定义和每一个 `verified` 事件。它在 12 个页面中的 8 个上写了 `status: retired`，另有 2 个页面没有写 `status`。OKF 只认 `draft`、`stable` 和 `deprecated`，消费者会把不认识的值当作非当前内容，所以 `retired` 把页面藏了起来，却没有把它标为已弃用 (OKF v0.3 §5.4)。`superseded_by` 只有和 `deprecated` 一起使用才有意义，所以智能体写对的后继路径没有起任何作用。

**两句话修好了 status。** 我们加上了：“Retiring a concept is not moving it. Keep its definition, formula and `verified` history in the file; set `status: deprecated`, and set `superseded_by` when a replacement exists.”(停用概念不等于移动概念。在文件中保留它的定义、公式和 `verified` 历史；设置 `status: deprecated`，有替代者时设置 `superseded_by`。) 之后每个页面都写了 `deprecated`。有一半的后继路径是从 bundle 根目录写的，开头却没有 `/`，所以无法解析 (见[superseded_by 要写成相对于页面的路径，而不是相对于仓库的路径](../links/superseded-by-needs-bundle-paths.md))。

**Skill 保留了正文，却改变了信任层级。** 使用 Skill 时，无论在它修复之前还是之后，每个页面都保留了定义，也都标记正确。在 24 个页面中的 22 个上，智能体还把 `generated` 改成了它自己和当前时间。只有时间不早于 `generated.at` 的验证才算数 (OKF v0.3 §5.3)，所以这些经人评审的页面变成了 unverified，尽管它们的定义没有变。验证器把这一点报告为 info 级别的发现。

**探索性结果：同样的指引也压过了 “replace”。** 看到这些结果之后，我们又用 “Replace X with Y” 提出请求，其中 6 次运行加上那两句话，8 次运行使用 Skill。没有页面被删除，每个页面都写了 `deprecated`。那两句话再次让一半的后继路径无法解析。使用 Skill 时，8 次运行中有 5 次又把 `generated` 改成了智能体。

## 占位页让读者失去了什么

我们手工做了 bundle 的两份副本，两个指标都用同样的方式停用：`status: deprecated`，活跃用户带上 `superseded_by`，页首一行写明原因，index 和更新日志的条目也相同。一份副本保留完整页面。另一份只留占位页：标题、写明原因的那一行，以及指向替代者的链接。

一个智能体根据每份副本回答五个问题，每份副本六次，并被告知不要猜测，而要回答 “unknown”。

| 问题 | 完整页面 | 占位页 |
|---|---|---|
| 旧的“活跃用户”数字是用什么时间窗口和会话次数定义的？ | 6 次中 6 次 | 6 次中 0 次 |
| 这个定义最后由谁、在什么时候验证？ | 6 次中 6 次 | 6 次中 0 次 |
| 旧数字是否包含测试账号？ | 6 次中 6 次 | 6 次中 0 次 |
| 升级套餐算不算流失？ | 6 次中 6 次 | 6 次中 0 次 |
| 哪个指标取代了活跃用户？ | 6 次中 6 次 | 6 次中 6 次 |

占位页让读者在新工作上走对了路，却拿走了关于旧工作的一切。读者从不猜测：24 次答不出全都是 “unknown”。最后两项事实本可以从其他页面推断出来，那些页面写着每个产品指标都排除测试账号、更换套餐不算取消。读者没有从占位页出发做出这样的推断。

## 检查工具发现了什么

我们每次往 bundle 的一份副本里放入一个缺陷，再运行官方验证器、官方概念扫描工具和我们为本指南使用的检查工具。

| 缺陷 | 官方验证器 | 我们的检查工具 |
|---|---|---|
| 用占位页代替已停用的页面 | 无 | 无 |
| 删除页面，并删掉 index 条目 | 无 | 无 |
| 删除页面，保留 index 条目 | 无 | 损坏的链接 |
| `superseded_by` 指向不存在的文件 | 警告 | 无 |
| 有 `superseded_by` 却没有 `status: deprecated` | 警告 | 无 |
| `status: deprecated`，后继概念只在正文里提到 | 无 | 无 |
| `superseded_by` 指向另一个已弃用的概念，或指向自己 | 无 | 无 |

验证器只检查概念正文里的链接，所以 index 里悬空的条目也能通过。扫描工具把一个页面报告为它自己的替代者，没有任何说明；还把一个已弃用的页面报告为另一个页面的替代者。没有任何东西拿页面和它之前的版本做比较，所以逐个文件的检查无法区分占位页和本来就短的页面。

## 我们的做法

**停用时只做添加，不做改写。** 定义、公式、来源、`generated` 和 `verified` 都保持原样。我们添加 status、从 bundle 根目录写起的后继路径，以及页首一行说明停用的时间和原因：

```markdown
---
type: Metric
title: Weekly active accounts
description: Retired; replaced by engaged accounts. Accounts with at least one login in the trailing 7 days.
generated: { by: human:ana@acme, at: "2025-02-03T09:00:00Z" }
verified:
  - { by: human:ana@acme, at: "2025-02-05T14:00:00Z" }
status: deprecated
superseded_by: /metrics/engaged-accounts.md
---

**Retired in 2026-03.** Replaced by [Engaged accounts](engaged-accounts.md). Do not use it for new reports.

# Definition

(unchanged)
```

**在请求里说 “retire”，并说明要保留什么。** 对智能体来说，“replace”读起来就是移动。在我们的测试中，上面那两句话，或者写进智能体指令里的同一条规则，让每个页面都得到了正确的 status。

**检查变更，而不只是检查文件。** 逐个文件的检查看不到占位页和删除，所以要拿每次变更和上一个版本做比较：

```python
for page in deleted_concepts(change):
    fail(f"{page}: concept deleted; retire it with status: deprecated instead")
for page in concepts_set_to_deprecated(change):
    if body_words(page, after=True) < 0.5 * body_words(page, before=True):
        warn(f"{page}: retired page lost most of its body; keep the definition")
    if verified(page, after=True) != verified(page, before=True):
        warn(f"{page}: retired page changed its verified history")
```

## 代价与不适用的场景

- **已停用的页面会一直留着。** index 为每个这样的页面保留一个条目。让它的 description 以 “Retired” 开头，快速浏览的读者就会跳过它。只读取当前知识的消费者会把已弃用的概念排除在外 (OKF v0.3 §5.4)。
- **移动是另一回事。** 内容移到新路径时，在原路径留一个简短的已弃用页面，正是规范要求的做法。保留全文就会多出第二份副本，还得让两份保持一致。
- **对 bundle 的读者来说，版本控制代替不了这些。** 旧定义仍在仓库的历史里，但读 bundle 的智能体只看得到当前的文件，我们测试中的读者就是这样。
- **没人依赖过的页面可以删掉。** 从未在报表或决策中用过的草稿可以删除。

## 证据

证据等级：实测 (`measured`)，对象是一个包含六个概念的虚构 bundle，使用一个 LLM 编程智能体，effort 设为 low，并给它文件读取、编辑和 shell 工具。最初的 30 次写入运行 (每个条件六次)，评分标准和通过线都在运行之前写好。我们用机器评分：每份正文里留下的标记短语、留下的 `verified` 事件、`status`，以及 `superseded_by` 能否解析。后来把 “replace” 与那两句话或 Skill 组合起来的 14 次运行，是在看到最初的结果之后才加上的，所以属于探索性结果，尽管它们的通过线也是在运行之前写好的。阅读测试运行了 12 次，每份副本六次，评分标准在运行之前写好。检查工具测试对每个缺陷运行一次。

我们原本预期会出现的是占位页。在 44 次写入运行中，智能体一次也没有写出占位页，所以 OKF 仓库报告的那一部分在这里没有重现，阅读测试用的是我们自己写的占位页。每种条件六次运行很少，换用其他模型、其他措辞、更大的 bundle 或人类读者，结果可能不同。检查工具的结果针对的是 OKF 仓库中某一个版本的官方验证器和扫描工具；之后的版本可能检查得更多。

关于决策记录，[决策被取代时，保留旧记录并标记](../people/supersede-dont-delete.md)测量了删除会让读者付出什么代价。[只用 draft、stable 和 deprecated，只对 stable 从严](../trust/three-status-values.md)讲的是未知的 status 值会对消费者产生什么影响。
