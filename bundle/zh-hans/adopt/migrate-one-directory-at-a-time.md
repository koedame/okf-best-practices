---
type: Practice
title: 一次迁移一个目录，并读完每个页面
description: 不要用一次脚本处理来转换现有的文档树。让每个目录成为它自己的 bundle，列出尚未迁移的页面，并分批迁移，每批都由人读完每个页面再写它的描述。
tags: [adoption, migration, descriptions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/migrate-one-directory-at-a-time.md
x-okfbp-source-sha256: "a90fbf5fd43a3f91e0ea6b846c7cf34370b776a13d2b4cd7dd029156bdd593c2"
---

# 一次迁移一个目录，并读完每个页面

让每个顶层文档目录成为它自己的 bundle，并分批把页面迁进去，每批小到可以在写 `description` 之前读完每个页面。用脚本一次处理整棵目录树更快，但它写出的描述没有人对照页面检查过。

## 发生了什么

当我们决定采用 OKF 时，约有 360 个现有页面没有 OKF frontmatter：决策记录、操作指南页面，以及几个较小的文件夹，里面是团队和项目的笔记。另外约 1,000 张参考卡片的集合也需要同样的处理。

一个脚本几分钟就能给每个页面加上 `type`、`title` 和 `description`。`title` 容易推导出来，`description` 却不容易：它是读者在 index 中看到的一句话，用来决定要不要打开这个页面 (OKF v0.3 §8)。没读过页面就生成的描述，要么只是重复文件名已经告诉读者的东西，要么是错的。

## 我们做了什么

**一个目录，一个 bundle。** 文档文件夹下的每个顶层目录都成为一个 bundle，带有它自己的根 `index.md`。bundle 可以是较大仓库的一个子目录，带 frontmatter 的根 `index.md` 标出它从哪里开始 (OKF v0.3 §2, §3, §8.1)。

```
docs/
  how-to/              <- bundle
    index.md
    restore-a-backup.md
  decisions/           <- bundle
    index.md
    0007-use-a-queue.md
  team/                <- bundle
    index.md
```

```markdown
---
okf_version: "0.3"
title: How-to pages
description: Step-by-step procedures for operating the system, one task per page.
---
```

**一份待迁移清单。** 我们列出了每个尚未迁移的页面，每行一个路径。迁移一个页面意味着：读它，加上三个键，把它的一行加到 bundle 的 index 里，再从清单中删掉它的那一行。检查工具要求清单之外的每个页面都有完整的 frontmatter，所以已迁移的页面不会倒退回去（见[混合 bundle 是有效的](mixed-bundles-are-valid.md)）。

```
# Pages not yet in OKF form. Delete a line when the page has
# type, title, description and a line in its bundle's index.
how-to/restore-a-backup.md
decisions/0007-use-a-queue.md
```

**按目录分批。** 我们把清单分成每批约 30 到 60 个页面，每批是一个目录或其中的一部分，每批作为单独的任务运行。每一批中，LLM 智能体逐个读页面，并根据页面所写的内容写出每个描述。约 1,000 张参考卡片分 8 批完成，每批约 125 张。这些批次是低优先级的工作，只在有空闲资源时运行，所以不会与其他任务争抢。

![待迁移清单等了五天空闲资源，然后在约 2.5 小时内清空。](migrate-one-directory-at-a-time.svg)

待迁移清单有五天几乎没有动，等空闲资源一出现，就在约两个半小时内清空了。1,000 张卡片在同一天完成，它们的 8 批在约 20 分钟内先后完成。从做出决定算起，整个迁移用了六天。我们保持了文件名和位置不变（见[保持路径稳定](keep-paths-stable.md)）。

清单降到零时，我们删掉了这个文件和读取它的代码，这样就没有新页面能被放到那里了。

## 代价，以及何时不要这样做

- **吞吐量取决于阅读的速度。** 一批 60 个页面就要读 60 次。这正是目的所在，但要为它做预算。
- **index 每个页面增加一行。** 我们的两个 index 超过了 200 行。见 [index 会增长](../index-and-log/indexes-grow.md)。
- **待迁移清单是一个临时的例外。** 只有当它清空之后你把它删掉，它才是安全的。

如果你只有几十个页面，就跳过清单和分批，一次坐下来把它们转换完，但仍然要读每个页面。如果你的描述可以从某个已经有人手写好的现有字段复制，例如摘要行，那么脚本处理损失较小，不过要先抽样检查。读每个页面的理由见[读完再写描述](../frontmatter/write-descriptions-by-reading.md)。

## 我们怎么知道

`experienced`，不是作为实验测量的。页面数量来自待迁移清单文件的历史：决定当天约 360 行，六天后为零。我们没有与脚本转换做过比较，所以无法说出有多少生成的描述会是错的。
