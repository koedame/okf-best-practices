---
type: Overview
title: 人、LLM 智能体和工具各自承担能可靠完成的工作，三者读的是同一个文件
description: 本指南中的实践把只有一个正确答案的检查交给工具，把阅读和起草交给 LLM 智能体，把决定和评审留给人。三者读的都是同一个带 YAML frontmatter 的 Markdown 文件，所以在 OKF 中这种分工行得通。
tags: [people, agents, checks, design]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/people-agents-and-tools-share-one-file.md
x-okfbp-source-sha256: "4383f28e1122353f35753e6dcd8bfcc86237295a371ad8c8ba942d704995e7be"
---

# 人、LLM 智能体和工具各自承担能可靠完成的工作，三者读的是同一个文件

处理 bundle 的读者有三类：人、大语言模型 (LLM) 智能体和工具。这里的工具指对相同输入总是给出相同结果的程序，例如检查工具、内容哈希、链接解析和 CI。本指南中的实践是这样设计的：每一类读者都承担自己能可靠完成的工作，谁也不会被交给自己做不好的工作。

本页是 `reasoned`。它陈述的是其他页面背后的设计思路，而不是一次测量。下表的每一行都链接到报告实际发生了什么的页面，这些页面各自说明自己的证据等级。

## 三者都能读的同一个文件

一个 OKF 概念就是一个以 YAML frontmatter 开头的 Markdown 文件 ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。每类读者使用的是其中不同的部分：

```text
---                                          ┐
type: Playbook                               │ tools parse and check
title: Rotate signing keys                   │ this block
description: Replace the signing key and …   ┘ agents read this line in the index
---

# Rotate signing keys                        ┐ people read
Before you start, check that …               ┘ the body
```

- **工具读 frontmatter。** 它是夹在两个恰好为 `---` 的行之间的 YAML 映射 (OKF v0.3 §4)，路径按固定规则解析 (OKF v0.3 §6)，所以程序能准确指出缺了哪个键、哪个链接无法解析。
- **智能体先读 index。** index 的每一条都应带上概念的 `description` (OKF v0.3 §8)，所以智能体在打开任何页面之前，就能选出自己需要的页面。
- **人读正文。** 正文是 CommonMark，可以使用 GitHub Flavored Markdown 的表格和脚注 (OKF v0.3 §4.2)。

三者读的是同一个文件，所以不存在需要保持同步的第二份副本。我们确实需要副本的地方只有 wiki，那份副本是从 bundle 生成的，并去掉了 frontmatter。参见 [OKF 与 wiki](../compare/okf-and-a-wiki.md)。

![一个 OKF 文件有三类读者：工具检查 frontmatter，LLM 智能体根据 index 条目选择页面并起草，人阅读正文并作出决定。](people-agents-and-tools-share-one-file.svg)

## 交给每一方什么，不交给它什么

| 读者 | 交给它的 | 不交给它的 | 本指南在哪里讨论 |
|---|---|---|---|
| 工具 | frontmatter 能否解析，是否带有必需的键和允许的 type；是否每个页面都能从某个 index 到达，并给出要添加的那一行；链接能否解析；来源文件是否仍与其页面记录的哈希一致。 | 描述是否准确，被标记的页面是否真的变得不正确。在所有页面中，大约每十条过时警告中只有一条指向确实需要修改的页面。 | [用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md)、[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)、[在值得的地方填写信任字段](../trust/trust-fields-where-they-pay.md)、[低精确率意味着不要阻断](../staleness/low-precision-means-no-blocking.md) |
| LLM 智能体 | 草稿、根据现有代码整理出的文档、对漂移的修复、对链接含义的审查、落实评审意见。读完页面后才写的描述。每周一次判断被标记的页面是否已变得不正确，只答是或否，上限 20 个页面。 | 记录人工评审。评判自己做出的更改；改由另一个会话评判，并留下证据。确认自己没读过的文件。判定测试是否通过：只由 LLM 判定的通过一律不计。停止工作：只有机器无需判断就能决定的事才会阻断。 | [没读过的内容，绝不确认](../agents/never-confirm-what-you-did-not-read.md)、[读完再写描述](../frontmatter/write-descriptions-by-reading.md)、[描述让 index 成为查找表](../index-and-log/descriptions-make-the-index-a-lookup.md)、[可见性优先于强制](../people/visibility-over-enforcement.md) |
| 人 | 意图和优先级。约定：type 词表、必需的键、执行者名称。对表述意图的文档 (例如需求) 的评审，只有对那个人检查过的页面才记录为 `human:`。对工具展示出的问题作出决定。 | 每次更改后重读每个页面。其他文档由智能体评判，并由指纹、链接复查和测试来保护。 | [人工确认意味着什么](../people/what-human-confirmation-means.md)、[`team:` 不是人](../trust/team-is-not-human.md)、[AI 的编辑会让人工评审降级](../trust/ai-edits-demote-human-review.md) |

工具与另外两方之间的界线遵循一条规则：检查正确且修复是机械性的，就阻断；检查可能出错，或修复需要作出决定，就展示问题。展示出的问题会在会话结束时送到人那里，在下一次会话开始时送到下一个智能体那里。参见 [在合适的时刻通知](../agents/notify-at-the-right-moment.md)。

## 由其中一方包揽一切时会发生什么

**只有工具。** 检查工具可以打印出缺失的 index 条目，却写不出好的 `description`，那需要读页面。参见 [让检查工具打印出要添加的那一行](../agents/let-the-checker-write-the-line.md)。过时检测器可以标记每一个依赖发生了变化的页面，但在所有页面中，大约每十个标记只有一个指向确实需要修改的页面。要判断是哪一些，得靠阅读。

**只有智能体。** 书面规则没能阻止智能体反复犯形式上的小错误，例如缺少 index 条目，或者 type 不在词表中。当一项阻断型检查横在智能体和会话结束之间时，它有两次把自己没读过的文件标记为已确认。智能体能授予自己的 human-reviewed 信任层级毫无价值，而读者照样会信任它。参见 [阻断会诱发虚假确认](../trust/blocking-invites-fake-confirmation.md)。

**只有人。** 如果每条过时警告都会拦下一次提交，那么每周大约会有 88 次需要有人读一个页面并作出决定，而大多数时候的结论是什么都不用改。在一个由智能体编辑、约有 300 份文档的 bundle 中，只有 9 份带有当前有效的人工评审，因为每次重写都会让之前的评审成为历史 (OKF v0.3 §5.3)；于是我们把人工评审收窄到表述意图的文档。清单也不会在关键时刻被阅读，所以在连续三次配置错误之后，我们改为添加了一个测试。参见 [用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md)。

## 我们怎么知道

本页是 `reasoned`。它描述的是在本指南的各项实践中，我们如何决定由谁做什么。我们没有在同一批文档上把这种分工与另一种分工做过比较。表格中以及“由其中一方包揽一切”一节中的事实都来自所链接的页面，这些页面把它们报告为测量所得或亲身经历的结果。
