---
type: Practice
title: 工具自己的数据一律放在 x- 键下
description: 工具的数据放在 x-<producer>- 键下，标准键只按规范规定的含义使用。这样任何 OKF 消费者都能读懂你的页面，规范将来的任何版本也不会与你的键冲突。
tags: [extensions, frontmatter, tools]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/keep-tool-data-in-extension-keys.md
x-okfbp-source-sha256: "8fc60fd0bf4f902aed2219f429c4c04366fc03a9210a9dec3957985e0a63b9c9"
---

# 工具自己的数据一律放在 x- 键下

工具要往 frontmatter 里写自己的数据时，应当全部放在 `x-<producer>-` 键下。标准键只按规范定义的含义使用。这样，从没听说过你的工具的消费者也能读懂每个页面，你的键也不会与规范的未来版本冲突。

## 规范的保证

以下三条规则保证了这种做法是安全的 (都出自 [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))：

- “未来的 OKF 版本不会定义以 `x-` 开头的键。”生产者应当把自己的键命名为 `x-<producer>-<name>` (§4.1)。
- 消费者不得因为存在不认识的键而拒绝概念 (§4.1、§11)。
- 生产者修改现有文件时，必须保留自己不认识的键 (§4.1)。

不带 `x-` 的键没有第一条保证。如果你今天自创了 `owner:` 或 `links:`，以后的某个版本可能会用同一个名称定义别的含义，到那时你的页面表达的就不是你想说的意思了。

## 我们的做法

我们的可追溯性工具会往 frontmatter 里写入大量内容：带关系类型的文档间链接、每个被链接文档在上次检查时的指纹、文档所描述的代码路径，以及工具自身文档结构的版本。它的接口列出了几十个键，每一个都以工具的前缀开头。除此之外，它只在正文里加一条标记注释。

标准键它只写四个，而且只按规范中的含义使用：`generated`、`verified`、`status` 和 `superseded_by` (§5.2、§5.4)。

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

工具的键分为两组，这个划分我们写成了文档：

- **人写的键**：关系类型、目标、代码路径。由人手工编辑。
- **工具写的键**：指纹、每个目标的已检查指纹、`generated`、`verified`。没有人手工编辑；确认了某件事时，由工具重写。

规范里没有这种划分。我们这样分，是为了让评审者从 diff 就能看出，是人改了含义，还是工具记录了一次检查。

## 同一个仓库里的反例

并不是我们所有的页面都这样做。一个约有 1,000 张参考卡片的库，用的是 `id`、`name` 这样的普通键。这些键在我们采用 OKF 之前就已写好，由卡片库自己的脚本读取。官方验证器对每张卡片报告一条信息级发现，共约 1,000 条，涉及约 7,300 处普通键的使用。我们没有改动它们，因为重写卡片的 frontmatter 有可能弄坏读取它们的脚本，不值得冒这个险 ([在已有键之上添加键](../frontmatter/add-keys-without-breaking-existing-ones.md))。它们是合法的 OKF，但也恰恰是未来版本可能与之冲突的那类键。

## 代价与不适用的场景

- 键会变长。输入 `x-acme-relations` 不如输入 `relations` 方便。
- 通用工具能看到你的键，但不理解它们。绘制 bundle 关系图的查看器，不会根据 `x-acme-relations` 画出边。如果某个关系对不运行你的工具的读者也很重要，就同时在正文里写成普通链接；参见[通用工具会忽略你的扩展键](../limits/generic-tools-ignore-your-extensions.md)。
- producer 名称仍然要选好；参见[尽早选定前缀](choose-your-prefix-early.md)。

如果某个标准键的含义正是你需要的，就直接用它，不要另造一个扩展键。已经有 `status: deprecated`，就不要再写 `x-acme-deprecated: true` (§5.4)。

如果现有的 frontmatter 里有其他脚本在读的普通键，采用 OKF 并不要求你给它们改名。保留它们，新增的内容一律用 `x-`。

## 证据

证据等级：推论 (`reasoned`)。这是根据规范得出的论证，不是测量结果。我们的工具从一开始就是这样设计的，所以没有“之前”可供对比。对 `x-` 键而言，冲突的风险已被规范排除；普通键发生冲突的情况，我们还没有见过。键的数量来自我们自己的接口列表。

参考卡片的数字是实测的：我们对自己保有的每个 bundle 运行了一次官方验证器。我们的工具写的 bundle 约有 3,400 个页面，没有出现关于普通键的发现。卡片每张出现一条发现，共约 1,000 条，涉及 8 个普通键名的约 7,300 处使用。这些键名都不是规范目前定义的顶层键，不过其中的 `id` 已经在 `sources` 的条目里使用 (OKF v0.3 §5.1)。这说明的是我们的 bundle 现在的状态，而不是本页的核心主张；核心主张讲的是未来版本可能怎么做。
