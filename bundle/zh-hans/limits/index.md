# 局限

本节讲仅靠 frontmatter 和 Markdown 正文做不到的事，以及我们补上的东西：检查工具、正文里的块，或者供 linter 读取的标记。指望这种格式强制执行任何规则之前，先读这几页。

* [仅靠 frontmatter 做不到的事](what-yaml-alone-cannot-do.md) - 有五个问题，我们试图只用 YAML frontmatter 解决，但没有正文或工具的配合就做不到：内容哈希、带类型的关系、被 YAML 读成另一种类型的值、解析开销，以及手写风格。每个问题都写明了我们试过什么、缺了什么、补上了什么。
* [仅靠 Markdown 正文做不到的事](what-markdown-alone-cannot-do.md) - 有六个问题，仅靠行文和 Markdown 结构解决不了：知道有哪些页面、拦不下变更的检查清单、没有类型的链接、必须填满的表格、从路径猜出来的依赖，以及存在于所有页面之外的状态。每个问题都写明了我们试过什么、缺了什么、补上了什么。
* [通用工具会忽略你的扩展键](generic-tools-ignore-your-extensions.md) - 通用的 OKF 工具会保留你的 x- 键，但不会把它们当作关系读取，所以只写在 frontmatter 里的链接，查看器和图谱工具都看不到。把同样的关系作为普通 Markdown 链接生成到正文里。
