---
type: Practice
title: 工具要比对的值放进 frontmatter，读者要权衡的内容留在正文
description: 在我们的可追溯性 bundle 中，一份文档的 frontmatter 中位数为 17 行，不同类型之间差别不大，所以只有正文很短时 frontmatter 才比正文长。工具要比对、追踪或计数的值放在 frontmatter，理由和示例放在正文，每个事实只保留一份。
tags: [frontmatter, extensions, tools]
x-okfbp-nav-title: "frontmatter 与正文的分工"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/what-moves-to-frontmatter-and-what-stays-in-the-body.md
x-okfbp-source-sha256: "5e2bac6aebc65212f91a3556f3847d9ed7392560715a19de533728ba68d58074"
---

# 工具要比对的值放进 frontmatter，读者要权衡的内容留在正文

由工具维护的 bundle 会积累大量 frontmatter：我们测得，在一份典型文档里它约占 40% 的行数，而且保持稳定，没有持续增长。工具要比对、追踪或计数的值放在 frontmatter；需要人来权衡的理由、经过和示例留在正文。统计数字是实测的；这种划分来自我们的设计记录，没有和其他划分方式做过对比测试。

## 测量内容

我们原先就觉得 frontmatter 似乎占了每个文件的一大块。于是我们在 `---` 行处把每个概念切成两部分 ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))，分别计数。统计对象是我们可追溯性工具自身的 bundle、使用这个工具的约 20 个项目 bundle，以及只要求 `type`、`title` 和 `description` 的手写 bundle。

| bundle | 文档数 | frontmatter 行数中位数 | 正文行数中位数 | frontmatter 占行数比例的中位数 | frontmatter 比正文长 |
|---|---|---|---|---|---|
| 工具自身的 bundle | 约 650 | 17 | 27 | 39% | 9% |
| 约 20 个项目 bundle | 约 2,240 | 17 | 24 | 40% | 40% |
| 其中最大的一个 | 约 1,350 | 19 | 16 | 57% | 61% |
| 其余的 | 约 890 | 15 | 31 | 34% | 9% |
| 手写 bundle | 约 580 | 5 | 54 | 9% | 1.6% |

原先的印象只说对了一部分。在可追溯性文档的中位数上，frontmatter 约占 40% 的行数，是手写 bundle 的四倍。但它并没有增长。在工具的 bundle 中，第一次提交时这个比例的中位数是 48%，现在是 39%：frontmatter 从 14 行增加到 17 行，正文从 17 行增加到 27 行。三个项目 bundle 各取了五个时间点，比例都在下降或持平 (最大的那个从 59% 降到 57%)。

在至少有 30 份文档的 20 种 type 中，frontmatter 的中位数在 11 到 23 行之间，正文的中位数在 13 到 87 行之间，所以比例主要由正文决定。frontmatter 比正文长的，是正文只有一小段内容的文档：最大那个 bundle 里的需求和系统测试设计，它们是批量导入的，每份文档只有一个简短的场景；13 份外部参考中的 12 份；5 份指标中的 5 份。286 份决策记录和 131 份测试报告中，一份都没有出现这种情况。

## frontmatter 里装了什么，正文里留下了什么

我们统计了可追溯性 bundle 中每个键名和值的字符数，并按用途分类：

- **代码和测试在哪里**：34%。光是测试名就占 18%，因为我们的测试名都是完整的句子 ([测试名称就是规范](../checks/test-names-as-specification.md))。
- **指纹和检查记录**：27%。包括哈希、时间、检查是怎样做的，以及 diff 在屏幕上显示了多久。
- **构建 index 用的键** (`type`、`title`、`description`、`tags`)：17%。
- **信任与生命周期** (`status`、`generated`、`verified`、`sources`)：10%。
- **标识和文档结构版本**：7%。
- **关系本身**，即关系类型和目标：2.6%。附在每个链接上的记录，字符数是链接本身的三倍多。
- **分类值** (优先级、测试的运行方式、质量特性)：2.1%。

按写入者来分，这些字符中有 61% 来自人或智能体，39% 来自工具。在工具自身的 bundle 中，两者接近各占一半。

正文里放的是读者要权衡的内容。最常见的标题是：需求的陈述、验收标准和理由；测试设计的目的、步骤和预期结果；决策记录的背景、决策和后果；详细设计的职责、契约和不变式。31% 的文档在正文中有表格，9% 有代码块，3% 有图。72% 的文档还带有一块由工具根据 frontmatter 写出的链接；这一块占全部正文行数的 4.7%。

## 我们的做法

**工具要比对、追踪或计数的值放进 frontmatter，理由、经过和示例放进正文**。一个概念常常一分为二：

```markdown
---
type: Requirement
title: Exports finish before the morning report
description: The nightly export completes within 30 minutes so the morning report reads complete data.
status: stable
x-acme-id: REQ-12
x-acme-priority: must
x-acme-scenario: { stimulus: nightly export starts, response: all files written, measure: 30 min }
x-acme-relations:
  - { type: derives, target: NEED-3, checked_fingerprint: 9b2e41c07d5a3f18 }
x-acme-fingerprint: 4c7d0e9a12b3f655
---

# Requirement

The export writes every file before the report job starts.

# Rationale

The report reads whatever files exist when it starts, and says nothing about missing ones.
```

