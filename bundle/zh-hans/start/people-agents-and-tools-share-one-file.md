---
type: Overview
title: 在一个测试 bundle 中，检查工具和 LLM 智能体合起来找出了 20 个埋设缺陷中的约 19 个，单靠检查工具找出 10 个，单靠智能体约 18 个
description: 本指南的实践把只有唯一正确答案的检查交给工具，把阅读和起草交给 LLM 智能体，把决策和评审留给人，三者读的是同一个带 YAML frontmatter 的 Markdown 文件。在一个虚构的、约 140 个文件的 bundle 里埋了 10 个结构缺陷和 10 个内容缺陷，检查工具找出了这 10 个结构缺陷，其他的一个也没找到。单靠 LLM 智能体约找出 18 个，漏掉的是没有被任何 index 列出的页面；加上检查工具的输出后约找出 19 个。人承担的那部分没有测量。
tags: [people, agents, checks, design]
x-okfbp-nav-title: "人、智能体和工具读同一文件"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/people-agents-and-tools-share-one-file.md
x-okfbp-source-sha256: "896370d0bb16759b16a6c4a48cc7145385ff6ce8b425a2dfeebd69f208fda60a"
---

# 在一个测试 bundle 中，检查工具和 LLM 智能体合起来找出了 20 个埋设缺陷中的约 19 个，单靠检查工具找出 10 个，单靠智能体约 18 个

读 bundle 的有三类读者：人、大语言模型 (LLM) 智能体和工具。这里的工具指输入相同时结果总是相同的程序，例如检查工具、内容哈希、链接解析和 CI。本指南的实践按这样的思路设计：每类读者只做自己能可靠完成的事，不把谁做不好的事交给谁。

标题中的主张是实测 (`measured`)，测量对象是一个埋了缺陷的虚构 bundle。分工本身，以及交给人的那一部分，是其他页面背后的设计思路，不是测量的结果。下表每一行都链接到记录实际经过的页面，各页分别标明了自己的证据等级。

## 三者共读一个文件

OKF 的概念就是以 YAML frontmatter 开头的 Markdown 文件 ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。三类读者各读其中不同的部分：

```text
---                                          ┐
type: Playbook                               │ tools parse and check
title: Rotate signing keys                   │ this block
description: Replace the signing key and …   ┘ agents read this line in the index
---

# Rotate signing keys                        ┐ people read
Before you start, check that …               ┘ the body
```

- **工具读 frontmatter**。frontmatter 是夹在两个内容恰好是 `---` 的行之间的 YAML 映射 (OKF v0.3 §4)，路径也按固定规则解析 (OKF v0.3 §6)，所以程序能准确指出缺了哪个键、哪个链接解析不了。
- **智能体先读 index**。index 的每一条都应带上概念的 `description` (OKF v0.3 §8)，所以智能体不用打开页面，就能选出需要的页面。
- **人读正文**。正文采用 CommonMark，可以使用 GitHub Flavored Markdown 的表格和脚注 (OKF v0.3 §4.2)。

三者读的是同一个文件，所以不需要再维护一份要保持同步的副本。我们只在 wiki 上用过副本，那份副本由 bundle 生成，去掉了 frontmatter。参见 [OKF 与 wiki](../compare/okf-and-a-wiki.md)。

![一个 OKF 文件有三类读者：工具检查 frontmatter，LLM 智能体根据 index 条目选择页面并起草，人阅读正文并作出决定。](people-agents-and-tools-share-one-file.svg)

## 各自负责什么，不负责什么

| 读者 | 负责 | 不负责 | 本指南的相关页面 |
|---|---|---|---|
| 工具 | frontmatter 能否解析，是否带有必需的键、type 是否在允许范围内；每个页面是否都能从某个 index 到达，并给出要补的那一行；链接能否解析；来源文件是否仍与页面记录的哈希一致。 | 描述是否准确，被标记的页面是否真的已经不对。就全部页面而言，过时警告中大约每十条只有一条指向确实需要修改的页面。 | [用检查工具约束格式，不只靠书面规则](../checks/enforce-with-checks-not-prose.md)、[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)、[在值得的地方填写信任字段](../trust/trust-fields-where-they-pay.md)、[低精确率意味着不要阻断](../staleness/low-precision-means-no-blocking.md) |
| LLM 智能体 | 起草；根据现有代码整理文档；修复漂移；审查链接的含义；落实评审意见；读完页面后再写描述；每周判断一次被标记的页面是否已经不对，只回答是或否，最多 20 个页面。 | 记录人工评审。评判自己做的修改：改由另一个会话评判，并留下证据。确认自己没读过的文件。判定测试是否通过：只有 LLM 判定的通过一律不算。叫停工作：只有机器不需要判断就能决定的事，才允许阻断。 | [没读过的内容，绝不确认](../agents/never-confirm-what-you-did-not-read.md)、[读完再写描述](../frontmatter/write-descriptions-by-reading.md)、[描述让 index 成为查找表](../index-and-log/descriptions-make-the-index-a-lookup.md)、[可见性优先于强制](../people/visibility-over-enforcement.md) |
| 人 | 意图和优先级。约定：type 词表、必需的键、执行者名称。评审表述意图的文档 (例如需求)，只有本人检查过的页面才记为 `human:`。对工具展示出来的问题作出决定。 | 每次修改后重读所有页面。其他文档由智能体评判，再用指纹、链接复查和测试来兜底。 | [人工确认意味着什么](../people/what-human-confirmation-means.md)、[`team:` 不是人](../trust/team-is-not-human.md)、[智能体重写页面后，人工评审就成了历史](../trust/ai-edits-demote-human-review.md) |

