---
type: Comparison
title: 相比纯 Markdown，OKF 换来类型、index 和检查
description: OKF 页面就是多了几行 frontmatter 的纯 Markdown 页面。区别在于：每个页面都有类型，每个目录都可以列出自己的页面，检查工具可以强制执行这两点。在我们故意埋入的 60 处写作错误中，我们的检查工具发现了全部 60 处，对纯 Markdown 做的链接检查发现了 20 处。如果没人会读 index，也没人会运行检查工具，纯 Markdown 就够了。
tags: [markdown, index, checks, comparison]
x-okfbp-nav-title: "OKF 与纯 Markdown"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-plain-markdown.md
x-okfbp-source-sha256: "259141037f024dca4c85e03027c18a2e52be89520fb21b2974282c6268ec17a3"
---

# 相比纯 Markdown，OKF 换来类型、index 和检查

OKF 并不取代 Markdown。一个概念就是一个 Markdown 文件，只是多了 YAML frontmatter，并在里面声明 `type` (OKF v0.3 §3.2、§4.1)。相比纯 Markdown，你多得到的是：每个页面都有类型，每个目录都有 index，而且这两点都能交给机器检查。代价是每个页面要在 index 里占一行，还得运行一个检查工具。

我们把约 360 个现有的纯 Markdown 页面按目录分批迁移到了 OKF，此后新页面都用 OKF 写。

就检查而言，本页的证据等级是实测 (`measured`)：我们在本指南的一份副本里故意埋入了 60 处写作错误，统计了每种检查各发现了多少。迁移的经过属于亲历 (`experienced`)。

## 纯 Markdown 更好的地方

- **没有额外负担**。新页面就是一个新文件，不用写 frontmatter，不用加 index 行，也不用通过检查。
- **所有工具读起来都一样**。渲染器、wiki、站点生成器和大小限制，都默认页面一开头就是正文。把文件发到别处时，最先出问题的就是 frontmatter (参见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md))。
- **没有版本变动**。Markdown 的写法不会变。OKF 还没到 1.0，次版本可能包含不兼容变更 (OKF v0.3 §12)。参见[两次升级里列出的四处不兼容变更，以及一处未列出的](../versions/four-breaking-changes-in-two-upgrades.md)。
- **搜索效果一样**。在我们的测试中，无论页面是纯 Markdown 还是 OKF 形态，智能体回答同样 24 个问题的结果都相同 (参见 [OKF 与搜索](okf-and-search.md))。

如果只有几个页面、由一个人维护，通常是这几点占上风。

## OKF 增加了什么

### 每个页面都有类型

`type` 是规范在任何情况下都要求的唯一一个键 (OKF v0.3 §4.1)。规范没有限定它的取值，消费者必须接受未知类型。我们为自己定了一个小词表，这样工具不读页面就能区分决策记录和操作指南。参见[固定 type 词表](../frontmatter/fix-the-type-vocabulary.md)。

### 每个目录都有 index

`index.md` 列出目录中的概念，每个概念一行，附上概念的 description (OKF v0.3 §8)。规范把 `title` 和 `description` 定为可选，我们则要求每个页面都写，这样 index 的每一行才有内容 (参见[要求三个键](../frontmatter/require-three-keys.md))。读一个 index 就能回答“关于这件事我们有什么？”，不必逐个打开文件。

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### 可以由机器检查的规则

纯 Markdown 里没有哪条规则能让检查工具拿来约束你。有了类型和 index，就有了好几条。我们写的检查工具在测试套件里运行，也在变更合入前运行，遇到以下情况会失败：

- 新页面没有 frontmatter，或者 `type` 不在我们的词表里，
- 页面无法从任何 index 到达，
- index 里的链接指向不存在的目标。

遇到无法到达的页面，它不只报告问题，还会输出需要添加的那一行：

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

对我们来说，这是最重要的区别。以前，“新页面要写摘要，而且必须列进 index”只是贡献指南里的一句话；现在它是一个会失败的测试。参见[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)。

## 两者之间可以逐步迁移

没有 frontmatter 或没有 `type` 的 `.md` 文件不是概念。消费者会跳过它，它也不影响符合性 (OKF v0.3 §3.2)。因此已迁移和未迁移的页面可以放在同一个 bundle 里，一次转换一个目录即可。参见[混合 bundle 也符合规范](../adopt/mixed-bundles-are-valid.md)。我们在决定迁移六天后，用一个下午转换了约 360 个页面：同时开着几个工作会话，各自负责不同的目录，其中 99% 的页面在约两个半小时内转换完毕。直到最后一个目录转换完成，已转换和未转换的页面一直并存，没有造成任何问题。

## 代价

