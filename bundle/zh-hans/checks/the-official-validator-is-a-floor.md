---
type: Practice
title: "通过官方验证器只是起点"
description: "官方验证器判定我们的 14 个 bundle 全部符合规范，还指出了 11 处真实的链接错误，我们都已修复。真正耗费时间的问题来自规范留给各团队自行决定的规则，这些规则要靠你自己的检查。"
tags: [checks, validation, conformance]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/the-official-validator-is-a-floor.md
x-okfbp-source-sha256: "2d51b7b6add8eb4aaf4e249cc02aa0b815a998ac8fb4f64d941a13d0e83f9b1f"
---

# 通过官方验证器只是起点

运行官方验证器，修好它发现的问题，并让它一直保持绿色。然后要有心理准备：真正的问题会出在它不看的地方，也就是你的团队在规范之上加的规则。在我们的 bundle 上，验证器尽到了职责，找出了真实的错误；而每一起耗费我们时间的事故，都出在我们自己的规则上。

## 官方验证器检查什么

规范仓库附带的验证器按规范的定义检查符合性，其他发现则作为警告和提示报告。符合性有意定得很窄：每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，保留文件 `index.md` 和 `log.md` 遵循各自的章节，bundle 就符合规范 ([OKF v0.3 §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。概念只有 `type` 是必需的 (§4.1)。

这是有意的设计。规范把大多数选择留给各团队：有哪些类型、除 `type` 之外还要求哪些键、description 必须写什么、页面什么时候算过时。

## 运行结果

我们对自己全部 14 个 bundle 运行了官方验证器。

- **错误：0**。14 个 bundle 全部符合规范。
- **修复的发现：11 项**。
  - 10 个 `superseded_by` 的值写成了从仓库根目录出发的路径，在 bundle 内解析不了。规范从页面所在目录解析这些值，以前导 `/` 开头时则从 bundle 根目录解析 (§6, §6.2)。其中一个还指向了不存在的文件名。
  - 1 个链接只在另一个系统的网页界面里有效，在 bundle 内无效。

  我们还把 `superseded_by` 规则加进了自己的检查工具，让这类问题在验证器之前就被拦下。
- **有意保留的发现：约 3,000 项**。每一类都是我们写明了理由的选择：

| 发现 | 约数 | 位置 | 保留的原因 |
|---|---|---|---|
| `sources` 条目没有 `resource` | 1,500 | 一套参考卡片库 | 卡片的 `sources` 有自己的结构，由专门的脚本读取 |
| 键没有 `x-` 前缀 (提示) | 1,100 | 约 1,000 条在同一批卡片上，其余在另一个 bundle 里 | 为此重写它们的 frontmatter，不值得冒这个风险 |
| 不是概念的 `.md` 文件 | 340 | 模板、生成的输出 | 已列入附有理由的排除表；规范要求验证器对此发出警告 (§3.2) |
| 脚注没有对应的 `sources` 条目 | 17 | 操作指南页面 | 普通的 Markdown 脚注；`sources` 只用在设计页面上 |

后来我们又用一个社区维护的验证器检查了其中六个 bundle。六个都符合规范，唯一的警告就是那些已被有意排除的生成文件。它会检查几项我们自己的检查工具不查的内容 (超过 `stale_after`、时间戳没有时区偏移、`tags` 用逗号分隔)，在这几个 bundle 上都没有发现问题。

我们没有把官方验证器加进流水线作为第二道门槛。它报告的错误为零，唯一一类真实发现现在也已由我们的检查工具覆盖。加上它，只会多一个 YAML 库依赖和一个要维护的检查工具，却抓不到新问题。如果它再次发现真实问题，我们会把它加上。

如果两个都运行，就把它们分成独立的步骤，这样一旦失败，能看出违反的是规范还是你自己的规则：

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

耗费我们时间的事故，全都出在规范之外的规则上：

- 描述配置文件的页面没有 stamp，主分支报红 2 小时 39 分钟 ([变更没有重新 stamp，主分支报红了 2 小时 39 分钟](unstamped-changes-break-main.md))。
- “每个测试都必须关联到设计”的规则拦住了不相关的工作 ([一个没有关联的测试，不该拦住所有人的工作](dont-block-unrelated-work.md))。
- 我们改写 frontmatter 的工具弄坏了四种手写的 YAML 写法，直到在真实 bundle 上做往返测试才暴露出来；输入符合规范，并不说明工具会怎样处理它 ([保留你没有动过的内容](../extensions/preserve-what-you-did-not-touch.md))。
- 从模板复制来的页面，`type` 还留着 `Template` ([遗留的模板 type](../frontmatter/template-type-left-behind.md))。

这些都不是符合性问题。只依据规范的验证器，不可能知道你的 stamp 规则、type 词表或链接策略。

## 代价与不适用的场景

运行官方验证器需要装有 YAML 库的 Python 环境。第一次运行就要做决定：每一类警告是修复还是保留，并把理由写在下一个人找得到的地方。

如果团队没有在规范之外加任何规则，验证器就是全部的检查，这样也挺好。

你自己的规则，只有在有东西可查的地方才算底线。在 12 个小型项目 bundle (每个 4 到 11 份文档) 中，官方验证器判定每个 bundle 都符合规范，而我们的 12 条内部规则，每一条适用的文档都是 0 份，因为这些 bundle 里只有笔记和安全记录。其中 6 个 bundle 的两项检查都绿了 8 天，却什么也没有确认 ([检查对象为零不算通过](zero-subjects-is-not-a-pass.md))。在另一个小型 bundle 中，有一个页面的 `status` 不在规范规定的三个值之内 (OKF v0.3 §5.4)，我们自己的检查工具当时对此什么也没有报告；此后它增加了对这类值的警告。

## 证据

证据等级：实测 (`measured`)。我们用官方验证器检查了 14 个 bundle 一次，用社区验证器检查了其中六个一次。上面的计数来自这些运行，已取整。事故清单来自同一时期我们自己的记录。后来，我们在那 12 个小型项目 bundle 上把官方验证器和我们自己的检查工具各运行了一次：全部符合规范，状态报告显示 12 条内部规则每一条都是 0/0。你的 bundle 会产生不同的警告；决定保留哪些之前，先在自己的 bundle 上运行验证器。
