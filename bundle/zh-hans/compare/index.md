# 对比

OKF 与 RAG、关键词搜索、纯 Markdown 和 wiki 的关系。每一页都先说明对方更擅长什么，再说明 OKF 适合用在哪里。

* [OKF 与 RAG 处在不同的层](okf-and-rag.md) - RAG 找出与问题匹配的段落；OKF 以固定且可检查的形式记录有哪些内容。两者不是竞争关系，OKF bundle 可以作为 RAG 的输入。我们没有把两者放在一起测量过。
* [对于搜索本来就能找到答案的问题，OKF 的结构没有帮助](okf-and-search.md) - 同一个大语言模型 (LLM) 基于同样的文档、以三种形态回答 24 个问题，每种形态都是 24 题答对 23 题，而 OKF 形态用的词元最多。如果关键词搜索就能找到你要的答案，请出于别的理由采用 OKF，或者不采用。
* [相比纯 Markdown，OKF 换来类型、index 和检查](okf-and-plain-markdown.md) - OKF 页面就是多了几行 frontmatter 的纯 Markdown 页面。区别在于：每个页面都有类型，每个目录都可以列出自己的页面，检查工具可以强制执行这两点。如果没人会读 index，也没人会运行检查工具，纯 Markdown 就够了。
* [OKF 与 wiki 的取舍：易于编辑，还是评审与纯文件](okf-and-a-wiki.md) - 对不用 git 的人来说，wiki 更容易编辑和搜索。OKF bundle 给你 diff、变更落地前的评审、CI 中的检查，以及无需 wiki API 就能被智能体读取的页面。如果你把 bundle 的页面发到 wiki，请去掉 frontmatter，并改写只在另一个系统里才有效的链接。