- **每个页面都要一直占一行 index**。每增删一个页面，都要改一个 index。我们有两个文档 index，迁移完成时分别约有 180 行和 220 行，十天后涨到约 225 行和 230 行；另一个列出约 1,000 张参考卡片的 index 约有 1,000 行。参见 [index 会增长](../index-and-log/indexes-grow.md)。
- **要运行检查工具，还得让它保持够快**。页面达到约 1,700 个时，我们最早的检查工具每次运行要 4.0 到 4.9 秒。参见[让检查工具变快](../checks/make-the-checker-fast.md)。
- **与周边工具的衔接会出问题**。有个入口页面加上 frontmatter 后，它的大小检查失败了，因为检查把 frontmatter 也算了进去。发往 wiki 的页面原本会把 frontmatter 当成正文显示出来，所以我们先改了发送工具。两处修改都在 bundle 周边的工具里，不在 bundle 本身 (参见 [OKF 与 wiki](okf-and-a-wiki.md))。
- **对搜索本来就能找到答案的问题，答案准确率没有提高**。

## 测量内容：埋入的错误和智能体读者

我们复制了一份本指南 (约 170 个页面)，做成两个版本：一个是原样的 OKF 版本，另一个是去掉 frontmatter、删除所有 `index.md` 文件的纯文本版本。我们在两个版本里埋入同样的写作错误，每种 10 处，然后运行检查。纯文本版本用的是链接检查，这是纯 Markdown 唯一能用的通用检查。

| 埋入的错误 (每种 10 处) | OKF，我们的检查工具 | OKF，只用官方验证器 | 纯文本，链接检查 |
|---|---|---|---|
| 新页面没有列进任何 index | 10 | 0 | 0 |
| 页面没有 `description` | 10 | 0 | 0 |
| 页面没有 `type` | 10 | 10 | 0 |
| 链接指向不存在的文件 | 10 | 10 | 10 |
| 页面已删除，但别的页面仍链接到它 | 10 | 9 | 10 |
| `type` 不在我们的词表里 | 10 | 0 | 0 |
| **合计** | **60 处中 60 处** | **60 处中 29 处** | **60 处中 20 处** |

- **有了这种形态，规则才有地方落脚**。纯 Markdown 没有地方表达“每个页面都列进 index、写了摘要、属于已知的种类”，所以没有哪种检查能发现这几类错误。
- **单靠格式本身，得到的还不到一半**。官方验证器发现了缺少 `type` 的页面，以及页面里损坏的链接。它不检查 `index.md` 文件里的链接，所以漏掉了一个被删除的页面。未列进 index 的页面、缺少 description 的页面和未知类型之所以能被发现，只是因为我们在自己的检查工具里加了这些规则。

我们还让一个大语言模型智能体回答了关于本指南的 12 个问题，每个版本运行 4 次：6 个问“哪个页面讲这件事”，4 个问本指南没有涉及的主题，2 个要求列出某一节中某种类型的所有页面。有搜索工具 (`grep` 和 `find`) 时，两个版本都是 48 次中答对 48 次。OKF 版本平均用了 5.5 次工具调用，纯文本版本平均用了 6.5 次；只有 4 次运行，这点差距说明不了什么。连按类型列页面的问题，纯文本版本也答对了，因为本指南中同一类型的页面有相同的节标题。在智能体能搜索时，index 没有让它答得更准。

第一次尝试时，智能体只有读文件的工具，不能搜索，也不能列出目录。OKF 版本的运行顺着 index 读，48 次中答对 48 次。纯文本版本的运行一个页面也找不到，没有给出任何答案。这个条件不在我们的计划里，但它说明了 index 的用处：对不能搜索的读者来说，index 就是入口。

## 何时继续用纯 Markdown

如果没人会读 index、没人会运行检查工具，或者页面少到看一眼目录列表就知道有什么，就继续用纯 Markdown。如果你希望“每个页面都要列进 index 并写摘要”这样的规则靠测试来保证，而不是靠人记着，那就迁移到 OKF。

## 证据

证据等级：检查部分是实测 (`measured`)，迁移部分是亲历 (`experienced`)。埋入错误的那张表来自我们做的一次测试：一份本指南的副本，由我们写入的六种共 60 处错误，三种检查，由脚本打分。它说明的是检查能发现什么，而不是写作者各种错误的出现频率。智能体测试是每个版本运行 4 次，只用了一个模型，问题由一个人编写。页面数、迁移所花的时间和 index 的行数，都是从我们的历史记录中测得的。同一天，我们还给其他目录里的约 1,100 个页面加了 frontmatter，其中大部分是参考卡片，这些不计入“约 360”。检查工具在上文所列情况下会失败，这一点由它的测试覆盖。它实际拦下过多少次真实的变更，我们说不出来：在我们保留的两天测试日志里，bundle 检查的每一次失败都是需要更新的复查指纹，没有一次是缺少 frontmatter、未知类型、无法到达的页面或损坏的链接。我们没有测量迁移前后人找到一个页面要花多长时间。
