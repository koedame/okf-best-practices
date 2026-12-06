---
type: Practice
title: 已迁移和未迁移的页面可以共存于同一个 bundle
description: 没有 type 的 Markdown 文件不是概念，消费者会跳过它，所以迁移到一半的 bundle 仍然符合规范。可以利用这一点逐步迁移，但要把例外清单保留在你的检查工具里，并在迁移结束时删掉它。
tags: [adoption, migration, conformance]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/mixed-bundles-are-valid.md
x-okfbp-source-sha256: "ffe46c587731ef7cb0d03bfc9c7ae6c16b34169d21b5717b70db4bc3194496e0"
---

# 已迁移和未迁移的页面可以共存于同一个 bundle

你不需要先完成迁移，才能让一个目录成为 bundle。没有非空 `type` 的 `.md` 文件不是概念：消费者会跳过它，它也不影响符合性 ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。新旧页面可以并排放在一起，放多久都行，直到迁移完成。

## 发生了什么

第一天，我们就把每个文档目录变成了 bundle，而其中约 360 个页面还没有 OKF frontmatter。什么都没有出问题。规范中关于什么算概念的规则是一条针对消费者的规则：文件必须以 `.md` 结尾，不能是保留名称，并且 frontmatter 中要有非空的 `type` (OKF v0.3 §3.2)。其他一切都被跳过。当每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且保留文件遵循各自的规则时，bundle 就符合规范 (OKF v0.3 §11)。一个没有 frontmatter 的未迁移页面，两条都通过。

同样的规则，也是 `README.md` 或智能体指令文件可以不带 frontmatter、放在 bundle 里面的原因。

## 我们做了什么

规范允许页面没有 `type`，我们自己的规则却不允许：迁移之后，每个页面都必须带有 `type`、`title` 和 `description`。迁移期间我们需要两者同时成立，所以检查工具读取一份待迁移清单，对列在其中的页面免检。

```
for page in bundle.markdown_files():
    if page.path matches any line in backlog:
        continue                      # allowed to lack frontmatter until migrated
    require(page.frontmatter, "type", "title", "description")
    require(page is linked from an index.md)
```

有两个细节很关键。

**为进行中的工作准备一条通配符行。** 一个约有 1,000 张参考卡片的集合，在我们迁移它的同时，仍被其他并行运行的任务扩充。把每张卡片逐一列出来，会与那些任务产生竞争。我们改为允许一条模式行：

```
reference-cards/cards/*.md
```

任何匹配它的卡片，即使没有 `type` 也能通过。等每张卡片都有了 `type`，我们就删掉这一行，卡片当天就开始接受完整的检查。

**去掉逃生通道。** 待迁移清单降到零时，我们删掉了清单文件、读取它的代码，以及把页面移出清单的辅助命令。比迁移活得更久的待迁移清单，会变成新页面用来躲避规则的地方。代码没了，没有 frontmatter 的新页面就会让检查失败。

## 代价，以及何时不要这样做

- **未迁移的页面对 OKF 消费者不可见。** 把 bundle 当作 OKF 来读取的智能体或工具，不会把它们当作概念，在它们迁移之前也不会通过 index 找到它们。在我们为期六天的迁移中，index 是不完整的。如果消费者现在就需要完整的集合，请在把它指向这个 bundle 之前先完成迁移。
- **验证器会发出警告。** 验证器应当对没有 `type` 的 `.md` 文件发出警告 (OKF v0.3 §3.2)，所以在你完成之前，每个未迁移的页面都会有一条警告。永远不会加上 frontmatter 的文件属于另一张带理由的表；见[排除要有理由](exclusions-need-reasons.md)。
- **通配符会藏住漏网之鱼。** 一条模式行会让你无意豁免的文件也被豁免。只在正在大量变动的文件夹上使用它，并在这个文件夹完成后立即去掉。

## 我们怎么知道

`experienced`。我们让混合 bundle 运行了六天，涉及多个目录和约 1,400 个页面（包括参考卡片），检查工具在每次变更时都会运行。没有 `type` 的文件的行为，规范里有说明 (OKF v0.3 §3.2, §11)；我们的经验与之相符。迁移本身见[一次迁移一个目录](migrate-one-directory-at-a-time.md)。
