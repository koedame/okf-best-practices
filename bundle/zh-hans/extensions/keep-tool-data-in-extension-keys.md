---
type: Practice
title: 工具自己的数据一律放在 x- 键下
description: 工具的数据放在 x-<producer>- 键下，标准键只按规范规定的含义使用。这样任何 OKF 消费者都能读懂你的页面，规范以后的哪个版本都不会和你的键冲突。
tags: [extensions, frontmatter, tools]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/keep-tool-data-in-extension-keys.md
x-okfbp-source-sha256: "6e8cf8c67a81f3e5ad0b62e12d44b5aceef10399f0524bc684edcca193c0ae74"
---

# 工具自己的数据一律放在 x- 键下

如果工具要往 frontmatter 里写自己的数据，就全部放在 `x-<producer>-` 键下；标准键只按规范定义的含义使用。这样，即使消费者从没听说过你的工具，也能读懂每个页面，规范以后的版本也不会和你的键冲突。

## 规范的保证

这样做之所以安全，靠的是下面三条规则 (都出自 [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))：

- “未来的 OKF 版本不会定义以 `x-` 开头的键。”生产者应当把自己的键命名为 `x-<producer>-<name>` (§4.1)。
- 消费者不得因为存在不认识的键而拒绝概念 (§4.1、§11)。
- 生产者修改现有文件时，必须保留自己不认识的键 (§4.1)。

不带 `x-` 的键没有第一条保证。如果你今天自创了 `owner:` 或 `links:`，以后的某个版本可能会用同一个名称定义别的含义，到那时，你的页面说的就不是你本来的意思了。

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

我们把工具的键分成两组，并把这个划分写进了文档：

- **人写的键**：关系类型、目标、代码路径。由人手工编辑。
- **工具写的键**：指纹、每个目标的已检查指纹、`generated`、`verified`。没有人手工编辑；确认了某件事时，由工具重写。

规范里没有这种划分。我们这样分，是为了让评审者从 diff 就能看出，是人改了含义，还是工具记录了一次检查。

## 同一个仓库里的反例

并不是我们所有的页面都这样做。一个约有 1,000 张参考卡片的库，用的是 `id`、`name` 这样的普通键。这些键在我们采用 OKF 之前就已写好，由卡片库自己的脚本读取。官方验证器对每张卡片报告一条信息级发现，共约 1,000 条，涉及约 7,300 处普通键的使用。我们没有改动它们，因为重写卡片的 frontmatter 有可能弄坏读取它们的脚本，不值得冒这个险 ([往已有的键里加键](../frontmatter/add-keys-without-breaking-existing-ones.md))。它们是合法的 OKF，但未来版本可能撞上的，恰恰就是这类键。

## 代价与不适用的场景

- 键会变长。输入 `x-acme-relations` 不如输入 `relations` 方便。
- 通用工具看得到你的键，却不理解它们。画 bundle 关系图的查看器不会根据 `x-acme-relations` 画边。如果某个关系对不用你的工具的读者也很重要，就在正文里再写一个普通链接；参见[通用工具会忽略你的扩展键](../limits/generic-tools-ignore-your-extensions.md)。
- producer 名称仍然要选好；参见[尽早选定前缀](choose-your-prefix-early.md)。

如果某个标准键的含义正是你需要的，就直接用它，不要另造一个扩展键。已经有 `status: deprecated`，就不要再写 `x-acme-deprecated: true` (§5.4)。

如果现有的 frontmatter 里有别的脚本在读的普通键，采用 OKF 时不必给它们改名。保持原样，新加的内容一律用 `x-`。

## 证据

证据等级：推论 (`reasoned`)。这是根据规范得出的论证，不是测量结果。我们的工具从一开始就是这样设计的，所以没有“之前”可供对比。对 `x-` 键，规范已经排除了冲突的风险；普通键真的发生冲突，我们还没见过。键的数量来自我们自己的接口列表。

参考卡片的数字是实测的：我们对手上的每个 bundle 都跑了一次官方验证器。我们的工具写的 bundle 共约 3,400 个页面，没有一条关于普通键的发现；卡片则每张一条，共约 1,000 条，涉及 8 个普通键名，约 7,300 处使用。这些键名都不是规范目前定义的顶层键，不过其中的 `id` 已经用在 `sources` 的条目里 (OKF v0.3 §5.1)。这些数字说明的是我们的 bundle 现在的状态，而本页的核心主张讲的是未来版本可能怎么做。

我们还拿规范的修订历史对照了自己的文件。两次版本升级共新增了 12 个顶层键，例如 `status`、`generated`、`verified` 和 `sources`。我们取了约 400 个不属于 OKF 页面的 frontmatter 块：来自第三方软件包的文件，以及我们没用 OKF 工具写的文件，例如智能体定义和网站页面。其中没有一个把这 12 个名称之一用作普通键。我们的工具用到的约 40 个键名，去掉前缀之后，也没有一个与之重名。所以在我们的文件里，这条规则要防的冲突到目前为止还不会发生。

冲突会造成什么后果，我们在副本上做了检查，每种情况运行一次。我们把四个工具的值放到规范后来才定义的普通键下，例如 `status: checked` 和 `verified: true`。官方验证器对每一个都按规范的含义来读，并警告消费者会忽略这个值，或把页面视为不是最新的：4 个中 4 个。同样这四个值放在 `x-` 键下，没有引来任何警告；另加的第五个键，名称是规范没有定义的，也没有引来警告：5 个中 0 个。这些值是我们编造的，不是真实发生过的冲突。本页的核心主张仍是推论：这个机制确实存在，只是在我们的历史中还没有被触发过。
