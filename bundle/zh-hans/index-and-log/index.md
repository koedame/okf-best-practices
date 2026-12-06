# Index 与更新日志

在 OKF 中，`index.md` 列出一个目录里有什么，`log.md` 记录改了什么，规范把两者都定为可选。这一节讲我们如何让每个页面都能从某个 index 到达，index 和更新日志越长代价如何，以及它们在哪些地方出了问题。

* [检查每个概念都能从 index 到达，并打印缺失的那一行](every-concept-reachable-from-an-index.md) - 规范不要求 index，但没有任何 index 链接的页面，读者找不到。把“从根 index 可到达”做成检查，并让检查打印出要添加的那一行和应添加到的 index 文件。
* [编写 description，让 index 成为查找表](descriptions-make-the-index-a-lookup.md) - 把读者会查找的词写进每条 description，这样读一个 index 就能回答“有没有关于这个的页面”，不必打开页面。在我们约 1,000 张参考卡片的库里，每条 description 都写明这张卡片用在哪里。
* [index 会长得超出预期](indexes-grow.md) - 我们预计最大的 index 会达到 150 到 190 行。几周内它们就长到约 220 行和 230 行，一个卡片库的 index 超过了 1,000 行。每增删一个页面就要改 index 的一行，所以大的分组要一开始就拆成各自的 index。
* [不要把 index 放进始终加载的上下文](indexes-in-always-loaded-context.md) - 智能体每次调用都会加载的文件，每次调用都要付出代价。在一次试验中，把这些文件改成带 index 的 OKF 形态后，总量从约 65 KB 增加到约 90 KB，超出了 65 KB 的上限，所以我们把它们留在 bundle 之外，也不在那里放 index。
* [在改动结构的同一次变更里写下更新日志的那一行](write-the-log-in-the-same-change.md) - 把 log.md 写成每次结构变更一行的散文，放在按日期分组的标题下，最新的在前，并在变更本身里写下这一行。我们把它放在变更清单的最后，检查会拒绝 frontmatter 和顺序错误的标题。
* [我们的更新日志有五分之一在说什么都没变](log-noise.md) - 结构更新日志里约每五行就有一行只记录了某个页面的指纹被刷新、内容并无变化，而且反复出现的是同样那几个页面。另外有 17 行位于第一个日期标题之上，格式检查没有检查到那里。
