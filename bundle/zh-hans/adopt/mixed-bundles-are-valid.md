---
type: Practice
title: 已迁移和未迁移的页面可以共存于同一个 bundle
description: 没有 type 的 Markdown 文件不是概念，消费者会跳过它，所以迁移到一半的 bundle 仍然符合规范。可以借此逐步迁移，但要在检查工具里保留一份例外清单，并在迁移结束时删掉。
tags: [adoption, migration, conformance]
x-okfbp-nav-title: "已迁移与未迁移页面共存"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/mixed-bundles-are-valid.md
x-okfbp-source-sha256: "6017108f483f41a9f515e99bc878825aca5548802b4e901afca356d07c10351e"
---

# 已迁移和未迁移的页面可以共存于同一个 bundle

不必等迁移完成，目录就可以成为 bundle。没有非空 `type` 的 `.md` 文件不是概念：消费者会跳过它，它也不影响符合性 ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。迁移需要多久，新旧页面就可以并排放多久。

## 经过

第一天，我们就把每个文档目录都变成了 bundle，而其中约 360 个页面还没有 OKF frontmatter。结果什么都没坏。规范中“什么算概念”的规则是针对消费者的：文件必须以 `.md` 结尾，不能是保留名称，frontmatter 中要有非空的 `type` (OKF v0.3 §3.2)。其余文件一律跳过。只要每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，保留文件也各自符合自己的规则，bundle 就符合规范 (OKF v0.3 §11)。没有 frontmatter 的未迁移页面，两条都满足。

`README.md` 或智能体指令文件能不带 frontmatter 放在 bundle 里，也是因为同一条规则。

## 我们的做法

规范允许页面没有 `type`，我们自己的规则却不允许：迁移之后，每个页面都必须有 `type`、`title` 和 `description`。迁移期间两者都要满足，所以检查工具会读取一份待迁移清单，对清单上的页面免检。

```
for page in bundle.markdown_files():
    if page.path matches any line in backlog:
        continue                      # allowed to lack frontmatter until migrated
    require(page.frontmatter, "type", "title", "description")
    require(page is linked from an index.md)
```

有两个细节很关键。

**给进行中的工作留一条通配符行**。我们迁移一套约 1,000 张的参考卡片时，其他并行的任务还在不断往里添加新卡。逐张列出卡片会和那些任务冲突，所以我们允许写一条模式行：

```
reference-cards/cards/*.md
```

凡是匹配这一行的卡片，即使没有 `type` 也能通过检查。等所有卡片都有了 `type`，我们就删掉这一行，卡片当天就开始接受完整的检查。待迁移清单里自始至终只有这一条模式行。

**拆掉例外通道**。待迁移清单归零时，我们删掉了清单文件、读取它的代码，以及把页面移出清单的辅助命令。如果迁移结束后还留着待迁移清单，新页面就会躲进去，绕开规则。代码删掉之后，没有 frontmatter 的新页面就会让检查失败。

## 代价与不适用的场景

- **OKF 消费者看不到未迁移的页面**。把 bundle 当作 OKF 读取的智能体或工具，不会把这些页面当作概念，在迁移之前也无法通过 index 找到它们。在我们六天的迁移期间，index 一直不完整。如果消费者现在就需要完整的集合，先完成迁移，再让它读这个 bundle。
- **验证器会发出警告**。验证器应当对没有 `type` 的 `.md` 文件发出警告 (OKF v0.3 §3.2)，所以在迁移完成之前，每个未迁移的页面都会产生一条警告。永远不会加 frontmatter 的文件，应该列进另一张附带理由的表；见[排除要有理由](exclusions-need-reasons.md)。
- **通配符会放过漏网之鱼**。一条模式行也会豁免你本不想豁免的文件。只在正在大量变动的文件夹上使用，这个文件夹迁移完就立即删掉。

## 证据

证据等级：实测 (`measured`)。我们在一份文档副本上做了测量：11 个 bundle，约 1,700 个概念。我们按 0、10、25、50、90 和 100% 的比例，随机去掉一部分概念的 frontmatter，每个比例各做三组不同的随机选择，并对每份副本运行三个程序：官方验证器、与它一起发布的概念列举脚本，以及我们的检查工具。

| 没有 frontmatter 的页面 | 官方验证器：错误 | 官方验证器：缺少 `type` 的警告 | 随规范发布的扫描脚本列出的概念 | 我们的检查工具 (无待迁移清单) | 我们的检查工具 (去掉 frontmatter 的页面列入待迁移清单) |
|---|---|---|---|---|---|
| 0% | 0 | 约 340 (有意排除的文件) | 约 1,700 | 0 | 0 |
| 10% | 0 | 约 340 + 每个去掉 frontmatter 的页面 1 条 | 约 1,500 | 每个去掉 frontmatter 的页面 1 个 | 0 |
| 50% | 0 | 约 340 + 每个去掉 frontmatter 的页面 1 条 | 约 840 | 每个去掉 frontmatter 的页面 1 个 | 0 |
| 100% | 0 | 约 340 + 每个去掉 frontmatter 的页面 1 条 | 0 | 每个去掉 frontmatter 的页面 1 个 | 0 |

25% 和 90% 两个比例的结果规律相同，三组随机选择在每个比例下得到的数字也完全一样。在每个比例下，bundle 都符合规范，与 OKF v0.3 §3.2 和 §11 的规定一致；列举脚本列出的概念变少了；我们自己的规则之所以没有对每个未迁移页面都报失败，靠的正是待迁移清单。

其余数字来自待迁移清单文件的历史：决定当天约 360 个条目，六天后为零，含参考卡片在内约 1,400 个页面，一条模式行。这些数字针对的是我们的 bundle 和某一个版本的官方工具；换一个验证器，警告的措辞或计数方式可能不同。迁移过程本身见[一次迁移一个目录](migrate-one-directory-at-a-time.md)。
