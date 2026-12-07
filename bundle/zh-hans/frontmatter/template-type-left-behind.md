---
type: Pitfall
title: 从模板复制的页面，type 仍是 Template
description: 如果模板文件本身是 type 为 Template 的概念，从它复制出来的页面一开始 type 就是错的，而规范里没有任何规定会因此报错。把应有的 type 与目录绑定，并让检查指出要改的那一行。
tags: [frontmatter, type, templates]
x-okfbp-nav-title: "遗留的 Template 类型"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/template-type-left-behind.md
x-okfbp-source-sha256: "6fc9f2472595f5472b2df6256ff29e7f53060601b9d8ee20205df7fe6aa8b50c"
---

# 从模板复制的页面，type 仍是 Template

放在 bundle 里的模板和其他页面一样需要 `type`，最顺手的取值就是 `Template`。结果，从模板复制出来的页面都会带着 `type: Template`，直到有人想起来去改。发现这个漏洞后，我们加了一项检查。在我们的历史中，从来没有人提交过带着模板 type 的记录，所以我们说不出这项检查拦下了多少次。

## 背景

我们的决策记录放在一个目录里，旁边有一个模板文件。按我们的规则，bundle 里每个页面都必须有 `type`，模板也不例外：

```markdown
---
type: Template  # change to Decision after copying
title: "DR-XXXX: Title"
description: What was decided, in one sentence
# status: draft while proposed; deprecated plus superseded_by when replaced
---
```

写作者复制这个文件，填好标题、描述和正文，然后提交。如果没看到那行注释，新记录的 type 就是 `type: Template`。

通用的检查一项也发现不了，我们试过。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)接受任何 type (OKF v0.3 §4.1)。我们的词表检查也会通过，因为 `Template` 就在词表里，模板自己要用。这条记录是合法的概念，只是种类错了：按 `type: Decision` 筛选的读取方看不到它，而它在 index 里的那一行看上去毫无异常。

我们在 bundle 的一份副本上，把模板复制成一条新记录，只填了 title 和 description，加上 index 的一行，然后运行官方验证器：它对这条新记录什么也没报。

## 我们的做法

我们把应有的 type 和位置绑定：决策记录目录里，除模板之外的每个页面都必须是 `type: Decision`。提示会指出那一行，以及可能的原因：

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

给模板设定 type 的那次变更里，就同时加上了这项检查，所以从没有哪段时间缺了它。此后新增了约 35 条记录，没有一条带着 `type: Template` 进入仓库，也没有一条还留着模板的注释行。在整个版本历史中搜索 `type: Template`，只能找到模板本身。这项检查在提交前运行，不留日志，所以我们不知道它拦下过写作者多少次。

模板也在 `type` 那一行用行内注释提醒，写作者编辑 frontmatter 时，目光正好落在那里。YAML 把 `#` 之后的文字当作注释，所以模板解析出来仍是 `type: Template`。

模板里的这条注释也提到了 `status`。提议中的记录需要 `status: draft`，被取代的记录需要 `status: deprecated` 加上 `superseded_by` (OKF v0.3 §5.4)。我们给页面加 frontmatter 用的命令也为这两种情况加了选项，写作者不必手工输入这些键。见[三个状态值](../trust/three-status-values.md)和[取代，不要删除](../people/supersede-dont-delete.md)。

## 另一种做法

也可以让模板完全不带 `type`。没有非空 `type` 的文件不是概念，读取方会跳过它 (OKF v0.3 §3.2)。这样复制出来的页面也没有 `type`，“type 必填”这项检查不需要任何特殊规则就能发现它。官方验证器也会对这样的文件发出警告 (“不是概念”)；我们在同一份测试副本上删掉 `type` 那一行时看到了这一点。但代价转移到了别处：模板要在“有意不作为概念的 Markdown 文件”清单里占一项，并写明理由 (见[排除要有理由](../adopt/exclusions-need-reasons.md))；模板也不能再向写作者展示完整的 frontmatter 块长什么样。我们选择让模板继续作为概念，另外加上目录规则。

## 代价

检查工具里多了一条按目录生效的规则。如果决策记录可能分散在多个位置，这条规则就需要某种识别方式，例如文件名模式。凡是页面共用一个 type、又通常从模板开始写的目录，都可以用同样的办法。

## 证据

证据等级：实测 (`measured`)。我们用一项实验测量了这个漏洞，在决策记录的一份副本上做了一次：从模板复制、带着 `type: Template` 的记录，通过了官方验证器，没有任何发现；我们的检查工具则指出了要改的那一行。如果改为删掉 `type` 那一行，验证器会警告这个文件不是概念，我们的检查工具会说缺少 type。

我们还搜索了一个仓库的版本历史，这个仓库由一个小团队维护。除模板外，从来没有哪个页面带过 `type: Template`；模板设定 type 以来，新增的记录约有 35 条。这个数字说明没有人提交过错误的 type，但说明不了这项检查防住了多少次，因为检查从一开始就在，它在提交前运行时也不留记录。

如果你的 bundle 里已经有模板，可以在模板文件以外搜索 `type: Template`，搜到的数量，就是本页所讲的问题在你那里的规模。
