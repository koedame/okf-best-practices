---
type: Practice
title: 检查每个概念能否从 index 到达，并打印缺失的那一行
description: 规范不要求 index，但没有任何 index 链接到的页面，读者就找不到。把“能否从根 index 到达”做成检查，并让检查打印出要添加的那一行，以及应该加到哪个 index 文件。
tags: [index, checks, agents]
x-okfbp-nav-title: "概念能从 index 到达"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/every-concept-reachable-from-an-index.md
x-okfbp-source-sha256: "a0f68b25240e7262b176656461ec9ccec379f16a290f5439508f8bbe59def66a"
---

# 检查每个概念能否从 index 到达，并打印缺失的那一行

读者从 bundle 根目录的 `index.md` 读起，只能看到各级 index 链接到的页面。所以我们把“每个概念都能从根 index 到达”做成了一项检查。哪个页面到达不了，检查就打印出补上它所需的那一行，写作者照着复制就行，不用自己拼。

## 规范留给你决定的部分

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 index 定为可选。`index.md` 可以放在 bundle 的任何一层，也可以由生产者自动生成 (OKF v0.3 §8)。消费者不得因为缺少 `index.md` 而拒绝 bundle，还可以自己构建 index (OKF v0.3 §8、§11)。所以可到达性不属于符合性规则。之所以要自己加上这条规则，是因为你的读者，无论是人还是智能体，都从 index 开始读。

## 经过

我们有许多页面是编码智能体写的或改的。反复出现的错误都很小，也很机械：新页面没加进任何 index，`type` 不在我们的词表里，相对路径从错误的目录算起。这条规则我们早就写了下来 (“把页面加入 index”)。可是写成文字的规则，到了要紧的时候不一定有人去读；缺一行 index 又不会造成任何看得见的故障，所以一直没人发现，直到有人去找这个页面。

加这项检查之前，我们的操作指南页面没有 index 文件，入口是一张参考表，放在始终加载的指令里。约 150 个操作指南页面中，约 60 个列在那张表里，另有 5 个 (3%) 在任何其他文件里都没人提到。这 5 个页面，读者只有专门去搜才找得到。

## 我们的做法

检查工具从 bundle 根目录的 `index.md` 出发，顺着 index 文件里的链接往下走，把走到的概念逐个标记。遇到没走到的概念，就从页面所在的目录往上找最近的 `index.md`，打印出应该加进去的那一行。这一行取页面自己的 `title` 和 `description`，按规范给出的 index 条目格式生成 (OKF v0.3 §8)。

```text
cards/retry-with-jitter.md: not reachable from index.md. Add this line to cards/index.md:
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay so that clients that failed together do not retry together.
```

用伪代码表示：

```python
reached = follow_index_links(bundle / "index.md")    # root index, then each index it links to
for page in concepts(bundle):
    if page in reached:
        continue
    index = nearest_index(page)                       # first index.md walking up from the page
    target = relpath(page, index.parent)
    print(f"{page}: not reachable from index.md. Add this line to {index}:")
    print(f"* [{page.title}]({target}) - {page.description}")
```

bundle 一大，加到“最近的 index”就很重要。卡片该进卡片的 index，而不是进根 index、和各节标题挤在一起。加到哪里本来是写作者要做的第二个决定，也很容易做错；检查直接打印出目标位置，这个决定就省掉了。

同一项检查还会对我们遇到过的其他 index 问题报错：

- index 里的链接指向不存在的文件
- bundle 没有根 `index.md`
- 根 `index.md` 缺少 `okf_version`，而规范说生产者应当写上它 (OKF v0.3 §8.1)
- 根以下的 `index.md` 带有 frontmatter，而规范规定只有根 index 才带 frontmatter (OKF v0.3 §8)

这项检查启用以来，受检查的 bundle 里手工新增了约 100 个页面，分散在约 85 次提交里。另有约 130 个生成的页面是一次提交里成批加进来的，我们单独计算。

- 手工新增的页面中，有 95 个 (98%) 在新增的那次提交里就加上了 index 链接，而且全都按检查的要求，加在最近的 index 里。
- 另外 2 个由下一次提交补上了链接，间隔不到一分钟。
- 这 95 行 index 中有 66 行 (69%) 与检查打印出的那一行完全相同。其余 29 行里，写作者缩短或改写了 description (18 行)、title (1 行)，或两者都改了 (10 行)。这些行照样能通过，因为检查要求的是有链接，而不是照抄打印出来的措辞。

目前，这项检查在所有受检查的 bundle 里都没有报告无法到达的页面。

检查拦住写作者时，写作者照着一张表来改。表里的消息和修复方法与检查完全一致，所以检查和文字说明不会互相矛盾。参见[让检查工具打印出要添加的那一行](../agents/let-the-checker-write-the-line.md)和[用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md)。

## 代价与不适用的场景

每新增一个页面要加一行 index，每删除一个页面要删一行。检查工具要读每个 bundle 里的每个页面，文件多到几千个时，速度就成了问题；参见[让检查工具变快](../checks/make-the-checker-fast.md)。打印出来的那一行好不好，取决于页面的 `description`，这也是我们要求必须写 description 的原因之一；参见[要求三个键](../frontmatter/require-three-keys.md)。

如果你的 index 是根据 frontmatter 生成的 (规范允许这样做，见 OKF v0.3 §8)，每个页面天然就能到达，用不着这项检查。直接生成 index 就行。

## 证据

证据等级：实测 (`measured`)。我们在一个小团队维护的一个仓库的版本历史里测量了这些数字。

- 之前：取加这项检查之前那一版的操作指南页面，约 150 个，看每个页面的文件名是否出现在入口表里，或出现在其他任何 Markdown 文件里。统计一次。
- 之后：取检查启用以来新增到受检查 bundle 里的每个页面，约 230 个，看同一次提交是否加了一行链接到它的 index。只要 bundle 里有某个 index 文件链接到该页面，我们就算它可到达，没有从根 index 沿着各级 index 逐层追踪。我们把每一行 index 与那次提交时检查会打印出的那一行作了比较。对历史完整过了一遍。

检查在提交之前拦住过写作者多少次，我们没法统计：检查在变更提交之前运行，这些运行不留记录。所以这些数字反映的是有了检查之后的结果，而不是检查拦下了多少错误。“之前”的数字来自另一种安排 (用一张表而不是 index 文件)，所以不是受控的比较。读者是否更常找到页面，我们没有测量。上面列出的其他错误 (例如 `type` 不在词表内) 不在本页的统计范围内。
