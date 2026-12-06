---
type: Pitfall
title: frontmatter 会破坏把页面当作纯文本读取的工具
description: 我们加上 OKF frontmatter 之后，一次 wiki 导出把 frontmatter 显示成了可见文本，一项回读检查比较了错误的内容，一条行数限制也失败了。迁移之前，列出所有发送、计数或哈希你的 Markdown 的工具，并在这些地方去掉或跳过 frontmatter。
tags: [adoption, frontmatter, exports]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/frontmatter-breaks-exports.md
x-okfbp-source-sha256: "70bac6ebd4baebafc6ce9414303978c8b6edaa12b6d19b42c03742968c4ed8f2"
---

# frontmatter 会破坏把页面当作纯文本读取的工具

加上 OKF frontmatter 会改变每个文件开头的几行。任何把文件当作纯文本来发送、计数或哈希的工具，现在也会看到这几行。迁移之前先找出这些工具，让每一个都去掉或跳过 frontmatter。

## 发生了什么

在我们迁移的那一周里出现了三个问题，每个都出在与 OKF 毫无关系的工具上。

**一次 wiki 导出显示了 frontmatter。** 有些页面还会由一个脚本发布到 wiki，这个脚本原样发送 Markdown 文件。我们加上 `type`、`title` 和 `description` 之后，wiki 页面开头出现了一条水平线，后面是作为可见文本的 frontmatter 行。开头的 `---` 被渲染成了一条线。脚本在发送之后还会把页面读回来，以确认上传成功，而这项检查现在拿 wiki 与带 frontmatter 的文件比较，所以它检查的是错误的东西。

**一条大小限制把 frontmatter 也算了进去。** 有一项检查让某个入口页面保持在最大行数以内。新增的 frontmatter 把页面推过了限制，尽管正文没有变化。

**被哈希的输入发生了变化。** 一组基准测试的任务文本用文件字节的哈希固定下来，这样某个版本的基准测试总是使用完全相同的输入。加上 frontmatter 会产生新的哈希，没有人决定改动基准测试，输入却变了。这一点是在迁移期间发现的，这些文件仍然不带 frontmatter；见[排除要有理由](exclusions-need-reasons.md)。

## 我们做了什么

**发送之前先去掉。** 每个把 Markdown 发送到别处的脚本，都会先去掉 frontmatter。规范精确地定义了它在哪里：文件的第一行恰好是 `---`，frontmatter 在下一个恰好是 `---` 的行结束 ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。这让去掉 frontmatter 成为一个小而精确的函数，而不是靠猜：

```
def without_frontmatter(text):
    lines = text.split("\n")
    if not lines or lines[0] != "---":
        return text                     # no frontmatter
    for i in range(1, len(lines)):
        if lines[i] == "---":
            body = lines[i + 1:]
            while body and body[0] == "":
                body = body[1:]         # drop blank lines after the block
            return "\n".join(body)
    return text                         # unclosed block: leave the file alone
```

回读检查拿 wiki 与去掉 frontmatter 之后的文本比较，也就是发送出去的那份文本。

**统计正文。** 页面的大小限制统计的是 frontmatter 之后的行数。设置限制是为了让可读的部分保持简短；frontmatter 不属于读者要读的内容。

**让被哈希的输入留在外面。** 字节被固定的文件继续不带 frontmatter，并连同理由一起列在排除表里。

## 代价，以及如何避免

在给现有页面加 frontmatter 之前，先搜索每一个把它们当作文本读取的工具。在我们的情况中，它们分成三组：

| 这个工具…… | 风险 | 对策 |
|---|---|---|
| 把文件发送到别处（wiki、聊天、不支持 frontmatter 的站点生成器） | frontmatter 显示为文本 | 发送前去掉 |
| 统计行数、字节数或字数 | 正文没变，限制却失败 | 统计正文 |
| 对字节做哈希来固定版本 | 没人要求却出现了新版本 | 把文件排除在外，或者对正文做哈希 |

每个发送方都多一个步骤，之后任何人新写的发送方也需要这一步。把去掉 frontmatter 的函数放在一个共享的地方，让每个发送方都调用它，可以避免这个修复被遗忘。

如果你的页面从不离开仓库，也没有东西对它们计数或哈希，你就不会遇到这个问题。发布到 wiki 还有其他陷阱，例如只在 wiki 内部才能解析的链接；见 [OKF 与 wiki](../compare/okf-and-a-wiki.md)。

## 我们怎么知道

`experienced`。这些情况要么发生了，要么在造成损害之前被发现，都出现在一次几百个页面的迁移过程中。我们没有事先搜索受影响的工具；它们是在失败时，或者有人注意到风险时才被发现的。
