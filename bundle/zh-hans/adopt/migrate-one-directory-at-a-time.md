---
type: Practice
title: 按目录逐个迁移，每个页面都要读
description: 不要用脚本一次性转换现有的文档树。让每个目录各自成为一个 bundle，列出尚未迁移的页面，然后分批迁移；每一批都有人逐页读过，再写页面的描述。
tags: [adoption, migration, descriptions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/migrate-one-directory-at-a-time.md
x-okfbp-source-sha256: "36a109711d38e68bc7fc2bb5f267a80256306f22cb9db74613cdd50c751e2dd5"
---

# 按目录逐个迁移，每个页面都要读

让每个顶层文档目录各自成为一个 bundle，再分批把页面迁进去。每批要小到能在写 `description` 之前把每个页面都读一遍。用脚本一次处理整棵目录树更快，但写出的描述没有人对照页面核对过。

## 经过

决定采用 OKF 时，约有 360 个现有页面没有 OKF frontmatter：决策记录、操作指南页面，以及几个存放团队和项目笔记的小文件夹。另有一套约 1,000 张参考卡片也需要同样处理。

脚本几分钟就能给每个页面加上 `type`、`title` 和 `description`。`title` 很容易推导，`description` 却不容易：读者在 index 里看到的就是这句话，并据此决定要不要打开页面 (OKF v0.3 §8)。不读页面就生成的描述，要么只是重复文件名已经说明的东西，要么干脆是错的。

## 我们的做法

**一个目录一个 bundle**。文档文件夹下的每个顶层目录都成为一个 bundle，各有自己的根 `index.md`。bundle 可以是较大仓库中的一个子目录，由带 frontmatter 的根 `index.md` 标出起点 (OKF v0.3 §2, §3, §8.1)。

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

**一份待迁移清单**。我们把尚未迁移的页面逐一列出，每行一个路径。迁移一个页面的步骤是：读页面，加上三个键，在 bundle 的 index 里加上它的一行，再从清单中删掉它那一行。检查工具要求清单之外的每个页面都有完整的 frontmatter，所以已迁移的页面不会退回原状 (见[混合 bundle 也符合规范](mixed-bundles-are-valid.md))。

```
# Pages not yet in OKF form. Delete a line when the page has
# type, title, description and a line in its bundle's index.
how-to/restore-a-backup.md
decisions/0007-use-a-queue.md
```

**按目录分批**。我们把清单分成每批约 30 到 60 个页面，每批是一个目录或目录的一部分，作为单独的任务运行。每一批里，LLM 智能体逐页阅读，根据页面内容写出描述。约 1,000 张参考卡片分 8 批完成，每批约 125 张。这些批次属于低优先级工作，只在有空闲资源时运行，不与其他任务争抢资源。

![待迁移清单等了五天空闲资源，随后在约 2.5 小时内清空。](migrate-one-directory-at-a-time.svg)

待迁移清单有五天几乎没有动，空闲资源一出现，就在约两个半小时内清空了。1,000 张卡片也在同一天完成，8 个批次在约 20 分钟内相继结束。从做出决定算起，整个迁移用了六天。文件名和位置都保持不变 (见[保持路径稳定](keep-paths-stable.md))。

清单归零后，我们删掉了这个文件和读取它的代码，新页面就没有地方可以暂存了。

## 代价与不适用的场景

- **吞吐量取决于阅读速度**。一批 60 个页面就要读 60 次。这正是目的，但要把这部分开销算进预算。
- **每个页面都让 index 多一行**。我们有两个 index 超过了 200 行。见 [index 会增长](../index-and-log/indexes-grow.md)。
- **待迁移清单是临时的例外**。只有在清空后把它删掉，它才是安全的。

如果只有几十个页面，就不用清单和分批，一次坐下来全部转换完，但仍然要逐页阅读。如果描述可以从某个已经有人手写的现有字段 (例如摘要行) 复制过来，用脚本处理的损失就小一些，但要先抽样检查。为什么要逐页阅读，见[读完再写描述](../frontmatter/write-descriptions-by-reading.md)。

## 证据

证据等级：亲历 (`experienced`)，没有作为实验来测量。页面数量来自待迁移清单文件的历史：决定当天约 360 行，六天后为零。下面这一部分是我们根据历史记录数出来的：待迁移清单在决定当天约有 360 行，五天后仍约有 360 行。8 批页面每批 28 到 61 个，从第一批到最后一批，都在同一个下午约 2 小时 20 分钟内提交；8 批每批约 125 张的卡片在约 20 分钟内提交完。迁移的提交重命名了 0 个文件，删除了 0 行正文。我们没有与脚本转换做过对比，所以说不出生成的描述会有多少是错的。逐页阅读写出的描述和脚本生成的描述，可以抽一部分页面来比较，但我们还没有做过，所以页面的核心主张仍定为亲历 (`experienced`)。
