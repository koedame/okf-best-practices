---
type: Practice
title: .okf.md 后缀只在与 frontmatter 一致时才有用
description: 把概念命名为 x.okf.md 是有效的 OKF；智能体不知道概念规则时，这个后缀让它的工具调用减半，但智能体会相信文件名。有两个文件名写错时，6 次运行全都列错了概念清单，我们运行的工具也没有一个标出这些文件名。除非同时检查文件名与 type 是否一致，否则继续用普通的 .md。
tags: [adoption, naming, paths, checks]
x-okfbp-nav-title: ".okf.md 后缀"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/okf-md-suffix.md
x-okfbp-source-sha256: "2f3514c24914fc468cfdc11d65ae7cdef756c08483afde1c9e663551f5924c37"
---

# .okf.md 后缀只在与 frontmatter 一致时才有用

把概念文件命名为 `x.okf.md` 而不是 `x.md`，是有效的 OKF，工具或智能体不用打开文件就能列出概念。但它不能代替读取 frontmatter，而且智能体会相信文件名，而不是文件本身。只有同时加上检查、确认每个文件名都与它的 `type` 一致时，才使用这个后缀。

## 经过

这个想法很有吸引力。在大部分 Markdown 都不是 OKF 的仓库里，读者不打开文件，就分不清哪个是概念、哪个是 README。有了后缀，这一点在文件列表、glob 和代码评审中都能直接看出来。

我们在使用之前先测试了这个想法。我们查了哪些工具接受这个后缀，在真实仓库中成本更低的判断方法已经能把概念找得多准，重命名要付出什么代价，以及大语言模型 (LLM) 编码智能体在有无后缀时各有什么表现。本站没有采用它，本站的 bundle 仍用普通的 `.md`。

## 规范和工具怎样对待这个后缀

文件名以 `.md` 结尾、不是 `index.md` 或 `log.md`、并且 frontmatter 带有非空的 `type` 时，这个文件就是概念 ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。`x.okf.md` 以 `.md` 结尾，所以符合条件。在规范中，这个后缀不带来任何含义。

不过它会改变 ID。概念的 ID 是它的路径去掉 `.md` 后缀 (OKF v0.3 §2)，所以 `tables/orders.okf.md` 的 ID 是 `tables/orders.okf`。根据 ID 生成 URL 的网站会发布 `/tables/orders.okf/`。

