# 从这里开始

本节介绍 OKF 是什么、规范把哪些事留给你决定、工具能在它之上做什么、一个团队用 OKF 得到了什么又付出了什么、采用之前常见的顾虑及其回答、什么时候可以不用它，以及怎样做出第一个 bundle。读各个实践页面之前，请先读这些。

* [OKF 是由带 YAML frontmatter 的 Markdown 文件组成的目录](what-is-okf.md) - OKF bundle 是由 Markdown 文件组成的目录树，frontmatter 中声明了非空 type 的文件就是概念。除此之外规范几乎没有别的要求，规范全文是规范仓库中的 SPEC.md。
* [符合性只有两个条件，约定由你来补充](what-the-spec-leaves-to-you.md) - frontmatter 能解析、index.md 和 log.md 格式正确，bundle 就符合 OKF v0.3。type 的名称、必需的键、index 的覆盖范围、过时和关系类型都由你决定，而 bundle 好不好用，取决于这些选择。
* [借助 OKF 的 type、frontmatter 和 x- 键，可追溯性工具得以检查、追溯和复查文档](what-tools-can-do-with-okf.md) - 我们的可追溯性工具把文档种类、带类型的关系和指纹存放在 OKF 的 frontmatter 和 x- 键中，并据此按种类检查文档、发出复查请求；在一次回放中，需要的 305 次复查全部发出。去掉三者中的任何一项，匹配工作就会停止。关系类型、检查和过时规则都是这个工具自己定的。
* [人、LLM 智能体和工具各做自己能可靠完成的事，三者读同一个文件](people-agents-and-tools-share-one-file.md) - 本指南的实践把只有唯一正确答案的检查交给工具，把阅读和起草交给 LLM 智能体，把决策和评审留给人。三者读的是同一个带 YAML frontmatter 的 Markdown 文件，所以这种分工在 OKF 中行得通。
* [OKF 把机器能检查的部分放进结构，其余留作文字](what-a-machine-checks-and-what-stays-prose.md) - 纯 Markdown 没有任何可供机器检查的东西，只用结构化数据又没有地方安放文字。OKF 把可检查的部分放在 frontmatter、链接和 index 里，把需要判断的部分放在正文里，于是工具、LLM 智能体和人各自承担自己擅长的工作。文中也说明了什么时候只用结构化数据更合适，什么时候纯 Markdown 就够了。
* [OKF 带来的是统一的页面形态和好查的 index，而不是更好的检测或回答](benefits-and-costs.md) - 文档迁移到 OKF 后，每个页面有了统一的形态，index 也能当作查找表使用。在我们的测试中，过时检测没有改善，大语言模型 (LLM) 的回答准确率也没有提高。代价是每个页面要在 index 中写一行、要维护一个检查工具、要逐页迁移。
* [OKF 0.3 不必等到 1.0 就能用，可以从一个目录开始，停用后留下的仍是普通 Markdown](concerns-before-adopting.md) - 团队在采用 OKF 之前提出的顾虑，用本指南已经统计过的结果来回答。例如，两次升级中出现了四项不兼容变更，而只带 type、title 和 description 的页面一页都不用改。像停用 OKF 这样我们没有试过的事，页面会直接说明。
* [搜索已经够用、页面很少或没人读 index 时，你可能不需要 OKF](when-not-to-use-okf.md) - OKF 带来的是有类型、有 index 的文档形态。如果搜索已经能找到读者需要的内容，或者页面很少，或者人和智能体都不读 index，那么代价照付，却得不到这份回报。
* [第一个 bundle：一个目录、一个根 index，加上从第一天起遵守的五条规则](your-first-bundle.md) - 从一个你已经在维护的目录开始。添加带 okf_version 的根 index.md，读完每个页面后再给它写上 type、title 和 description，把每个页面列入某个 index，并从第一天起采用五条规则。其中有一条我们是后来才补上的，结果重写了 17 个页面和相关代码。
* [从零开始的 bundle 先标为草稿，等代码和测试到位后再打开所有检查](starting-from-nothing.md) - 在一个没有可迁移内容的新项目中，13 分钟内写了 84 份文档，54 条需求没有一条有测试设计。这样的 bundle 要标为草稿，在同一个变更中重建 index，并在代码和测试结果关联之后打开所有检查；有一个 bundle 在约 22 小时后做到了这一点。
* [论文或综述的 bundle 给每条论断关联一项测量，并写明什么会推翻它](use-okf-for-a-paper-or-a-survey.md) - OKF 不只用于软件。在一篇研究论文背后的 bundle 里，要给每条论断关联一项测量，并给每条论断加一节，写明什么会推翻它。在我们的 bundle 里，缺口是由“推翻条件”一节发现的，测量规则从来没有需要拦下什么。
* [每多一层文档就多一份评审工作，按评审得过来的层数来选](more-document-layers-more-to-review.md) - 在一个项目里，文档从三层增加到五层，文档相对代码的体量在两次重新统计中从 40% 升到 72%，约为 1.8 倍。健康检查会标出比代码还长的文档。要按评审得过来的程度选层数，并去掉只是照抄实现的层。
