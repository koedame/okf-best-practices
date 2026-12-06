# 在现有仓库中采用 OKF

我们如何决定采用 OKF，并把几百个现有页面迁移进 bundle，同时不破坏任何已经依赖它们的东西。在转换任何东西之前，先读这些。

* [先确定你期望 OKF 带来什么，再去测量](measure-before-you-adopt.md) - 我们按最初期望的两件事来测量 OKF，一是更好的过时检测，二是更好的智能体回答；没有发现提升，于是决定不采用。五天之后，我们出于另一个原因采用了它，即统一的形态和可读的 index，并且为测量中暴露的三项代价各找了一个补救办法。
* [把其他工具按自己的格式读取的文件留在 bundle 之外](decide-what-stays-outside.md) - 智能体规则文件、指令文件，以及工具按固定形态读取的其他 Markdown，应当保持原有形态，留在所有 bundle 之外。在一次试验中，给我们智能体的规则文件加上 OKF frontmatter 和 index，使它每次都会加载的上下文从约 65 KB 增加到约 90 KB。
* [frontmatter 会破坏把页面当作纯文本读取的工具](frontmatter-breaks-exports.md) - 我们加上 OKF frontmatter 之后，一次 wiki 导出把 frontmatter 显示成了可见文本，一项回读检查比较了错误的内容，一条行数限制也失败了。迁移之前，列出所有发送、计数或哈希你的 Markdown 的工具，并在这些地方去掉或跳过 frontmatter。
* [一次迁移一个目录，并读完每个页面](migrate-one-directory-at-a-time.md) - 不要用一次脚本处理来转换现有的文档树。让每个目录成为它自己的 bundle，列出尚未迁移的页面，并分批迁移，每批都由人读完每个页面再写它的描述。
* [已迁移和未迁移的页面可以共存于同一个 bundle](mixed-bundles-are-valid.md) - 没有 type 的 Markdown 文件不是概念，消费者会跳过它，所以迁移到一半的 bundle 仍然符合规范。可以利用这一点逐步迁移，但要把例外清单保留在你的检查工具里，并在迁移结束时删掉它。
* [迁移时保留文件名和位置](keep-paths-stable.md) - 概念的 ID 就是它的路径，而其他文件已经按路径指向你的页面。迁移时只添加 frontmatter 和一行 index，不要移动或重命名文件。
* [把无法加 frontmatter 的 Markdown 放进附有理由的排除表](exclusions-need-reasons.md) - 有些 Markdown 文件一加 OKF frontmatter 就会出问题。把每个这样的文件或一个模式，连同一行理由一起列出来，并让检查工具报告文件已不存在的条目，这样这张表就不会烂掉。
* [对已按编号被引用的记录，指向它们而不是复制它们](dont-copy-what-is-already-cited.md) - 当新的 bundle 需要用到已有的编号记录 (例如被引用约 190 次的决策记录) 时，让它们留在原处，从外部指向它们。副本会造成两个东西共用一个 ID，而用同一个前缀新建的 type 会让每个 ID 都变得有歧义。
* [先为变化发生的地方写文档，其余部分粗粒度覆盖](start-where-change-happens.md) - 不要试图一次为整个代码库写出详细的文档。在代码正在变化的地方添加详细文档，用粗粒度的概述覆盖其余部分，并把它们的漂移列出来而不是标成警告，不跟随代码的记录则留在跟踪代码的 bundle 之外。
