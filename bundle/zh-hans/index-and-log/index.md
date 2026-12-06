# Index 与更新日志

在 OKF 中，`index.md` 列出目录里有什么，`log.md` 记录改了什么，规范把两者都定为可选。本节介绍我们怎样保证每个页面都能从某个 index 到达，index 和更新日志变长后要付出什么代价，以及它们在哪些地方出过问题。

* [检查每个概念能否从 index 到达，并打印缺失的那一行](every-concept-reachable-from-an-index.md) - 规范不要求 index，但没有任何 index 链接到的页面，读者就找不到。把“能否从根 index 到达”做成检查，并让检查打印出要添加的那一行，以及应该加到哪个 index 文件。
* [写好 description，让 index 能当查找表用](descriptions-make-the-index-a-lookup.md) - 把读者会用来查找的词写进每条 description，这样只读 index 就能回答“有没有讲这件事的页面”，不必逐个打开页面。在我们约 1,000 张参考卡片的库里，每条 description 都写明这张卡片用在什么场合。
* [index 的长度会超出计划](indexes-grow.md) - 我们预计最大的 index 会有 150 到 190 行，结果几周内就分别长到约 220 行和约 230 行，卡片库的 index 更是超过了 1,000 行。每增删一个页面都要改 index 的一行，所以大的分组要从一开始就拆成单独的 index。
* [不要把 index 放进始终加载的上下文](indexes-in-always-loaded-context.md) - 智能体每次调用都会加载的文件，每次调用都要付出代价。在一次试验中，把这些文件改成带 index 的 OKF 形态后，总量从约 65 KB 增加到约 90 KB，超出了我们 65 KB 的上限，所以我们把这些文件留在 bundle 之外，也不给它们建 index。
* [改动结构时，在同一次变更里写好更新日志](write-the-log-in-the-same-change.md) - log.md 里每次结构变更写一行散文，放在日期标题下，最新的在前，而且这一行要写在变更本身里。我们把这一步放在变更清单的最后，并用检查拒绝带 frontmatter 的文件和顺序错误的标题。
* [我们的更新日志里，五分之一的行记录的是“没有变化”](log-noise.md) - 结构更新日志里约每五行就有一行，只记录了某个页面的指纹已刷新、内容并无变化，而且反复出现的总是那几个页面。另外，第一个日期标题之上还有 17 行，格式检查没有检查到那里。
