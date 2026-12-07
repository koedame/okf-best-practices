---
type: Pitfall
title: frontmatter 会让按纯文本读取页面的工具出错
description: 我们加上 OKF frontmatter 后，一次 wiki 导出把 frontmatter 显示成了正文文字，一项回读检查比对了错误的内容，一条行数限制也没通过。迁移之前，先列出所有会发送、统计你的 Markdown 或对它计算哈希的工具，让它们去掉或跳过 frontmatter。
tags: [adoption, frontmatter, exports]
x-okfbp-nav-title: "frontmatter 与纯文本工具"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/frontmatter-breaks-exports.md
x-okfbp-source-sha256: "33e172b111c923d1853e6d7593337288c0c5b0e758669ea1637b4d9c51e18524"
---

# frontmatter 会让按纯文本读取页面的工具出错

加上 OKF frontmatter 后，每个文件开头的几行都变了。凡是把文件当纯文本来发送、统计或计算哈希的工具，现在也会读到这几行。迁移之前先找出这些工具，让每一个都去掉或跳过 frontmatter。

## 经过

迁移那一周出了三个问题，全都出在与 OKF 毫不相干的工具上。

**wiki 导出显示了 frontmatter**。有些页面还会由一个脚本原样发送到 wiki。我们加上 `type`、`title` 和 `description` 后，wiki 页面顶部出现了一条水平线，下面是作为正文显示的 frontmatter 各行：开头的 `---` 被渲染成了水平线。后来我们用三个广泛使用的 Markdown 库渲染了每个页面，三个库的结果都一样，而且在约 40% 的页面上，还把 frontmatter 的键变成了标题 (见“证据”一节)。这个脚本发送后还会把页面读回来，确认上传成功；而这项检查现在拿 wiki 上的内容与带 frontmatter 的文件比对，比对的对象错了。

**大小限制把 frontmatter 也算了进去**。有一项检查要求某个入口页面不超过规定的行数。正文没有变，新增的 frontmatter 却让页面超出了限制。迁移给原本没有 frontmatter 的典型页面加了 5 行，给已经有 frontmatter 的页面加了 3 行，正文一行都没改。

**被哈希的输入变了**。一组基准测试的任务文本用文件字节的哈希固定，保证同一版本的基准测试始终使用完全相同的输入。加上 frontmatter 就会得到新的哈希：没有人决定修改基准测试，输入却变了。这个问题在迁移期间就发现了，这些文件至今仍不带 frontmatter；见[排除要有理由](exclusions-need-reasons.md)。

## 我们的做法

**发送前先去掉**。每个把 Markdown 发送到别处的脚本，都先去掉 frontmatter。规范精确规定了 frontmatter 的位置：文件第一行恰好是 `---`，到下一个恰好是 `---` 的行为止 ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。所以去掉 frontmatter 只需要一个小而精确的函数，不用靠猜：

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

回读检查拿 wiki 上的内容与去掉 frontmatter 后的文本比对，也就是实际发送出去的那份文本。

**只统计正文**。页面大小限制统计的是 frontmatter 之后的行数。设置限制是为了让可读的部分保持简短，而 frontmatter 不属于读者要读的内容。

**被哈希的输入放在外面**。字节已固定的文件继续不加 frontmatter，连同理由一起列在排除表里。

## 代价与规避方法

给现有页面加 frontmatter 之前，先找出所有把这些页面当文本读取的工具。我们遇到的工具分成三类：

| 工具会…… | 风险 | 对策 |
|---|---|---|
| 把文件发送到别处 (wiki、聊天、不支持 frontmatter 的站点生成器) | frontmatter 显示为正文 | 发送前去掉 |
| 统计行数、字节数或字数 | 正文没变，却超出限制 | 只统计正文 |
| 对字节计算哈希来固定版本 | 没人要求，却出现了新版本 | 把文件排除在外，或者只对正文计算哈希 |

每个发送方都多了一个步骤，以后任何人新写的发送方也需要这一步。把去掉 frontmatter 的函数放在一个共享的位置，让每个发送方都调用它，以后就不会有人漏掉这一步。

如果你的页面从不离开仓库，也没有工具统计它们或对它们计算哈希，就不会遇到这个问题。发布到 wiki 还有别的坑，例如只在 wiki 内部才能解析的链接；见 [OKF 与 wiki](../compare/okf-and-a-wiki.md)。

## 证据

证据等级：实测 (`measured`)。渲染效果和新增的行数是测量得到的；上面三个问题是在发生时记录下来的。

- **渲染**。我们把约 1,700 个概念页面原封不动地交给三个不处理 frontmatter 的通用 Markdown 库。三个库里，每个页面 (100%) 都以一条水平线开头，并把 frontmatter 的键显示为正文。在约 670 个页面 (40%) 上，结尾的 `---` 把它上面一行变成了二级标题，读者看到的是被当成标题的键。用上面的函数去掉 frontmatter 后，除了一个页面，所有页面上的 frontmatter 文字都消失了；那个例外页面的正文讲的正是 frontmatter，其中引用了一个示例。
- **大小**。在这些页面上，frontmatter 现在的行数中位数是 20 行，占文件行数的 42%，因为许多页面还带着其他工具的键。在迁移的提交中，约 1,400 个页面增加了 3 行 (原本已有 frontmatter 的页面) 或通常 5 行 (原本没有的页面)，删除了 0 行正文，重命名了 0 个文件。凡是按行数或字节数计算的限制，都会变动这么多，而读者看不到任何变化。
- **哈希**。字节有任何改变，字节的哈希就会改变，所以我们没有测试这一项；基准测试的输入没有纳入迁移。

受影响的工具我们没有事先排查，每一个都是出了错、或者有人注意到风险时才发现的。能理解 frontmatter 的渲染器或 wiki 不会把它显示出来，所以要测试你实际发送页面的那些工具。
