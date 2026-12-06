---
type: Practice
title: "记录检查后未改动的页面"
description: "有人判定页面无需修改之后，过时检测器仍会继续标记它，因为它监视的东西一样都没变。用一份台账记录“已检查，未改动”，以页面和每个依赖的内容为键；任何一方变化，条目就自动失效。"
tags: [staleness, ledger, review]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/record-checked-and-unchanged.md
x-okfbp-source-sha256: "100d5e81e99adf9be063846c38804f3926e0476bf74f65471ce5e480c6fe72aa"
---

# 记录检查后未改动的页面

评审者判定某个被标记的页面仍然正确，检测器并不知道。页面和依赖都和原来一模一样，所以下一次运行时同一条警告还会出现。要把这个判定记下来，并且与检查时的内容绑定，而不是与日期绑定。

## 经过

我们在这个问题造成损失之前就预见到了它。页面正文里提到的文件，如果在页面最后一次编辑后变了，我们的过时检测器就会标记该页面 (参见[可以用版本历史检测过时，不必在 frontmatter 里存哈希](staleness-from-history.md))。每周的评判会读被标记的页面，回答“是，要修”或“否，仍然正确”(参见[十次只对一次的过时警告不该阻断](low-precision-means-no-blocking.md))。

约十条警告里有九条的结论是“否”。“否”不会改变检测器看的任何东西：页面没有被编辑，基线也就不动。如果不记录，每个“否”下周都会被再问一遍，每周 20 个页面的预算就会花在已经确认过的页面上。

## 我们的做法

我们在 bundle 外的一个文件里维护台账。每个条目记下回答“否”那一刻页面和每个依赖的内容：

```json
{
  "guides/deploy-release.md": {
    "page_hash": "3b18e512c0d4",
    "dependency_hashes": {
      "tools/release.sh": "a9c04f7e1b22",
      "settings/release.yaml": "51d2be90f7a6"
    }
  }
}
```

只有条目仍然匹配时，才会屏蔽警告：

```text
suppressed(P) =
    ledger has an entry for P
    and content(P, now) == entry.page_hash
    and for every dependency D of P: content(D, now) == entry.dependency_hashes[D]
```

页面一旦被编辑，或者任何依赖再次变化，条目就不再匹配，页面会重新成为候选。不需要有人手动让条目失效，旧的“否”也掩盖不了之后的变化。

### 为什么不用 `verified`

规范里有记录检查的位置：带 `by` 和 `at` 的 `verified` 事件 (OKF v0.3 §5.2)。`verified` 事件的 `at` 不早于 `generated.at` 时算作当前有效 (OKF v0.3 §5.3)，而 `generated.at` 标记的是页面自身内容最后一次有意义的变化 (OKF v0.3 §5.2)。依赖的改动不会让这两个时间移动。所以把“已检查”记成 `verified`，依赖再次变化后它仍然有效，而这恰恰是我们要抓住的情况。这种记录必须以依赖的内容为键，frontmatter 放不下。

## 代价与不适用的场景

台账是 bundle 之外的工具状态。只读 bundle 的消费者看不到哪些页面检查过。我们可以接受这一点，因为台账只用来决定每周评判读哪些页面。

如果页面提到一个一直在变的文件，不管有没有台账，它每次变化后都会回到清单上。对这类页面，评判除了“修”和“不动”之外还有第三个选项：改写页面，少提几个文件，让它不再依赖本不需要追踪的东西。

如果检测器足够精确，大多数警告都会带来修复，就不需要台账。那时台账里记的多半只是例外，在议题里留一句简短评论可能就够了。

## 证据

证据等级：预判 (`anticipated`)。台账从第一周起就是每周评判的一部分，我们从没在没有台账的情况下运行过，所以无法统计它避免了多少重复警告。会重复出现的“否”的比例来自我们的精确率抽样：约 10% 的警告需要修复，所以约 90% 本来会被再问一遍。
