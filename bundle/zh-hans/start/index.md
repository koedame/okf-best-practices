# 从这里开始

OKF 是什么，规范留给你什么，OKF 给一个团队带来了什么、又让它付出了什么，什么时候可以不用它，以及如何建立第一个 bundle。在阅读各个实践页面之前，先读这些。

* [OKF 是由带 YAML frontmatter 的 Markdown 文件组成的目录](what-is-okf.md) - OKF bundle 是一棵由 Markdown 文件组成的目录树，当文件的 frontmatter 声明了非空的 type 时，它就成为一个概念。规范对此之外要求很少，规范的文本是规范仓库中的 SPEC.md。
* [符合性只有两个条件，约定由你来补充](what-the-spec-leaves-to-you.md) - 当 frontmatter 能够解析，并且 index.md 与 log.md 格式正确时，bundle 就符合 OKF v0.3。type 的名称、必需的键、index 的覆盖范围、过时和关系类型都留给你自己决定，而这些选择决定了 bundle 是否好用。
* [人、LLM 智能体和工具各自承担能可靠完成的工作，三者读的是同一个文件](people-agents-and-tools-share-one-file.md) - 本指南中的实践把只有一个正确答案的检查交给工具，把阅读和起草交给 LLM 智能体，把决定和评审留给人。三者读的都是同一个带 YAML frontmatter 的 Markdown 文件，所以在 OKF 中这种分工行得通。
* [OKF 带给我们统一的形态和可读的 index，而不是更好的检测或回答](benefits-and-costs.md) - 把文档迁移到 OKF，让每个页面有了统一的形态，也让 index 可以当作查找表使用。在我们的测试中，它没有改善过时检测，也没有提高大语言模型 (LLM) 的回答准确率；它的代价是每个页面一行 index、一个检查工具，以及逐页迁移。
* [如果搜索已经能回答问题、页面很少，或者没人读 index，你可能不需要 OKF](when-not-to-use-okf.md) - OKF 换来的是带类型、带 index 的形态。如果搜索已经能找到读者需要的内容，页面很少，或者没有人或智能体去读 index，你付出了代价，却得不到这份回报。
* [第一个 bundle 是一个目录、一个根 index，外加从第一天起遵守的五条规则](your-first-bundle.md) - 从一个你已在维护的目录开始。添加带 okf_version 的根 index.md，读完每个页面后为它写上 type、title 和 description，把每个页面列入某个 index，并在第一天就采用五条规则。其中后来才补上的一条，让我们重写了 17 个页面和相关代码。
