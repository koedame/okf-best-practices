---
type: Practice
title: 用指纹镜像外部来源，由检查工具告诉你来源何时变了
description: 我们 23 个 bundle 中有 3 个，共持有 18 个自己无法控制的来源的镜像。每个镜像记录读取来源时的指纹，检查工具每次运行都做比对，来源一变，镜像上就会出现警告；镜像只重新生成，从不手工修改。
tags: [staleness, fingerprints, external-sources, mirrors]
x-okfbp-nav-title: "镜像外部来源"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/mirror-outside-sources-with-a-fingerprint.md
x-okfbp-source-sha256: "c91233dacd654b3b4ca5e8987201cb7b20300da92d24d866e879d85cdc5d88c9"
---

# 用指纹镜像外部来源，由检查工具告诉你来源何时变了

页面依赖的东西不是你写的，例如 README、许可证、条款页面或录制下来的 API 响应，就在 bundle 里为它加一个镜像。镜像是一个页面，写明来源是什么，并记录读取来源那一刻的指纹。检查工具每次运行都拿存下的指纹和来源比对。两者不同时，以来源为准，镜像已经过时：重新生成镜像，不要手工修改，并让依赖它的页面回去复查。

## 发生了什么

我们有 23 个 bundle。其中 3 个持有外部来源的镜像，共 18 个：一个 bundle 有 8 个，一个有 7 个，第三个有 3 个。每个来源都是仓库里的一个文件：README、许可证、使用条款、贡献指南、用户指南，以及用作测试固件的录制 API 响应。镜像是 `type: External Reference` 的页面。

18 个镜像中有 15 个不含来源的任何文本。来源文件就放在 bundle 旁边的磁盘上，所以镜像只是一个指针加一个指纹。其余 3 个还带有一段来源的简短摘要。

检查工具两次告诉我们某个来源变了。第一次标出两个镜像，一个对应一组用户指南，一个对应各软件包的 README。第二次标出一个镜像，对应一个许可证和政策文件。每一次，我们都读了新文本，重新生成镜像，并记录新的指纹。每个镜像的改动只有两行：存下的指纹，以及工具的版本戳。

如果没有镜像，bundle 里没有任何东西会说来源已经变了。根据来源写成的页面会继续显得是最新的。

## 我们怎么做

每个镜像声明它的来源在外部，指向来源，并存下来源的指纹。

```yaml
---
type: External Reference
title: User guides in the public repository
description: Watches four guides in the public repository. The text is not copied here.
x-acme-origin: mirrored
sources:
  - id: configuration
    resource: https://git.example.com/acme/app/blob/main/docs/configuration.md
    x-acme-path: docs/configuration.md
    x-acme-seen: "sha256:b2ba3576a9214270"
  - id: migration
    resource: https://git.example.com/acme/app/tree/main/docs/migration
    x-acme-path: docs/migration
    x-acme-seen: "sha256:40131262acf657e7"
---
```

`sources` 及其 `resource` 字段属于规范 (OKF v0.3 §5.1)。路径、指纹和 `x-acme-origin` 声明是扩展键 (OKF v0.3 §4.1)。检查工具每次运行都这样做：

```text
for each source in page.sources:
    if source.path does not exist:
        report("source gone", page, source)
    current = fingerprint(read(source.path))     # CRLF converted to LF first
    if current != source.seen:
        report("source changed", page, source)
```

有四个习惯让这套做法保持有效。

- **镜像是生成出来的。** 来源变化时，先读变化的内容，再重新生成镜像，记录新的指纹。不要为了对上而去修补镜像。来源声明说明哪一方是对的；见[为每个页面声明：与所述对象不一致时，修正哪一方](../trust/declare-which-side-gets-fixed.md)。
- **路径可以指向文件夹或模式。** 这样新增文件、删除文件和修改文件都算作变化。
- **先转换换行符，再计算哈希。** 这样同一个提交在两种操作系统上检出，得到的指纹相同。
- **镜像变化时，依赖它的页面会被要求复查。** 它们像链接其他上游页面一样链接到镜像，所以镜像刷新是复查的开始，而不是结束。

## 来源不是你能读取的文件时

我们的 18 个来源都是仓库里的文件。对于不是文件的来源，有三种办法，按我们会尝试的先后排列。

1. **把抓取到的内容存成文件，再指向这个文件。** 检查工具拿存下的文本和存下的指纹比对，定时抓取则负责刷新存下的文本。
2. **从检查工具之外取得指纹。** 版本号、最后更新日期或正文的哈希都可以，只要每次都能取到同一种值。把“来源地址到当前指纹”的对照表交给检查工具。没有指纹的来源会被报告为未跟踪，所以不会有来源在没有任何提示的情况下无人看管。
3. **设一个复查日期。** 对于既无法抓取、也无法计算指纹的来源，例如需要登录才能看的设计文件，用 `stale_after` (OKF v0.3 §5)，日期一过，页面就会要求复查。

## 保留多少来源内容

镜像可以保留来源的三种量。只存指纹是默认做法，我们的 18 个镜像中有 15 个是这种。配上路径，就足以说出“这个变了”。读者需要不打开来源就看到要点时，值得再加一段简短摘要。保存全文，则适用于检查时够不到来源、而且你可以再分发这份文本的情况。

原件还在时保留一份副本，与[指向按编号引用的记录，不要复制](../adopt/dont-copy-what-is-already-cited.md)的建议相悖。两者的区别在于，还有谁在使用这个标识符。被其他文档按编号引用的决策记录，必须仍是该编号下唯一的记录，否则两份东西共用一个 ID。镜像在你的 bundle 里有自己的 ID，从不沿用来源的编号。保留了文本的镜像还能说出你读取时原件的内容，而原件一旦变化，指针做不到这一点。

在下列情况下，要保留来源的文本，而不只是它的指纹：

- 每次检查时都无法抓取原件，
- 原件需要登录，
- 人或智能体离线读取 bundle，
- 原件不经通知就会变化，而你需要知道自己读的是哪个版本。

## 代价，以及什么时候不要这样做

- **每个来源一个页面，每次变化都要刷新一次。** 两者都很小，但不会消失。
- **原始哈希会标出每一个字节。** 带有时间戳或生成内容的来源，会不断标出毫无意义的变化。对要紧的部分计算指纹；见[对规范化后的内容计算指纹，而不是对原始文件](../extensions/fingerprint-normalized-content.md)。
- **你不能保留的文本。** 确认你是否可以保存别人文本的副本，在公开 bundle 里则要确认能否发布。如果不可以，就只保留指纹和你自己的摘要。
- **与 bundle 在同一个仓库、同一段历史里的来源，** 只靠历史就能跟踪；见[可以用版本历史检测过时，不必在 frontmatter 里存哈希](staleness-from-history.md)。我们的 18 个镜像中有 15 个指向的是存放 bundle 的仓库之外的仓库，bundle 自己的历史看不出那里的变化。
- **检查工具读不了的镜像，不算是最新的。** 来源缺失或无法读取时，要报告出来。见[检查工具无法运行时，结果不能是“通过”](../checks/checkers-must-fail-closed.md)。

## 我们怎么知道

这是 `experienced`。数量来自在全部 23 个 bundle 中搜索声明自己是镜像的页面。两次刷新都发生在同一个 bundle 里，改动的历史也印证了两行的 diff。我们没有统计 18 个镜像中有多少次警报其实无需处理，也不知道这些来源多久变化一次。

18 个来源都是检查工具直接读取的仓库文件。我们还没有在抓取下来的网页上运行过这套做法，所以本页对它在那里的表现不作任何论断。
