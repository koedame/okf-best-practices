# 对比

OKF 与 RAG、关键词搜索、纯 Markdown、wiki 以及 LLM Wiki 模式的关系，以及工具停摆后各种方式还剩下什么。每一页都先说明另一方更擅长什么，再说明 OKF 适合用在哪里。

* [OKF 与 RAG：检索找到了单个事实，只有读 index 答出了列表类问题](okf-and-rag.md) - RAG 找出与问题匹配的段落；OKF 以固定、可检查的形式记录有哪些内容。OKF bundle 可以作为 RAG 的输入。在一个约 110 个页面的 bundle 上测试时，关键词检索和嵌入检索都找到了单个事实。只有读 index 并打开页面的智能体，对列表类问题给出了准确的答案；嵌入检索常常返回该节的 index，但答案仍不准确。
* [对于搜索本来就能找到答案的问题，OKF 的结构没有帮助](okf-and-search.md) - 同一个大语言模型 (LLM) 基于同样的文档回答 24 个问题，文档有三种形态，每种形态都是 24 题答对 23 题，而 OKF 形态用的词元最多。如果关键词搜索就能找到答案，采用 OKF 应该出于别的理由，或者干脆不用。
* [相比纯 Markdown，OKF 换来类型、index 和检查](okf-and-plain-markdown.md) - OKF 页面就是多了几行 frontmatter 的纯 Markdown 页面。区别在于：每个页面都有类型，每个目录都可以列出自己的页面，检查工具可以强制执行这两点。在我们故意埋入的 60 处写作错误中，我们的检查工具发现了全部 60 处，对纯 Markdown 做的链接检查发现了 20 处。如果没人会读 index，也没人会运行检查工具，纯 Markdown 就够了。
* [OKF 与 wiki：LLM 智能体通过 wiki API 答对了 60 个问题中的 59 个，把同一批页面作为 bundle 文件来读时答对了 60 个中的 60 个](okf-and-a-wiki.md) - 在一份约 900 个页面的虚构规范上做的测试中，LLM 智能体通过 wiki API 答对了 60 个问题中的 59 个，把 OKF bundle 作为文件来读时答对了 60 个中的 60 个，在 wiki 上的工具调用次数约为 1.2 倍。wiki 更容易编辑、bundle 更容易评审和检查，这是我们的经验，没有统计。如果要把 bundle 的页面发到 wiki，先去掉 frontmatter，并改写只在别的系统里才有效的链接。
* [LLM Wiki 从一段提示词起步，OKF 把它的形态固定下来，让其他工具可以依赖](okf-and-the-llm-wiki-pattern.md) - LLM Wiki 是一种模式：你收集资料，由 LLM 据此编写并维护一个 Markdown wiki，起步时不需要任何规则。OKF 把这一模式形式化为一种格式，规定了必需的 type、固定的 index 和更新日志形式，以及可选的来源字段。当工具、其他人或其他 bundle 也要读同一批文件时，这些规定就有了回报。
* [在 JSON 字符串里，Markdown 正文对 grep 和 diff 来说只有一行；YAML 块标量保留各行](markdown-body-in-json-or-yaml.md) - 我们把约 170 个页面存成 JSON 和三种 YAML 形态，Markdown 正文放在一个字段里。在 JSON 中，每份正文都变成了一行转义过的文本。锚定在行首的搜索，以及包含双引号或反斜杠的搜索，一个页面也没有找到；改一个词，diff 里就多出约 12,000 字节。YAML 块标量保留了每一行。带搜索工具的 LLM 智能体在每种形态下都答得几乎一样好。
* [拿掉渲染器：在一项测试中，LLM 智能体从原始 YAML 记录答对了 60 个问题中的 60 个，从 OKF bundle 也答对了 60 个中的 60 个](what-remains-when-the-tools-stop.md) - 在一份含 360 条需求的虚构规范上做的测试中，没有渲染器的 LLM 智能体从原始 YAML 记录答对了 60 个问题中的 60 个，与从 OKF bundle 读时相同，工具调用次数约为 1.3 倍。拿掉检查工具、生成器、查看器和 git，bundle 仍然是可读的 Markdown；人需要渲染器，这一点是论证，没有统计。没有这些工具，检查就停了，页面过时了也没人察觉。
