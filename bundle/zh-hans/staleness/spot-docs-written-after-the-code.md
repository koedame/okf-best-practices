---
type: Practice
title: "最后一次确认晚于所描述代码最后一次变更的页面，要存疑"
description: "写在代码之后的设计，没法用来检查代码；过时检测器也发现不了它，因为没有任何东西过时。把页面最后一次确认的时间与其代码最后一次变更的时间相比，以最低的严重程度报告，并允许作者写一条理由来消除提示，这条理由在页面下次确认时失效。"
tags: [staleness, after-the-fact, code, stamps]
x-okfbp-nav-title: "写在代码之后的文档"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/spot-docs-written-after-the-code.md
x-okfbp-source-sha256: "f9bab416a79df79a2bd42c4bead1d9a654ad7ac77c3f7c4e860425de92106d28"
---

# 最后一次确认晚于所描述代码最后一次变更的页面，要存疑

如果一个设计页面最后一次确认，晚于它所覆盖的代码最后一次变更，这个页面就可能是照着代码写的。这与过时正好相反，很容易漏掉。我们悄悄地报出来，由人决定怎么处理。

## 经过

设计页面本该是用来检查代码的依据。代码先写，页面事后照着写，页面就只是在重复代码做的事。它再也无法告诉你，代码做了设计从没打算做的事。

过时检测器找的是另一个方向：来源在页面之后变了。写在代码之后的页面，没有任何东西过时，所以能通过。见[可以用版本历史检测过时，不必在 frontmatter 里存哈希](staleness-from-history.md)。

## 我们的做法

每个页面带一个 stamp，记录它最后一次生成的时间。工具把这个时间与页面所覆盖代码的最后一次提交相比较。

```text
for each page P with a stamp and a list of code files:
    last_code = latest commit time over P's code files
    if P.stamp.time > last_code:
        report info  "written after the code" P
```

- **它只是提示。** 这条发现只出现在详细清单里，从不拦截。我们不想因为一个怀疑就让工作停下。
- **没有自己代码的页面，用它所派生自的页面的代码。**
- **有些页面除外：** 测试设计、标为由代码派生的页面、提案、已弃用的页面，以及代码还没有提交的页面。
- **作者是有意为之时，要说明。** 页面写上理由，以及这条理由针对的 stamp 时间。

```yaml
x-acme-after-code:
  reason: The code was a spike; this page is the design we are keeping.
  generated: "2027-01-10T10:00:00+09:00"
```

理由只属于某一个 stamp。页面再次 stamp 时，`generated` 就对不上了，这条发现会重新出现。这样，理由说的是页面的这个版本，不会变成永久的豁免。

这条发现出现时，把页面当作设计来读。如果代码做了页面没写的事，就改代码。如果这个先后顺序是有意的，就写下理由。

## 代价与不适用的场景

- **可能怀疑错。** 如果有人重新确认页面时 stamp 会跟着移动，它也可能因为无害的原因越过代码的时间。我们的检查分不出这两种情况。
- **看不出意图。** 比较只能得出两个时间戳的先后，别的什么也得不到。
- **只覆盖代码。** 先于实现写测试设计，是我们当作流程保持的规则，没有检查来强制。

## 证据

证据等级：推论 (`reasoned`)。这条规则是我们定的。我们在一个约有 360 个概念的 bundle 上运行过一次检查，它报了一个页面。我们没有核实这个页面是否真的写在代码之后，所以不知道这条发现有多精确，也不知道漏了多少。也没有证据表明，事后写的页面会带来更差的设计或更多的缺陷。

另见[为每个页面声明：与所述对象不一致时，修正哪一方](../trust/declare-which-side-gets-fixed.md)。
