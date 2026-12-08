---
type: Comparison
title: wiki 更容易编辑，OKF bundle 更容易评审和检查
description: 对不用 git 的人来说，wiki 更容易编辑和搜索。OKF bundle 提供 diff、合入前的评审、持续集成 (CI) 中的检查，以及智能体不需要 wiki API 就能读的页面。如果要把 bundle 的页面发到 wiki，先去掉 frontmatter，并改写只在别的系统里才有效的链接。
tags: [wiki, review, agents, comparison]
x-okfbp-nav-title: "OKF 与 wiki"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-a-wiki.md
x-okfbp-source-sha256: "589cb2130e28899e4bea213924ab6d2cadbf942b9268f82bdcc96f44c5dcf6bc"
---

# wiki 更容易编辑，OKF bundle 更容易评审和检查

wiki 里的知识要通过浏览器里的编辑器来改；OKF bundle 里的知识就是文件，通常放在 git 仓库里。对大多数人来说，wiki 改起来更容易；bundle 则更方便评审、交给机器检查，也更方便智能体读取。我们有些页面两边都放，在两个系统之间搬运页面时，改了两处，还查出了一个链接错误。

## wiki 更好的地方

- **任何人都能编辑**。wiki 只需要浏览器和账号，不需要 git、文本编辑器和拉取请求。如果团队里大多数写作者不是工程师，单凭这一点就能决定选择。
- **搜索、权限和通知都是内置的**。不需要运行检查工具或站点生成器就能用上。
- **评论就在页面旁边**。讨论就在文字所在的地方进行。
- **每个页面都有历史**。大多数 wiki 会保存每个修订版本，并且可以恢复到其中任何一个。

如果写知识的人很多，而且他们从来不会打开仓库，wiki 更合适；OKF 只会多出一个他们会跳过的步骤。

## bundle 能带来什么

- **diff，以及合入前的评审**。bundle 是一棵目录树，推荐的分发方式是 git 仓库 (OKF v0.3 §3)。修改页面就是一份 diff，由某个人批准，并且和引起它的代码变更放在一起。
- **持续集成 (CI) 中的检查**。页面是形态已知的文件，所以页面没有类型、没有出现在任何 index 里，或者链接指向不存在的地方时，测试可以失败。参见 [OKF 与纯 Markdown](okf-and-plain-markdown.md)。
- **智能体读的是文件，不是 API**。能读仓库的智能体，用读代码的那套工具就能读 bundle。不需要 wiki 的凭据，也不需要 wiki API 客户端，从根目录的 `index.md` 出发顺着链接读下去即可 (OKF v0.3 §8)。
- **bundle 便于携带**。git 仓库、归档文件，或者更大仓库里的一个子目录，都是发布 bundle 的有效方式 (OKF v0.3 §3)。

## 在两个系统之间搬运时遇到的问题

我们有约 35 个参考页面放在 bundle 里，同时也发布到 wiki，发布方式是把每个页面的文件原样作为 wiki 正文发过去。给这些页面加上 OKF frontmatter 时，发送方式得改，还有一项检查失败了。

### frontmatter 本会显示在 wiki 页面上

带 frontmatter 的页面如果原样发送，在大多数 wiki 上，开头的 `---` 会显示成一条水平线，YAML 各行会显示成页面顶部的普通文字。我们的发送步骤还会把页面读回来，确认发送成功；这一步本会拿 wiki 里的副本和我们发出的文本比较，连 frontmatter 一起比。我们在页面加上 frontmatter 之前就改好了发送工具，所以这个问题没有出现在 wiki 上。我们能读取的 wiki 页面有 36 个 (其中 3 个是我们发送的)，在它们约 1,300 个修订版本里，没有一个以 frontmatter 开头。真正失败的是一项大小检查：它限制入口页面的行数，却把 frontmatter 的行也算了进去。

我们的做法：发送前去掉 frontmatter，由发送工具自动处理，不靠手工。

```text
send(page):
  text = read(page)
  if text starts with "---\n":
      text = everything after the second line that is exactly "---"
  wiki.put(title(page), text)
```

大小检查现在会忽略 frontmatter。参见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。

### 只在别的系统里有效的链接

这个问题不是 wiki 造成的，但属于同一类跨系统的问题。有一个 bundle 页面带着从议题跟踪器复制来的链接 `[#42](/issues/42)`。在跟踪系统里渲染时，`/issues/42` 会打开那个议题。而在 bundle 里，以 `/` 开头的路径从 bundle 根目录解析 (OKF v0.3 §6)，所以这个链接指向一个不存在的文件 `issues/42`。规范的官方验证器把它报告为目标不在 bundle 内的链接。

我们的做法：把这个引用写成纯文本 (`#42`)；如果跟踪系统之外的读者需要打开它，就写成完整的 URL。消费者必须接受损坏的链接 (OKF v0.3 §6.1)，所以读取时不会报错；但对跟踪系统之外的每个读者来说，这个链接都是错的。参见[只在别处有效的链接](../links/links-that-only-work-elsewhere.md)。

## 两者并用

如果既需要给读者看的 wiki，又需要供评审和智能体使用的 bundle，就选一个作为来源，由它生成另一个。我们以 bundle 为来源，去掉 frontmatter 后把页面发到 wiki。如果副本也有人手动编辑，它就成了第二个来源，两边会渐渐对不上。

## 怎么选

- **选 wiki**：大多数写作者不会用 git；评论和通知比评审更重要；或者没有工具或智能体需要读这些页面。
- **选 bundle**：页面随代码一起变化；希望评审者在变更合入前看到它；或者预计会有智能体读这些知识。
- **两个都选**：前提是只有一个来源，并且单向同步。

本页比较的是 OKF 和由人来编辑的 wiki。由 LLM 编写和维护的 wiki，见[LLM Wiki 从一段提示词起步，OKF 把它的形态固定下来，让其他工具可以依赖](okf-and-the-llm-wiki-pattern.md)。

## 证据

证据等级：亲历 (`experienced`)，部分为预判 (`anticipated`)。大小检查失败和损坏的链接是我们实际遇到的；损坏的链接是对我们的 bundle 运行规范的官方验证器时发现的，同类警告只有这一条。frontmatter 显示在 wiki 上的问题没有发生：我们的历史记录显示，两个发送工具都是在它们所发送的页面加上 frontmatter 之前改好的；同几周内编辑过的 36 个 wiki 页面，约 1,300 个修订版本里也都没有 frontmatter。这 36 个是我们能读取的那几个 wiki 上最近编辑过的页面，不是我们发送的那 35 个：我们发送的页面大多在一个我们没有权限读取的 wiki 上，对这些页面，我们掌握的是各项改动的先后顺序，而不是 wiki 自己的历史记录。我们没有测量两种系统下的编辑速度或贡献者人数。
