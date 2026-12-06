---
type: Comparison
title: 相比纯 Markdown，OKF 换来类型、index 和检查
description: OKF 页面就是多了几行 frontmatter 的纯 Markdown 页面。区别在于：每个页面都有类型，每个目录都可以列出自己的页面，检查工具可以强制执行这两点。如果没人会读 index，也没人会运行检查工具，纯 Markdown 就够了。
tags: [markdown, index, checks, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-plain-markdown.md
x-okfbp-source-sha256: "ca641dc02149d8b4581d0d987020182014de2b5e76eefa112f9eb1e1e72e967f"
---

# 相比纯 Markdown，OKF 换来类型、index 和检查

OKF 不取代 Markdown。概念就是带有声明 `type` 的 YAML frontmatter 的 Markdown 文件 (OKF v0.3 §3.2、§4.1)。相比纯 Markdown，你得到的是每个页面上的类型、每个目录的 index，以及由机器检查这两者的能力。你付出的是每个页面在 index 里的一行，以及一个要运行的检查工具。

我们把约 360 个现有的纯 Markdown 页面一个目录一个目录地迁移到了 OKF，此后新写的页面都用 OKF。

## 纯 Markdown 更好的地方

- **没有额外负担**。新页面就是一个新文件。不用写 frontmatter，不用添加 index 行，也不用通过检查。
- **每个工具读起来都一样**。渲染器、wiki、站点生成器和大小限制，都预期页面以正文内容开头。把文件发到别处时，最先出问题的就是 frontmatter (参见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md))。
- **没有版本变动**。Markdown 不会在你脚下变化。OKF 还没到 1.0，次版本可能包含不兼容变更 (OKF v0.3 §12)。参见[两次升级里的四处不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md)。
- **搜索同样有效**。在我们的测试中，智能体对纯页面和 OKF 形态的页面回答同样的 24 个问题，效果相同 (参见 [OKF 与搜索](okf-and-search.md))。

对于一个人维护的少量页面，这几点通常占上风。

## OKF 增加了什么

### 每个页面上的类型

`type` 是规范始终要求的唯一一个键 (OKF v0.3 §4.1)。规范没有固定它的取值；消费者必须接受未知的类型。我们固定了自己的一个小词表，这样工具不必读页面就能区分决策记录和操作指南页面。参见[固定 type 词表](../frontmatter/fix-the-type-vocabulary.md)。

### 每个目录的 index

`index.md` 以每个概念一行的形式列出目录中的概念，并附上概念的 description (OKF v0.3 §8)。规范把 `title` 和 `description` 留作可选，我们则要求每个页面都有，这样 index 的每一行才有内容可说 (参见[要求三个键](../frontmatter/require-three-keys.md))。读一个 index，就能回答“关于这件事我们有什么？”，不必打开每个文件。

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### 机器可以检查的东西

纯 Markdown 没有检查工具能拿来约束你的规则。有了类型和 index，就有好几条。我们写的检查工具在测试套件中运行，也在变更落地前运行，遇到下面的情况会失败：

- 新页面没有 frontmatter，或者 `type` 不在我们的词表内，
- 没有任何 index 能到达的页面，
- 指向不存在之处的 index 链接。

对于无法到达的页面，它不只打印问题，还打印需要添加的那一行：

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

这是对我们最重要的区别。以前，“新页面需要摘要，并且必须列出来”只是贡献指南里的一句话。现在它是一个会失败的测试。参见[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)。

## 在两者之间迁移可以循序渐进

没有 frontmatter、或者没有 `type` 的 `.md` 文件不是概念。消费者会跳过它，它也不影响符合性 (OKF v0.3 §3.2)。因此已迁移和未迁移的页面可以放在同一个 bundle 里，你可以一次转换一个目录。参见[混合 bundle 是有效的](../adopt/mixed-bundles-are-valid.md)。我们在一周内转换了约 360 个页面，每个页面都读过一遍，以便写出它的 description。

## 代价

- **每个页面永远要有一行 index**。每新增或删除一个页面，都会改动一个 index。我们有两个 index 增长到约 220 行和 230 行，有一个列出约 1,000 张参考卡片的 index 约有 1,000 行。参见 [index 会增长](../index-and-log/indexes-grow.md)。
- **一个要运行、还要保持快速的检查工具**。在约 1,700 个页面时，我们最早的检查工具每次运行要超过四秒，而它被调用了数百次。参见[让检查工具变快](../checks/make-the-checker-fast.md)。
- **边缘处的破损**。统计行数的大小检查在加上 frontmatter 之后失败了一次，发到 wiki 的页面把 frontmatter 显示成了文字。两者都需要修改 bundle 周边的工具。
- **对搜索本来就能找到答案的问题，回答准确率没有提高。**

## 何时继续用纯 Markdown

如果没人会读 index，没人会运行检查工具，或者页面少到看一眼目录列表就知道有哪些内容，那就继续用纯 Markdown。如果你希望“每个页面都被列出并有摘要”这样的规则由测试而不是靠记忆来执行，再迁移到 OKF。

## 我们怎么知道

`experienced`：我们迁移了约 360 个页面，此后每次变更都运行检查工具。index 的行数是测量值。我们没有测量过迁移前后读者的用时或查找成功率。