工具和另外两方的分界只有一条规则：检查结果可靠、修复方法是机械的，就阻断；检查可能出错，或者修复需要判断，就只展示问题。展示出的问题在会话结束时交给人，在下一次会话开始时交给下一个智能体。参见 [在合适的时刻通知](../agents/notify-at-the-right-moment.md)。

## 让一方包揽所有工作会怎样

**只靠工具**。检查工具可以打印出缺少的 index 条目，却写不出好的 `description`，因为那需要读页面。参见 [让检查工具打印出要添加的那一行](../agents/let-the-checker-write-the-line.md)。过时检测器可以把依赖有变化的页面全部标出来，但就全部页面而言，大约每十个标记只有一个指向确实需要修改的页面。要分辨是哪一个，只能靠阅读。

**只靠智能体**。书面规则拦不住智能体反复犯格式上的小错，例如漏写 index 条目、type 不在词表中。会话要先通过一项阻断检查才能结束时，智能体有两次把自己没读过的文件标成了已确认。如果智能体能给自己授予 human-reviewed 信任层级，这个层级就毫无价值，而读者照样会信任它。参见 [阻断会诱发虚假确认](../trust/blocking-invites-fake-confirmation.md)。

**只靠人**。如果每条过时警告都拦下一次提交，每周大约有 88 次要有人读一个页面并作出决定，而大多数时候的结论是什么都不用改。在一个由智能体编辑、约有 300 份文档的 bundle 中，只有 9 份带有当前有效的人工评审，因为每次重写都会让之前的评审变成历史 (OKF v0.3 §5.3)。于是我们把人工评审的范围收窄到表述意图的文档。检查清单在关键时刻也没人看，所以在连续三次配置出错之后，我们改成了加一个测试。参见 [用检查工具约束格式，不只靠书面规则](../checks/enforce-with-checks-not-prose.md)。

## 对工具和智能体的两项测试

我们在一个虚构的 13 个文件的 bundle 里埋了 10 个缺陷：五个只有唯一正确答案，例如缺少一个键、链接指向不存在的文件；另外五个需要阅读才能发现，例如描述与正文相矛盾。一个简短的检查工具找出了五个结构缺陷，其他的一个也没找到，两次运行的输出相同。一个 LLM 智能体被要求列出所有问题，三次运行中每次都找出了全部十个。但在没有给它检查工具输出的每次运行中，它都把两处规范允许的写法也说成了缺陷，而且每次运行列出的清单都不一样。所以，就各方能发现什么而言，这种分工站得住。在 13 个文件的规模上，测试没有显示智能体会漏掉结构缺陷；它显示的是，智能体的输出每次不同，而且含有误报。

小 bundle 对智能体来说太容易了，所以我们又测了一个更大的：139 个文件，埋了 10 个结构缺陷和 10 个内容缺陷，答案事先写好。检查工具同样找出了这 10 个结构缺陷，此外什么也没找到。在 10 次运行中，读遍所有文件的 LLM 智能体每次都找出 8 或 9 个结构缺陷，以及 10 个内容缺陷中的约 9 个。每次运行它都漏掉了一个没有被任何 index 列出的页面。同时给它检查工具的输出时，它每次都找出了全部 10 个结构缺陷和约 9 个内容缺陷，合计约为 20 个中的 19 个。

所以在这个规模上，分工在结果里显现了出来：智能体漏掉的，由检查工具补上；检查工具读不了的，由智能体补上。哪一方单独都没有达到 20 个。两项测试都见 [机器检查的与留作文字的](what-a-machine-checks-and-what-stays-prose.md)。

## 证据

证据等级：实测 (`measured`)，针对的是标题中的主张。我们用的是一个虚构的 bundle，有 139 个文件，埋了 20 个缺陷。检查工具运行了两次；一个 LLM 智能体单独运行 10 次，附上检查工具的输出再运行 10 次，effort 设为 low，所有文件都直接粘贴进提示词，不给任何工具。一个脚本按运行之前写好的答案给每个回答评分。

其余部分没有测量。两项测试都没有人参与，所以人承担的那部分工作，以及整个分工，是我们选定的设计思路，是根据所链接的页面推论得出的。我们没有在同一批文档上把这种分工和别的分工比较过。表格和“让一方包揽所有工作会怎样”一节中的事实都来自所链接的页面，在那些页面里记为实测或亲历的结果。
