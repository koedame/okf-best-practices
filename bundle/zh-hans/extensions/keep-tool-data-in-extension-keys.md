---
type: Practice
title: 把工具拥有的一切都放在 x- 键之下
description: 把工具的数据放在 x-<producer>- 键下，标准键只用于规范中规定的含义。这样任何 OKF 消费者都能读你的页面，规范的任何未来版本也不会与你的键冲突。
tags: [extensions, frontmatter, tools]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/keep-tool-data-in-extension-keys.md
x-okfbp-source-sha256: "5b68b1085bf58866d261dd0b6d1c99ad3dd4bf804f3b3597864c784fbb4743fd"
---

# 把工具拥有的一切都放在 x- 键之下

如果工具要把自己的数据写进 frontmatter，就把它们全部放在 `x-<producer>-` 键下。标准键只用于规范规定它们表示的含义。这样，从没听说过你的工具的消费者也能读每一个页面，你的键也不会与规范的未来版本冲突。

## 规范保证了什么

三条规则让这样做是安全的 (都来自 [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))：

- “未来的 OKF 版本不会定义以 `x-` 开头的键。”生产者应当把自己的键命名为 `x-<producer>-<name>` (§4.1)。
- 消费者不得因为某个它不认识的键而拒绝一个概念 (§4.1、§11)。
- 修改现有文件的生产者必须保留它不认识的键 (§4.1)。

不带 `x-` 的键，没有第一条保证。如果你今天发明了 `owner:` 或 `links:`，以后某个版本可能用同样的名称定义不同的含义，到那时你的页面说的就是你不想说的东西。

## 我们做了什么

我们的可追溯性工具会写入大量 frontmatter：带关系类型的文档间链接、每个被链接文档在上次检查时的指纹、文档所描述的代码路径，以及工具的文档结构的版本。它的接口列出了几十个键。每一个都以工具的前缀开头。它添加的唯一其他东西，是正文里的一条标记注释。

标准键里，它只写四个，而且只用它们在规范中的含义：`generated`、`verified`、`status` 和 `superseded_by` (§5.2、§5.4)。

```yaml
---
type: Module
title: Export pipeline
description: Turns stored records into the nightly export files.
status: stable
generated:
  by: team:acme
x-acme-paths: [src/export/]
x-acme-relations:
  - type: implements
    target: REQ-0012
    checked_fingerprint: 9b2e41c07d5a3f18
x-acme-fingerprint: 4c7d0e9a12b3f655
x-acme-shape-version: "3"
---
```

我们把工具的键分成两组，并把这个划分写了下来：

- **人写的键**：关系类型、目标、代码路径。由人手工编辑。
- **工具写的键**：指纹、每个目标的已检查指纹、`generated`、`verified`。没有人手工编辑它们；确认了某件事时，由工具重写它们。

这个划分不在规范里。它的存在，是为了让评审者能从 diff 里看出，是人改变了含义，还是工具记录了一次检查。

## 同一个仓库里的一个对照

我们并不是所有页面都这样做。一个约 1,000 张参考卡片的库，使用 `id` 和 `name` 这样的普通键，这些键写于我们采用 OKF 之前，由它们自己的一个脚本读取。官方验证器把每个这样的键都报告为一条信息级发现 (约 1,100 条)。我们保留了它们，因为重写卡片的 frontmatter，不值得去冒读取它们的脚本出问题的风险 ([在已有键之上添加键](../frontmatter/add-keys-without-breaking-existing-ones.md))。它们是合法的 OKF。它们同时也正是未来版本可能与之冲突的那种键。

## 代价，以及何时不要这样做

- 键会变长。`x-acme-relations` 输入起来没有 `relations` 舒服。
- 通用工具能看到你的键，但不理解它们。绘制 bundle graph 的查看器，不会从 `x-acme-relations` 画出一条边。如果某个关系对不运行你的工具的读者很重要，就同时在正文中把它写成普通链接；参见[通用工具会忽略你的扩展键](../limits/generic-tools-ignore-your-extensions.md)。
- 你仍然需要选好 producer 名称；参见[尽早选定前缀](choose-your-prefix-early.md)。

如果某个标准键的含义已经是你想要的，就用它，不要另发明一个扩展。已经有 `status: deprecated` 时，不要写 `x-acme-deprecated: true` (§5.4)。

如果你已有的 frontmatter 用的是其他脚本在读的普通键，采用 OKF 并不要求你重命名它们。保留它们，所有新增的东西都用 `x-`。

## 我们怎么知道

这是一个根据规范得出的论证，不是测量。我们从一开始就这样设计工具，所以没有可以对比的“之前”。冲突的风险是规范对 `x-` 键排除掉的东西；我们没有见过与普通键发生冲突的情况。键的数量和参考卡片的数量，来自我们自己的接口列表和一次验证器运行。