我们的设计记录里，同一条界线划过三次：

- **质量场景做成了 frontmatter 键**，而不是正文里的一节。要读正文里的一节，就需要解析规则，而每个人写法上的差异会变成检查结果上的差异。这些键不计入指纹，所以加一个键不会让评审失效。
- **待解决问题的临时答案写成正文里的一节**。它的期限、负责人以及到期后怎么办，则写成一个 frontmatter 键。
- **决策记录中尚未核实的顾虑，留作正文里的列表项**，配上检查工具会读的三种行标记 ("Checked:"、"Not checking:"、"Revisit:")。复查日期用标准的 `stale_after` (OKF v0.3 §5.5)，而不是新加一个键。

**工具写入的值绝不手动编辑**。工具的文档逐一列出了每个键由谁写入。哈希、时间和检查记录都归工具所有。参见[工具的值放在规范后来版本定义的普通键下，验证器 4 次中 4 次发出警告，放在 x- 键下则 4 次中 0 次；约 620 个非 OKF 的 frontmatter 块里没有这样的键](../extensions/keep-tool-data-in-extension-keys.md)。

**一个事实只保留一份。需要第二份时，就生成它**。关系存放在 frontmatter 中，正文里的链接块根据它们重新生成，因为通用工具只读正文链接 (OKF v0.3 §6.4；[通用工具会忽略你的扩展键](../limits/generic-tools-ignore-your-extensions.md))。我们违反过一次这条规则。一批复查的理由，被原样复制到了它所涉及的每一个链接、代码和测试条目上。工具的变更说明里记录了一个 bundle，这些副本在那里有 356 行，约占其 frontmatter 的 30%。现在理由只在 bundle 中的一个文件里存一份，每个条目只保存一个 ID。有三个项目 bundle 只带 ID。工具自身的 bundle 中，较早的条目还没有迁移：164 份文档里仍留着约 1,100 份复制的理由，占其 frontmatter 字符数的 11%。

耗时较长的工具 (例如变异测试和证明) 得出的结果，两边都不放：它们存放在工具读取的单独记录文件中，文档里只保留声明。

上面那张表背后的统计代码不到 100 行：在 `---` 行处切开，两边分别计数，取中位数。做任何决定之前，先在你自己的 bundle 上跑一遍。

## 代价与不适用的场景

- **diff 大多是记账**。在工具历史中约 7,200 次文档改动里，72% 只改了 frontmatter，所有改动的行中有 77% 是 frontmatter 的行。在项目 bundle 中，这两个数字分别是 71% 和 47%。参见[对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md)。
- **正文离文件开头很远**。打开一份文档的人，要读过中位数 17 行才能看到正文的第一行。
- **通用渲染器会把 frontmatter 显示成文本**，我们试过的每个页面都是如此 ([frontmatter 会让按纯文本读取页面的工具出错](../adopt/frontmatter-breaks-exports.md))。
- **并行写作者会在工具写入的值上冲突**。在我们的粗粒度设计文档上，59% 的改动只重写了指纹 ([多个智能体并行使用同一份工作副本时，会争抢同一批指纹](../agents/parallel-agents-share-one-bundle.md))。
- **字段存在，不等于有人会去填**。约 670 条需求中有 9 条带质量场景，286 份决策记录中有 9 份有“尚未核实的顾虑”一节，99 个待解决问题中没有一个用了临时答案。

如果没有工具读某个值，它就应该放在正文里。手写 bundle 只需要 index 用到的那三个键，参见[要求 title 和 description：文件名是编号时，LLM 读者靠 index 找对页面的次数，有标题时是 100 次中 95 次，没有标题时是 6 次](require-three-keys.md)。它的 frontmatter 中位数是 5 行，只有 1.6% 的页面 frontmatter 比正文长。frontmatter 的多少，取决于工具要比对和记录什么：在我们的历史中，它增加了三行，所占比例却下降了。

## 证据

证据等级：实测 (`measured`)。由一个团队测量，对象是工具 bundle 中的约 650 份文档、约 20 个项目 bundle 中的约 2,200 份文档，以及约 580 份手写文档，每项统计运行一次。frontmatter 包括前后两条 `---` 行；其余是正文，减去 frontmatter 块之后的空行。字符按每个键名和值计数，并按工具文档中的表格归到写入者名下。历史覆盖约两周：工具的 bundle 取了 8 个时间点，三个项目 bundle 各取 5 个。按字节计算，frontmatter 所占的比例更低，因为正文中有很多非 ASCII 文本。我们没有测量：换一种划分方式代价会不会更小；读者要花多长时间才能读到正文；以及去掉 frontmatter 后每份正文是否仍然好读。你的数字可能不同。
