---
type: Comparison
title: OKF 与 wiki 的取舍：易于编辑，还是评审与纯文件
description: 对不用 git 的人来说，wiki 更容易编辑和搜索。OKF bundle 提供 diff、合入前的评审、持续集成 (CI) 中的检查，以及智能体不需要 wiki API 就能读的页面。如果要把 bundle 的页面发到 wiki，先去掉 frontmatter，并改写只在别的系统里才有效的链接。
tags: [wiki, review, agents, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-a-wiki.md
x-okfbp-source-sha256: "5bdf9255bc68b41be06d0cc1629e6c105259f5ca99696901240cbda2f89fc9e5"
---

# OKF 与 wiki 的取舍：易于编辑，还是评审与纯文件

wiki 把知识放在浏览器编辑器后面，OKF bundle 把知识放在文件里，通常是 git 仓库。对大多数人来说，wiki 更容易修改；bundle 则更方便评审、机器检查和智能体读取。我们有些页面两边都放，两者之间的转换在两个地方出了问题。

## wiki 更好的地方

- **任何人都能编辑**。wiki 只需要浏览器和账号，不需要 git、文本编辑器和拉取请求。如果团队里大多数写作者不是工程师，单凭这一点就能决定选择。
- **搜索、权限和通知都是内置的**。不需要运行检查工具或站点生成器就能用上。
- **评论就在页面旁边**。讨论就在文字所在的地方进行。
- **每个页面都有历史**。大多数 wiki 会保存每个修订版本，并且可以恢复到其中任何一个。

如果知识由许多从不打开仓库的人来写，wiki 更合适，OKF 只会多出一个他们会跳过的步骤。

## bundle 能带来什么

- **diff，以及合入前的评审**。bundle 是一棵目录树，推荐的分发方式是 git 仓库 (OKF v0.3 §3)。修改页面就是一份 diff，由某个人批准，并且和引起它的代码变更放在一起。
- **持续集成 (CI) 中的检查**。页面是形态已知的文件，所以页面没有类型、没有出现在任何 index 里，或者链接指向不存在的地方时，测试可以失败。参见 [OKF 与纯 Markdown](okf-and-plain-markdown.md)。
- **智能体读的是文件，不是 API**。能读仓库的智能体，用读代码的那套工具就能读 bundle。不需要 wiki 的凭据，也不需要 wiki API 客户端，从根目录的 `index.md` 出发顺着链接读下去即可 (OKF v0.3 §8)。
- **bundle 便于携带**。git 仓库、归档文件，或者更大仓库里的一个子目录，都是发布 bundle 的有效方式 (OKF v0.3 §3)。

## 把 bundle 页面发到 wiki 时出的问题

我们有一批参考页面放在 bundle 里，同时也发布到 wiki：把每个页面的文件原样作为 wiki 正文发送。加上 OKF frontmatter 之后，出了两个问题。

### frontmatter 显示在 wiki 页面上

wiki 把开头的 `---` 渲染成一条水平线，把 YAML 各行渲染成每个页面顶部的普通文字。发送之后有一步会把页面读回来确认发送成功，这一步拿 wiki 里的副本和我们发出的文本比较，比较时包含了 frontmatter。另外，一个限制入口页面行数的大小检查开始失败，因为它把 frontmatter 的行也算了进去。

我们的做法：发送前去掉 frontmatter，由发送工具自动处理，不靠手工。

```text
send(page):
  text = read(page)
  if text starts with "---\n":
      text = everything after the second line that is exactly "---"
  wiki.put(title(page), text)
```

大小检查现在会忽略 frontmatter。参见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。

### 只在另一个系统里有效的链接

有一个页面带着从议题跟踪系统复制来的链接 `[#42](/issues/42)`。在跟踪系统里渲染时，`/issues/42` 会打开那个议题。而在 bundle 里，以 `/` 开头的路径从 bundle 根目录解析 (OKF v0.3 §6)，所以这个链接指向一个不存在的文件 `issues/42`。规范的参考验证器把它报告为目标不在 bundle 内的链接。

我们的做法：把这个引用写成纯文本 (`#42`)；如果跟踪系统之外的读者需要打开它，就写成完整的 URL。消费者必须接受损坏的链接 (OKF v0.3 §6.1)，所以读取时不会报错；但对跟踪系统之外的每个读者来说，这个链接都是错的。参见[只在别处有效的链接](../links/links-that-only-work-elsewhere.md)。

## 两者并用

如果既需要给读者看的 wiki，又需要供评审和智能体使用的 bundle，就选一个作为来源，由它生成另一个。我们以 bundle 为来源，去掉 frontmatter 后把页面发到 wiki。如果副本也有人手动编辑，它就成了第二个来源，两边会渐渐对不上。

## 何时选哪个

- **选 wiki**：大多数写作者不会用 git；评论和通知比评审更重要；或者没有工具或智能体需要读这些页面。
- **选 bundle**：页面随代码一起变化；希望评审者在变更合入前看到它；或者预计会有智能体读这些知识。
- **两个都选**：前提是只有一个来源，并且单向同步。

## 证据

证据等级：亲历 (`experienced`)。给同时发往 wiki 的页面加上 frontmatter 之后，这两个问题我们都实际遇到了。损坏的链接是对我们的 bundle 运行规范的参考验证器时发现的，同类警告只有这一条。我们没有测量两种系统下的编辑速度或贡献者人数。
