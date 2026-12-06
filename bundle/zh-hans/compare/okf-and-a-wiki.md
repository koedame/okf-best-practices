---
type: Comparison
title: OKF 与 wiki 的取舍：易于编辑，还是评审与纯文件
description: 对不用 git 的人来说，wiki 更容易编辑和搜索。OKF bundle 给你 diff、变更落地前的评审、持续集成 (CI) 中的检查，以及无需 wiki API 就能被智能体读取的页面。如果你把 bundle 的页面发到 wiki，请去掉 frontmatter，并改写只在另一个系统里才有效的链接。
tags: [wiki, review, agents, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-a-wiki.md
x-okfbp-source-sha256: "5bdf9255bc68b41be06d0cc1629e6c105259f5ca99696901240cbda2f89fc9e5"
---

# OKF 与 wiki 的取舍：易于编辑，还是评审与纯文件

wiki 把知识放在浏览器编辑器后面。OKF bundle 把知识放在文件里，通常是在 git 仓库中。对大多数人来说，wiki 更容易修改；bundle 则更便于评审、由机器检查，也更便于智能体读取。我们有些页面两边都放，而两者之间的转换在两个地方出了问题。

## wiki 更好的地方

- **任何人都能编辑**。wiki 需要浏览器和账号，不需要 git、文本编辑器和拉取请求。如果团队里大多数写作者不是工程师，这个差别就决定了答案。
- **搜索、权限和通知是内置的**。要获得它们，不必运行检查工具或站点生成器。
- **评论就在页面旁边**。讨论发生在文字所在的地方。
- **每个页面都有历史**。大多数 wiki 保存每一个修订版本，并允许你恢复其中一个。

如果你的知识由许多永远不会打开仓库的人来写，wiki 是更好的归宿，而 OKF 会增加一个他们会跳过的步骤。

## bundle 换来的东西

- **diff，以及变更落地前的评审**。bundle 是一棵目录树，推荐的分发方式是 git 仓库 (OKF v0.3 §3)。对页面的修改就是一份 diff，由某个人批准，并且和引起它的代码变更放在一起。
- **持续集成 (CI) 中的检查**。页面是形态已知的文件，因此当页面没有类型、没有出现在任何 index 里，或者链接指向不存在的地方时，测试可以失败。参见 [OKF 与纯 Markdown](okf-and-plain-markdown.md)。
- **智能体读的是文件，不是 API**。能读取仓库的智能体，用读代码的同一套工具就能读 bundle。它不需要 wiki 的凭据，也不需要 wiki API 的客户端，可以从根目录的 `index.md` 出发，顺着链接读下去 (OKF v0.3 §8)。
- **bundle 可以带着走**。git 仓库、归档文件，或者更大仓库中的一个子目录，都是发布 bundle 的有效方式 (OKF v0.3 §3)。

## 把 bundle 页面发到 wiki 时坏了什么

我们把一批参考页面放在 bundle 里，同时也发布到 wiki，把每个页面的文件原样作为 wiki 的正文发送。加上 OKF frontmatter 之后，出了两个问题。

### frontmatter 出现在 wiki 页面上

wiki 把开头的 `---` 渲染成一条水平线，把 YAML 各行渲染成每个页面顶部的普通文字。发送之后有一个步骤会把页面读回来以确认发送成功，它拿 wiki 里的副本与我们发出的文本比较，其中包括 frontmatter。另外，一个限制入口页面行数的大小检查开始失败，因为它把 frontmatter 的行也算了进去。

我们的做法：发送之前去掉 frontmatter，由发送工具来做，不手动处理。

```text
send(page):
  text = read(page)
  if text starts with "---\n":
      text = everything after the second line that is exactly "---"
  wiki.put(title(page), text)
```

大小检查现在会忽略 frontmatter。参见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。

### 只在另一个系统里才有效的链接

有一个页面带着从我们的议题跟踪系统复制来的链接 `[#42](/issues/42)`。在跟踪系统内渲染时，`/issues/42` 会打开那个议题。在 bundle 里，以 `/` 开头的路径从 bundle 根目录解析 (OKF v0.3 §6)，所以这个链接指向一个并不存在的文件 `issues/42`。规范的参考验证器把它报告为目标不在 bundle 中的链接。

我们的做法：把这个引用写成纯文本 (`#42`)；如果跟踪系统之外的读者需要打开它，就写成完整的 URL。消费者必须接受损坏的链接 (OKF v0.3 §6.1)，所以读取时不会有任何失败；但对跟踪系统之外的每一位读者，这个链接都是错的。参见[只在别处有效的链接](../links/links-that-only-work-elsewhere.md)。

## 两者并用

如果你既需要面向读者的 wiki，又需要用于评审和智能体的 bundle，就选一个作为来源，再生成另一个。我们把 bundle 作为来源，把页面去掉 frontmatter 后发到 wiki。人们也会手动编辑的副本会变成第二个来源，两者会逐渐漂移。

## 何时选哪个

- **选 wiki**：大多数写作者不会用 git；评论和通知比评审更重要；或者没有任何工具或智能体需要读这些页面。
- **选 bundle**：页面随代码一起变化；你希望评审者在变更落地前看到它；或者预期智能体会读这些知识。
- **两个都选**：只有在只有一个来源、并且单向同步时才这样做。

## 我们怎么知道

`experienced`：在我们给同时也发往 wiki 的页面加上 frontmatter 之后，两处问题都发生在我们身上。损坏的链接是通过对我们的 bundle 运行规范的参考验证器发现的，这是同类警告中唯一的一条。我们没有测量过在任一系统下的编辑速度或贡献者人数。
