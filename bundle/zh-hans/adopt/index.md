# 在现有仓库中采用 OKF

本节记录我们如何决定采用 OKF，又如何把几百个现有页面迁进 bundle，同时不弄坏已经依赖这些页面的任何东西。动手转换之前，先读这几页。

* [先明确对 OKF 的期望，再去测量](measure-before-you-adopt.md) - 我们按最初期望的两件事测量了 OKF：更好的过时检测，以及更好的智能体回答。结果没有提升，于是决定不采用。五天后，我们出于另一个理由采用了它：统一的格式和可读的 index。测量中暴露的三项代价，也各自找到了补救办法。
* [把其他工具按自己的格式读取的文件留在 bundle 之外](decide-what-stays-outside.md) - 智能体的规则文件、指令文件，以及其他由工具按固定格式读取的 Markdown，应保持原样，放在所有 bundle 之外。一次试验中，我们给智能体的规则文件加上 OKF frontmatter 和 index 后，智能体每次都要加载的上下文从约 65 KB 涨到了约 90 KB。
* [frontmatter 会让按纯文本读取页面的工具出错](frontmatter-breaks-exports.md) - 我们加上 OKF frontmatter 后，一次 wiki 导出把 frontmatter 显示成了正文文字，一项回读检查比对了错误的内容，一条行数限制也没通过。迁移之前，先列出所有会发送、统计你的 Markdown 或对它计算哈希的工具，让它们去掉或跳过 frontmatter。
* [按目录逐个迁移，每个页面都要读](migrate-one-directory-at-a-time.md) - 不要用脚本一次性转换现有的文档树。让每个目录各自成为一个 bundle，列出尚未迁移的页面，然后分批迁移；每一批都有人逐页读过，再写页面的描述。
* [已迁移和未迁移的页面可以共存于同一个 bundle](mixed-bundles-are-valid.md) - 没有 type 的 Markdown 文件不是概念，消费者会跳过它，所以迁移到一半的 bundle 仍然符合规范。可以借此逐步迁移，但要在检查工具里保留一份例外清单，并在迁移结束时删掉。
* [迁移时保留文件名和位置](keep-paths-stable.md) - 概念的 ID 就是它的路径，其他文件也已经按路径指向你的页面。迁移时只加 frontmatter 和 index 里的一行，不要移动或重命名文件。
* [把无法加 frontmatter 的 Markdown 列入排除表，并写明理由](exclusions-need-reasons.md) - 有些 Markdown 文件一加 OKF frontmatter 就会出问题。把这些文件逐个列出 (或写成模式)，每条附一行理由，并让检查工具报告文件已不存在的条目，这张表才不会慢慢失效。
* [已按编号被引用的记录，指向原件而不复制](dont-copy-what-is-already-cited.md) - 新的 bundle 要用到已有的编号记录 (例如被引用超过 1,000 次的决策记录) 时，让记录留在原处，从外部指向它们。复制会让两样东西共用一个 ID；用同一个前缀新建 type，则会让每个 ID 都产生歧义。
* [先给正在变化的代码写文档，其余只做粗粒度覆盖](start-where-change-happens.md) - 不要试图一次为整个代码库写详细文档。在代码正在变化的地方加详细文档，其余部分用粗粒度概述覆盖，概述的漂移只列出、不作为警告；不跟随代码变化的记录，放在跟踪代码的 bundle 之外。
