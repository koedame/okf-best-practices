---
type: Practice
title: "用检查工具约束格式，不靠书面规则"
description: "像“新页面必须符合 OKF”这样的书面规则，在有人添加页面时并不会有人去读。在测试套件里运行检查工具，变更进入主分支前再运行一次，让它直接打印出要改的那一行；文字说明则留给被检查拦下的人查阅。"
tags: [checks, ci, adoption]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/enforce-with-checks-not-prose.md
x-okfbp-source-sha256: "e9e280fbc97c671fd2bf8649331a00dc7de68db20ded0b538eb013d0d55019a6"
---

# 用检查工具约束格式，不靠书面规则

贡献指南里写着“新页面必须有 frontmatter”，只有每个人都记得去读才管用。改成让检查工具失败：在测试套件里失败一次，在把变更放进主分支的那一步再失败一次，并让它打印出能修好问题的那一行。这样书面规则的用途就缩小了：成了被检查拦下之后去读的说明。

## 经过

服务在几台机器之间迁移期间，接连漏过了三个配置错误。每一次都是某份状态还放在一台机器上，读取它的进程却已经搬到了另一台，没有人能在同一处同时看到两边：读到了过时的记录、新机器读不到某个标记、允许列表没有更新。

我们的对策是建一个设计记录 bundle，写明每份状态放在哪里、由谁读取，再配一份配置变更检查清单。清单的每一项都带一个示例，每个示例都是一次真实的疏漏。

但只有检查清单还不够。书面规则在关键时刻并不会有人去读：修改配置文件的人、正在收尾任务的智能体，想的都是手上这次修改，不是检查清单。所以每个设计页面还记录了它所描述的配置文件的哈希，文件变了而页面没变，测试套件就会失败。

## 我们的做法

现在给新规则选手段时，我们按下面的顺序考虑，上一层不适用才往下走：

1. **设计**：让错误根本无法发生 (默认值、必填参数)。
2. **钩子、lint、CI**：由机器拦下。
3. **测试**。
4. **文字**：写在文档里的规则。

选择文字时，要用一行说明为什么上面几层都不适用。

OKF 格式本身由我们自己写的检查工具在两个地方检查：

- **测试套件里**。新页面没有 frontmatter、`type` 不在我们的 type 词表里、缺少 `title` 或 `description`、页面无法从任何 `index.md` 到达，都会失败。
- **把变更合入主分支的工具里**。工具先变基到最新的主分支，再运行检查工具。只要报告中有一行指向本次变更改动的文件，就拒绝推送，并以非零状态退出。

检查工具的输出直接给出修法，而不只是描述问题：

```text
$ check-bundle
docs/how-to/rotate-keys.md: no frontmatter. Add at the top:
  ---
  type: How-to
  title: <one line>
  description: <one or two sentences>
  ---
docs/how-to/rotate-keys.md: not reachable from an index. Add to docs/how-to/index.md:
  * [Rotate keys](rotate-keys.md) - <description>
2 problems
```

持续集成 (CI) 步骤示意：

```yaml
# .ci/docs.yml
docs-format:
  run: ./tools/check-bundle
  on: [pull_request, push_to_main]
  fail_on: nonzero_exit
```

文字说明并没有消失，而是变成一个很短的页面，供被检查工具拦下的人查阅：每条消息是什么意思，修法怎么写。

## 代价与不适用的场景

- **要维护一个检查工具**。我们的检查工具有自己的测试套件。只有检查工具知道的规则，仍然需要在别处解释。
- **进入主分支的每条路径都得运行它**。我们的检查在合入工具和测试套件里运行。直接推送会绕过合入工具；我们把这个限制写了下来，没有假装这条路已经堵上。
- **噪声大的规则做成阻断检查，比文字说明更糟**。规则如果在许多没问题的页面上触发，人们学会的是绕过它，而不是读它。只对能准确表述的规则设置阻断；见[只在页面与文件紧密关联的地方运行检查](scope-checks-narrowly.md)和[一个没有关联的测试，不该拦住所有人的工作](dont-block-unrelated-work.md)。

如果 bundle 只有十几个页面、一个作者，书面规则加上定期看一眼，比写检查工具成本更低。

注意规范要求什么、不要求什么。没有 frontmatter 或没有 `type` 的 `.md` 文件不是概念，会被跳过，不影响符合性 ([OKF v0.3 §3.2, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。“每个页面都必须是概念”是你自己的规则，不是规范的规则，所以才需要你自己的检查工具。

## 证据

证据等级：亲历 (`experienced`)。三次疏漏和改用机器检查都是真实发生的。此后这些检查拦下过真实的变更，其中一例见[没有重新 stamp 的变更让主分支报红 2 小时 39 分钟](unstamped-changes-break-main.md)。我们没有统计改用前后的疏漏数量，也从未只靠检查清单运行、看它失败，所以既给不出比率，也不能断言文字说明本来会失败。

这一部分是测量过的：格式检查实施之后能不能守住。最后一个旧页面迁移完之后的十天里，我们的 bundle 新增了约 200 个页面。其中两个页面在某次提交里没有 frontmatter，但两次都是同一次推送中几秒后的另一个提交补上了 frontmatter 或删掉了文件；没有一个页面在缺少 `type` 的状态下进入，现在也没有留下任何没有 frontmatter 的页面。我们无法把这段时间与只有书面规则的时期相比，因为规则和检查是一起加入的。页面的核心主张，即书面规则在关键时刻没人读，仍然属于亲历。让检查工具打印出智能体应当添加的那一行，见[让检查工具打印出要添加的那一行](../agents/let-the-checker-write-the-line.md)。
