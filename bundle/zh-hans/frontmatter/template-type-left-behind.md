---
type: Pitfall
title: 从模板复制的页面会保留 type Template
description: 如果你的模板文件本身就是一个 type 为 Template 的概念，那么从它复制出来的页面一开始 type 就是错的，而规范里没有任何东西会对此报错。把期望的 type 与目录绑定，并让检查指出要改的那一行。
tags: [frontmatter, type, templates]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/template-type-left-behind.md
x-okfbp-source-sha256: "c426fc04f0cadce12710c21d912d1e330f6f271ea2d99cfc599436695ccb4d5a"
---

# 从模板复制的页面会保留 type Template

放在 bundle 里的模板，和其他页面一样需要一个 `type`，而 `Template` 是显而易见的取值。于是每个从它复制出来的页面都会继承 `type: Template`，直到有人想起来去改。我们发现这个缺口之后加了一项检查；至于有多少页面漏过去了，我们没有统计。

## 情形

我们的决策记录放在一个目录里，旁边有一个模板文件。我们的规则要求 bundle 中的每个页面都有 `type`，所以模板也带着一个：

```markdown
---
type: Template  # change to Decision after copying
title: "DR-XXXX: Title"
description: What was decided, in one sentence
# status: draft while proposed; deprecated plus superseded_by when replaced
---
```

写作者复制这个文件，填上标题、描述和正文，然后提交。除非他们读了那行注释，否则新的记录写的就是 `type: Template`。

通用的检查没有一项能发现它。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)接受任何 type (OKF v0.3 §4.1)。我们的词表检查也通过了，因为 `Template` 在词表里；模板自己就需要它。这条记录是一个有效的概念，但种类错了。按 `type: Decision` 过滤的读取方看不到它，而 index 里那一行看起来也一切正常。

## 我们做了什么

我们把期望的 type 与位置绑定。在决策记录目录里，除模板之外的每个页面都必须是 `type: Decision`。提示会点出那一行和可能的原因：

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

模板也把这个提醒作为行内注释放在 `type` 那一行上，写作者编辑 frontmatter 时，视线正好落在那里。YAML 把 `#` 之后的文本当作注释，所以模板仍然会解析为 `type: Template`。

模板里的同一条注释也涵盖了 `status`。提议中的记录需要 `status: draft`，被取代的记录需要 `status: deprecated` 加上 `superseded_by` (OKF v0.3 §5.4)。我们用来给页面添加 frontmatter 的命令，为这两者增加了选项，这样写作者不必手工输入这些键。见[三个状态值](../trust/three-status-values.md)和[取代，不要删除](../people/supersede-dont-delete.md)。

## 另一种做法

你也可以让模板完全没有 `type`。没有非空 `type` 的文件不是概念，读取方会跳过它 (OKF v0.3 §3.2)。这样，复制出来的页面就没有 `type`，而“type 是必需的”这项检查不需要任何特殊规则就能抓住它。代价转移到了别处：模板需要在你那份“有意不是概念的 Markdown 文件”的清单里占一个条目，并写明理由 (见[排除要有理由](../adopt/exclusions-need-reasons.md))，而且模板也不再向写作者展示一个完整的 frontmatter 块是什么样子。我们让模板继续作为概念，并加了目录规则。

## 代价

检查工具里多一条规则，以目录为键。如果决策记录可能放在多个地方，这条规则就需要一种识别它们的方式，例如文件名模式。对任何其页面共用一个 type、并且通常从模板开始写的目录，都用同样的办法。

## 我们怎么知道

这是 `reasoned`。我们看到模板的 type 会带到每一份副本里，于是加了检查和注释。我们没有记录在这项检查出现之前，有多少条记录 (如果有的话) 是带着错误的 type 提交的。如果你的 bundle 已经有模板，就在模板文件之外搜索 `type: Template`；这个数字，就是本页所说的那个数字。
