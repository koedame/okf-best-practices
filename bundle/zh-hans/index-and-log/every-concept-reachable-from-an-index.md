---
type: Practice
title: 检查每个概念都能从 index 到达，并打印缺失的那一行
description: 规范不要求 index，但没有任何 index 链接的页面，读者找不到。把“从根 index 可到达”做成检查，并让检查打印出要添加的那一行和应添加到的 index 文件。
tags: [index, checks, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/every-concept-reachable-from-an-index.md
x-okfbp-source-sha256: "b54ce4f729298812ab86c8fcb3755f90b3624d375c25a6ca00ef712765d5e5f9"
---

# 检查每个概念都能从 index 到达，并打印缺失的那一行

从 bundle 的根 `index.md` 开始读的读者，只能看到各级 index 链接到的页面。我们把“每个概念都能从根 index 到达”做成了一项检查。页面不可到达时，检查会打印修复它的那一行，写作者直接复制即可，不必自己组织。

## 规范留给你的部分

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 index 定为可选。`index.md` 可以出现在 bundle 的任何一层，生产者也可以自动生成它 (OKF v0.3 §8)。消费者不得因为缺少 `index.md` 而拒绝一个 bundle，还可以自己构建一个 (OKF v0.3 §8、§11)。所以可到达性不属于符合性规则。你要加上这条规则，是因为你的读者 (人和智能体) 都从 index 开始读。

## 发生了什么

我们的许多页面由编码智能体编写或编辑。反复出现的错误都很小，而且是机械性的：新页面没有出现在任何 index 里，`type` 不在我们的词表内，相对路径从错误的目录写起。规则我们早就写下了 (“把页面加入 index”)。写下的规则并不总在关键时刻被读到，而缺一行 index 不会让任何东西明显出错，所以直到有人去找这个页面才发现。

## 我们做了什么

检查工具从 bundle 的根 `index.md` 出发，沿着 index 文件里的链接走，标记它到达的每个概念。对每个没有到达的概念，它从页面所在目录向上找最近的 `index.md`，打印应加到那里的一行。这一行由页面自己的 `title` 和 `description` 按规范给出的 index 条目形式生成 (OKF v0.3 §8)。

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

在大型 bundle 里，“最近的 index”很重要。一张卡片应该放进卡片的 index，而不是放进根 index、挤在各节标题旁边。直接打印目的地，就省掉了写作者原本很容易判断错的第二个决定。

同一项检查还会对我们见过的其他 index 问题报错：

- index 中的链接指向不存在的文件
- bundle 没有根 `index.md`
- 根 `index.md` 缺少 `okf_version`，而规范说生产者应当包含它 (OKF v0.3 §8.1)
- 根以下的 `index.md` 带有 frontmatter，而规范把 frontmatter 保留给根 (OKF v0.3 §8)

检查拦住写作者时，写作者遵循的规则是一张消息和修复方法完全相同的表，所以检查和文字不会互相矛盾。参见[让检查工具打印出要添加的那一行](../agents/let-the-checker-write-the-line.md)和[用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md)。

## 代价，以及何时不要这样做

每新增一个页面要加一行 index，每删除一个页面要删一行。检查工具会读取每个 bundle 中的每个页面，文件达到几千个时它的速度就变得重要；参见[让检查工具变快](../checks/make-the-checker-fast.md)。打印出来的那一行，质量取决于页面的 `description`，这也是我们要求填写它的原因之一；参见[要求 title 和 description](../frontmatter/require-three-keys.md)。

如果你根据 frontmatter 生成 index (规范允许，见 OKF v0.3 §8)，每个页面按构造就是可到达的，不需要这项检查。直接生成即可。

## 我们怎么知道

证据等级是 experienced。智能体编写页面时，上述错误反复出现；检查开始打印确切的那一行之后，修复就变成了复制这一行。我们没有统计改动前后各类错误出现的次数。
