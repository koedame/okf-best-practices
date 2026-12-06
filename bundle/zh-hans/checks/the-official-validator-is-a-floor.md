---
type: Practice
title: "通过官方验证器只是起点"
description: "官方验证器判定我们的 14 个 bundle 全部符合规范，并指出 11 处真实的链接错误，我们已修复。真正耗费我们时间的问题，来自规范留给各团队自行决定的规则，这些规则需要你自己的检查。"
tags: [checks, validation, conformance]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/the-official-validator-is-a-floor.md
x-okfbp-source-sha256: "9da001108a52b51503f4d71d48bdf2a48ed349429efb75b0f6fedfa56c090276"
---

# 通过官方验证器只是起点

运行官方验证器，修复它发现的问题，并让它保持绿色。然后要预期，你真正的问题来自它不去看的地方：你的团队在规范之上增加的规则。在我们的 bundle 里，验证器做好了它的工作，找出了真实的错误。而每一起耗费我们时间的事件，都出在我们自己的规则里。

## 官方验证器检查什么

随规范仓库一起提供的验证器，按规范的定义检查符合性，并把其他发现作为警告和提示性说明报告。符合性被有意定得很小。当每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且保留文件 `index.md` 和 `log.md` 遵循各自的章节时，bundle 就是符合规范的 ([OKF v0.3 §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。概念上只有 `type` 是必需的 (§4.1)。

这是有意为之。规范把大多数选择留给各个团队：有哪些类型、除 `type` 之外还要求哪些键、description 必须说什么、页面什么时候算过时。

## 我们运行了什么，发现了什么

我们对自己全部 14 个 bundle 运行了官方验证器。

- **错误：0**。14 个 bundle 全部符合规范。
- **我们修复的发现：11 项。**
  - 10 个 `superseded_by` 的值写成了从仓库根目录出发的路径，在 bundle 内无法解析。规范从页面所在目录，或者从以前导 `/` 表示的 bundle 根目录来解析它们 (§6, §6.2)。其中一个还指向了一个不存在的文件名。
  - 1 个链接只在另一个系统的网页界面里有效，在 bundle 内无效。

  我们还把 `superseded_by` 规则加进了自己的检查工具，让它在验证器看到之前就被拦下。
- **我们有意保留的发现：约 3,000 项**。每一类都是我们写下来的选择：

| 发现 | 约数 | 位置 | 我们保留的原因 |
|---|---|---|---|
| `sources` 条目没有 `resource` | 1,500 | 一套参考卡片库 | 卡片的 `sources` 有自己的结构，由它们自己的脚本读取 |
| 键没有 `x-` 前缀 (提示性) | 1,100 | 同一批卡片 | 重写它们的 frontmatter 不值得冒这个风险 |
| 不是概念的 `.md` 文件 | 340 | 模板、生成的输出 | 列在带理由的排除表里；规范要求验证器对此警告 (§3.2) |
| 脚注没有对应的 `sources` 条目 | 17 | 操作指南页面 | 普通的 Markdown 脚注；我们只在设计页面上使用 `sources` |

后来我们又对其中六个 bundle 运行了第二个由社区维护的验证器。六个都符合规范；它唯一的警告，就是已被有意排除的那些生成文件。它会检查几项我们自己的检查工具不查的内容 (已超过 `stale_after`、没有偏移量的时间戳、用逗号分隔的 `tags`)；在我们运行它的 bundle 上，这些都没有发现问题。

我们没有把官方验证器作为第二道门槛加进流水线。它报告的错误为零，唯一一类真实发现现在也已由我们的检查工具覆盖。再加上它，只会多出一个 YAML 库依赖和第二个要维护的检查工具，却抓不到任何新问题。如果它重新开始发现真实问题，我们会把它加上。

如果两个都运行，请把它们作为独立的步骤，这样失败时就能看出被违反的是规范，还是你自己的规则：

```yaml
# .ci/docs.yml (illustrative)
docs-conformance:          # the specification's rules
  run: python3 -I vendor/okf/validate.py docs/ --json
  on: [pull_request]
docs-house-rules:          # the rules your team added
  run: ./tools/check-bundle docs/
  on: [pull_request, push_to_main]
```

## 问题实际来自哪里

耗费我们时间的事件，全都出在规范里没有的规则上：

- 描述配置文件的页面没有 stamp，主分支持续报红约 2.5 小时 ([没有重新 stamp 的变更让主分支报红 2.5 小时](unstamped-changes-break-main.md))。
- 一条“每个测试都必须关联到设计”的规则拦住了不相关的工作 ([一个没有关联的测试，不该拦住所有人的工作](dont-block-unrelated-work.md))。
- 我们改写 frontmatter 的工具弄坏了四种手写的 YAML 形式。只有在真实 bundle 上做往返测试才暴露了这一点；输入符合规范，并不能说明工具会对它做什么 ([保留你没有动过的每一个字节](../extensions/preserve-what-you-did-not-touch.md))。
- 从模板复制来的 `type` 被遗留成了 `Template` ([遗留的模板 type](../frontmatter/template-type-left-behind.md))。

这些都不是符合性失败。针对规范的验证器无从知道你的 stamp 规则、你的 type 词表，或者你的链接策略。

## 代价，以及何时不适用

运行官方验证器需要带 YAML 库的 Python 环境。第一次运行会要求你做决定：对每一类警告，是修复还是保留，并把理由写在下一个人能找到的地方。

如果你的团队没有在规范之外增加任何规则，验证器就是全部的检查，这也是个不错的位置。

## 我们怎么知道

这是测量得到的：对 14 个 bundle 运行了一次官方验证器，对其中六个运行了一次社区验证器。上面的计数来自这些运行，已取整。事件清单来自同一时期我们自己的记录。你的 bundle 会产生不同的警告；在决定保留什么之前，先在你的 bundle 上运行验证器。