文件名先于 frontmatter 起决定作用。文件名不以 `.md` 结尾的文件，无论 frontmatter 写了什么，都不是概念 (OKF v0.3 §3.2)。[OKF 仓库中的一个议题](https://github.com/open-knowledge-format/open-knowledge-format/issues/42)报告了一套 830 个文件的文档，其中 802 个是 `.mdx`。官方验证器把一个唯一页面是 `.mdx` 的 bundle 判定为符合规范，概念数为零。

还要考虑的一点是[同一仓库中的一个提案](https://github.com/open-knowledge-format/open-knowledge-format/issues/41)：把整个 bundle 打包成单个文件，扩展名为 `.okf`。如果提案被接受，`x.okf.md` 是一个概念，而 `x.okf` 是一个打包的 bundle。

## 我们的做法

我们保留 `.md`，通过读取 frontmatter 找出概念。如果你想用这个后缀，例如在一个满是其他 Markdown 的仓库里新建 bundle，就加一项检查，在文件名与 frontmatter 不一致时失败：

```python
for f in markdown_files(bundle_root):          # skips dot-directories
    is_concept = (f.name not in ("index.md", "log.md")
                  and has_nonempty_type(read_frontmatter(f)))
    named_concept = f.name.endswith(".okf.md")
    if is_concept != named_concept:
        fail(f"{f}: name says concept={named_concept}, frontmatter says {is_concept}")
```

这项检查也能发现 `index.okf.md` 和 `log.okf.md`。它们不是保留名称，所以加了后缀，保留文件就变成了一个没有 type 的普通文件。

## 代价与不适用的场景

- **重命名会波及每一条链接**。在本站 bundle 的一个副本中 (五种语言，约 150 个英文概念)，重命名意味着改写约 3,300 条链接和约 600 个翻译键。不做这些改写，我们的检查工具会报出约 5,300 个错误。
- **ID 和 URL 会改变**。本站约 770 个页面 URL 全部变了。除非加上重定向，否则旧 URL 会失效。移动概念还要求在旧路径留一个已弃用的占位页 (OKF v0.3 §5.4)，也就是每个重命名的页面一个。
- **bundle 之外的路径会断**。脚本、规则和其他按路径指称概念的文档，也都要改成新名称。在我们的一个仓库中，bundle 之外的文件提到概念路径约 15,000 次。链接改写工具不会处理这些地方。
- **计数仍要打开文件**。按 `type` 统计概念需要 frontmatter，所以后缀只省下约 6% 的读取字节数，时间上没有可测出的节省。
- **文件名写错时没有任何提示**。我们运行过的工具，没有一个会比对文件名和 `type`。

不要为此重命名现有的 bundle。在干净的 bundle 里，后缀没有任何增益：对本站来说，排除 `index.md` 和 `log.md` 就已经得到准确的概念清单。只有在概念散落在大量其他 Markdown 文件之间、并且每次变更都运行文件名与 type 的检查时，才考虑使用它。

## 证据

证据等级：实测 (`measured`)。以上内容全部来自测量，测量对象是一个团队的仓库和一个虚构的仓库；换到你那里，数字可能不同。

- **接受情况**。官方验证器、官方的概念扫描器、我们的检查工具和网站构建都接受了重命名后的 bundle：新增错误 0 个，丢失概念 0 个。所有 ID 都多了 `.okf`。
- **成本更低的判断方法**。在一个约有 7,500 个纳入版本控制的 Markdown 文件的仓库里，约 4,900 个是概念。不解析 YAML，只要 frontmatter 块中有 `type:` 行就当作概念，这种做法只判错了 1 个文件：一个 YAML 无效的文件。在热缓存下，读取全部 frontmatter 约需 0.06 秒。解析 YAML 约需 6 秒，有无后缀都一样。
- **智能体**。一个 LLM 编码智能体编写并运行了一个脚本，列出一个虚构仓库中的概念，并按类型计数。这个仓库约有 40 个 Markdown 文件：20 个概念和 20 个陷阱文件。我们在 7 种条件下共运行了 42 次。

| 条件 | 概念清单完全正确 | 工具调用次数中位数 |
|---|---|---|
| 给出概念规则，全部为 `.md` | 6 次中 6 次 | 2 |
| 给出概念规则，说明了 `.okf.md` | 6 次中 6 次 | 2 |
| 给出概念规则，未说明 `.okf.md` | 6 次中 6 次 | 2 |
| 给出概念规则，两个文件名写错 | 6 次中 6 次 | 2 |
| 未给出规则，全部为 `.md` | 6 次中 6 次 | 4.5 |
| 未给出规则，说明了 `.okf.md` | 6 次中 6 次 | 2 |
| 未给出规则，两个文件名写错 | 6 次中 0 次 | 4 |

提示中给出概念规则时，后缀没有改变任何结果。没有给出规则时，后缀让工具调用次数、耗时和输入词元都减半，但没有提高准确率。当一个概念保留 `.md`、一个没有 type 的文件被命名为 `.okf.md` 时，每次运行都相信了文件名：6 次全都漏掉了那个概念，其中 1 次还把那个没有 type 的文件列了进去。没有给出规则的几种条件，是在最初 24 次运行之后才加的；我们在运行它们之前就定好了合格线。

- **工具对错误文件名的反应**。没有 type 的 `.okf.md` 文件没有让验证器的输出发生任何变化。保留为 `.md` 的概念只通过损坏的链接暴露出来，而不是通过它的文件名。

不重命名的迁移方法见[迁移时保留文件名和位置](keep-paths-stable.md)。为什么 bundle 中允许有没有 type 的 `.md`，见[已迁移和未迁移的页面可以共存于同一个 bundle](mixed-bundles-are-valid.md)。
