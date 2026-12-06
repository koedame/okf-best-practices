# 局限

仅靠 frontmatter 和 Markdown 正文做不到什么，以及我们补上了什么：检查工具、正文中的块，或者 linter 会读取的标记。在指望这种格式能强制执行任何事情之前，请先读这几页。

* [仅靠 frontmatter 做不到的事](what-yaml-alone-cannot-do.md) - 我们试图只用 YAML frontmatter 解决、却没有正文或工具的帮助就做不到的五个问题：内容哈希、带类型的关系、被 YAML 读成另一种类型的值、解析开销，以及手写风格。每个问题都写明了我们试过什么、缺了什么、补上了什么。
* [仅靠 Markdown 正文做不到的事](what-markdown-alone-cannot-do.md) - 仅靠行文和 Markdown 结构无法解决的六个问题：知道有哪些页面、无法拦下变更的检查清单、无类型的链接、必须填满的表格、从路径猜出的依赖，以及存在于任何页面之外的状态。每个问题都写明了我们试过什么、缺了什么、补上了什么。
* [通用工具会忽略你的扩展键](generic-tools-ignore-your-extensions.md) - 通用的 OKF 工具会保留你的 x- 键，但不会把它们当作关系来读，因此只存在于 frontmatter 里的链接，对查看器和图谱工具来说是不可见的。把同样的关系作为普通 Markdown 链接生成到正文里。
