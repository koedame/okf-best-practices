---
type: Pitfall
title: "发布前先看包里有什么，否则空的入口文件会被发出去"
description: "一处先以写入方式打开文件、再读取的改动，清空了某个 Agent Skill 的两个主要说明文件。所有测试都通过了，两个版本带着空文件发布了出去。要在构建之前检查包里装了什么。"
tags: [checks, packaging, skills]
x-okfbp-nav-title: "发布前先看包里有什么"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/inspect-the-package-before-you-ship-it.md
x-okfbp-source-sha256: "693b7251f6893e9aa4ca1a6f67317b13d192271c4907489549c6d7c45d02f65e"
---

# 发布前先看包里有什么，否则空的入口文件会被发出去

测试通过，只说明你的代码能用，并不说明交给别人的东西里有内容。如果你发布的是一个文件包，就加一道检查，在构建之前打开包里的内容看一遍。

## 发生了什么

我们发布一个给智能体用的 Skill：一个入口文件，加上它链接到的若干参考页面。一个智能体在更新这个 Skill 时，用了一行先以写入方式打开文件、再读取的代码。以写入方式打开文件会把它清空。这一行清空了入口文件（约 240 行）和其中一个参考页面（约 250 行）。

所有测试都通过了，因为没有任何测试去看文件里有什么。接下来的两个版本，就是在这两个文件为空的状态下构建并发布的。我们在第三个版本里，从版本历史恢复了这些文件，距第一个错误版本约 20 分钟。我们的更新日志记着这两个版本是空着发出去的。我们没有查过下载记录，所以不知道有没有人收到过。

## 我们怎么做

我们加了一个测试，检查这个 Skill 发布的内容，并让打包步骤在生成压缩包之前先运行它。

```python
def test_everything_the_skill_ships_is_there_and_not_empty():
    entry = read("skill/ENTRY.md")
    assert entry.has_frontmatter() and entry.description
    for link in entry.links_into("references/"):
        ref = path(link)
        assert ref.exists()
        assert ref.size > 2000          # a real page, not a stub or an empty file
    for f in shipped_files(suffixes=[".md", ".py", ".yaml", ".css", ".html"]):
        assert f.size > 0
```

```make
package:
	pytest -k ships          # before the archive, not after
	zip -r skill.zip skill/
```

这道检查看的是：

- 入口文件有 frontmatter 和 description。
- 入口文件链接到的每个参考页面都存在，并且大于 2,000 字节。
- 发布的 Markdown、脚本、配置、样式和 HTML 文件都不是空的。

我们还在更新这个 Skill 的智能体的说明里写了一条规则：写文件之前先读它。

## 代价，以及什么时候不要这样做

- **它只检查文件存在且不为空，不检查内容对不对。** 满是错误文字的文件也能通过。
- **大小下限是估出来的。** 2,000 字节适合我们的参考页面。要根据你自己最小的真实页面来定下限，并预期之后会调整。
- **什么都不发布，就用不着它。** 一个就地读取、没有打包步骤的 bundle，不存在“发布前”的时刻。这种情况下，检查每个页面都能解析就够了。
- **要在打包步骤里运行，不能只放在常规测试里。** 在别处运行的测试，在有人手工构建时可能被跳过。

我们没有发现其他版本有同样的问题。

## 我们怎么知道

这件事在我们这里只发生过一次。我们没有测过包被空着发出去的频率，所以不能说这很常见。日期和大小取自这个 Skill 的版本历史和它的更新日志。包已经发布这一点，依据的是更新日志，而不是下载记录。
