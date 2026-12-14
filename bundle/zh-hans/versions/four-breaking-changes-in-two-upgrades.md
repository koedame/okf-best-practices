---
type: Pitfall
title: "两次升级里列出的四处不兼容变更，以及一处未列出的"
description: "从 v0.1 到 v0.3，OKF 规范列出了四处不兼容变更，每次升级两处。逐个版本比对文本后，我们在第一次升级里找到的是同样的两处，在第二次升级里又多找到一处，变更清单把它称为澄清。1.0 之前这是允许的，所以 frontmatter 最好只用一直没变过的键，并固定你所针对的版本。"
tags: [versions, breaking-changes, adoption]
x-okfbp-nav-title: "两次升级里的不兼容变更"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "f453a5d8f7d1be14ed61ff903f9f88ba6e36b5b0ee7d2b6ed7cddaf26da87681"
---

# 两次升级里列出的四处不兼容变更，以及一处未列出的

OKF 还没到 1.0。从 v0.1 到 v0.3，规范为每次升级列出了两处不兼容变更。我们自己比对了全部三个版本的文本，在第一次升级里找到的是同样的两处，在第二次升级里则找到了第三处。如果现在采用，就要为下一次不兼容变更做好准备：frontmatter 只用没变过的键，并记下你遵循的是哪个版本、读的是该版本的哪一版文本。

## 经过

![OKF 规范列出了 1.0 之前两次升级中的四处不兼容变更，每次升级两处。](okf-version-timeline.svg)

规范自己的变更清单列出了这些不兼容变更。从 v0.1 到 v0.2 (OKF v0.3 附录 B.1)：

1. **`generated.at` 取代了 `timestamp`**。没有 `generated` 时，消费者可以退回去读旧的 `timestamp`。

   ```yaml
   # v0.1
   timestamp: "<when the content last changed>"
   # v0.2 and later
   generated: { by: writer-agent/1.0, at: "<when the content last changed>" }
   ```

2. **frontmatter 里的 `sources` 取代了正文里的 `# Citations` 列表**。消费者仍然可以解析旧的 `# Citations` 一节。

从 v0.2 到 v0.3 (OKF v0.3 §13.1)：

3. **不带前导 `/` 的路径字段，从所在文件的目录开始解析**。如果像 v0.2 的示例那样从 bundle 根目录写起，这样的裸路径就无法再正确解析。对于声明为 0.2 或更早、或者没有声明版本的 bundle，消费者可以退而尝试从 bundle 根目录解析 (OKF v0.3 §6.2)。

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **信任层级只看当前有效的验证**。`verified` 事件的时间不早于 `generated.at` 时才算数 (OKF v0.3 §5.3)。页面经人工评审后如果又被编辑，就会从 human-reviewed 降下来。这一处没有回退办法。

### 变更清单没有列出的一处

我们逐句比对了 v0.2 和 v0.3 的文本，找的是任何会让一个有效的 v0.2 bundle 变得无效、或被读成另一种意思的规则。除了第 3、第 4 处，我们还找到了一处。

5. **名称以 `.` 开头的文件和目录不再属于 bundle** (OKF v0.3 §3.2)。v0.2 说，除 `index.md` 和 `log.md` 之外，每个 `.md` 文件都是一个概念。放在 `.drafts/` 这类目录里的概念，现在会被跳过，不管 bundle 声明的是哪个版本。官方 v0.3 验证器对此什么也不报，官方扫描器则少列出一个概念。

v0.3 把这一条列为澄清 (OKF v0.3 §13.2)。规范是用字段和值来定义不兼容变更的 (OKF v0.3 §12)，而这条规则讲的是文件，所以两种读法都说得通。我们把它算进来，是因为消费者会把同一个 v0.2 bundle 读成不同的样子。

还有两处变更处在边界上，我们没有算进来。官方 v0.3 验证器会拒绝带 frontmatter 的 `log.md`，而 v0.2 没有提到这一点。没有 `at` 的 `verified` 事件以前能给出信任层级，现在会被忽略；不过 v0.2 本来就把每个事件描述为同时带有这两个键。

v0.2 在发布之后也改过。它最初的文本把 `stale_after`、`last_modified` 和 `usage_window` 定义为日期。同一版本后来的一次编辑，把它们改成了带时区偏移的日期时间。v0.3 又接受只有日期的值，并给了固定的含义 (OKF v0.3 §13.2)。

v0.3 还新增了 `superseded_by`、bundle 根目录 index 里的 `title`、`description` 和 `license`，以及 `x-` 扩展键的规则 (OKF v0.3 §13.3)。另外还澄清了若干规则，但没有造成不兼容，包括时间戳格式，以及链接和路径的解析方式 (OKF v0.3 §13.2)。

这些都不违反规则。1.0 之前，次版本可以包含不兼容变更，只要在变更一节里逐条列出 (OKF v0.3 §12)。规范没有说 1.0 什么时候到来，也没有说要满足什么条件。

## 我们的做法

我们有一个 bundle 是按 v0.2 写的，后来迁到了 v0.3。其他 bundle 一开始就是 v0.3。

- **固定版本**。每个 bundle 的根目录 `index.md` 声明 `okf_version: "0.3"`，值不一样，检查工具就会失败。要提高版本，必须专门做一次有意的变更。
- **手写的 frontmatter 只保留三个键**。人和智能体手写的页面只有 `type`、`title` 和 `description`。列出的不兼容变更都没有涉及它们，所以换版本时这些页面不用改。由我们的可追溯性工具写出的页面还带有 `generated` 和 `sources`，所以变更可能波及它们。
- **每次升级都重读 type 词表**。版本提高时，对照新文本评审 type 清单和必填键。
- **记录提交，而不只是版本号**。v0.3 去掉草稿标记的那一天，定义 MUST、SHOULD 等关键词的那句话也从文本里删掉了。规范说，版本发布后，对规范性文本的改动需要发布新版本 (OKF v0.3 §12)。这次编辑算不算对规范性文本的改动，规范没有说明。记下你读的是哪个提交，以后才能回答这个问题。

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## 代价与影响较小的场景

我们最初决定不采用，原因之一就是这种变动：遵循格式的代价，比任何测得出的收益都来得早 (见[采用之前先测量](../adopt/measure-before-you-adopt.md))。每次升级都要评审 type 词表、检查工具，以及所有用到路径字段或验证的页面。

如果页面只用 `type`、`title` 和 `description`，而且没有一个放在名称以 `.` 开头的目录里，这些变更本来都碰不到它们。不兼容变更落在 `sources`、路径字段、信任层级和概念可以存放的位置上。这些用得越多，每次升级的成本就越高。

## 证据

证据等级：就标题中的主张而言是实测 (`measured`)。对两次升级，我们都没有依赖变更清单。我们把每一个带规范性关键词的句子都读了一遍，先逐条分类，然后才把结果与清单对照。

对 v0.1 到 v0.2，我们把 v0.1 中约 25 个规范性句子逐一与 v0.2 的文本对应起来。被打破的规则有两条：第 1、第 2 处变更。其余的句子被保留、改了措辞，或者只对消费者变得更严格，比如 v0.1 写的是 SHOULD NOT，后来改成了 MUST NOT。v0.1 的文本保存在规范最初发布的那个公开仓库的历史里。

对 v0.2 到 v0.3，v0.2 的最终文本与 v0.3 文本之间，凡是带规范性关键词的改动行 (约 90 行)，我们都读了一遍。这样找到了第 3、第 4 处变更，以及第 5 处。

接着我们搭了几个小 bundle：每个候选变更一个，再加一个只有 `type`、`title` 和 `description` 的对照 bundle。我们用每个版本的官方代码运行它们：随 v0.1 发布的代码、v0.2 参考智能体，以及 v0.3 参考智能体、验证器和扫描器。每个 bundle 都分别声明为较旧的版本、较新的版本和不声明版本。对照 bundle 在 v0.2 和 v0.3 之间没有出现任何差异。其他 bundle 出现了上面描述的差异。

有两项发现不在计数之内。随 v0.1 发布的代码会拒绝任何没有 `timestamp` 的概念，尽管 v0.1 的文本说它是可选的，所以连我们的对照 bundle 在那里也失败了。另外，v0.1 允许生产者添加任何键。如果一个 bundle 用了 `status`、`verified` 或 `stale_after`，却赋予它们自己的含义，v0.2 和 v0.3 的工具就会把它读成另一种意思。这两项我们都没有算进来，因为它们都没有打破 v0.1 文本定下的规则。换一个人来读，这些边界情况可能会分得不一样，所以你的计数可能会差一两处。

仍然属于亲历的，是升级本身。我们手工把自己的一个 bundle 从 v0.2 迁到了 v0.3；其他 bundle 一开始就是 v0.3。v0.3 的日期来自规范仓库公开的提交历史。“frontmatter 只用稳定的键，并固定版本”这条建议，是我们根据这些计数推出来的。

我们还统计过一次，v0.2 到 v0.3 的变更能波及我们多少页面。我们在约 4,200 个页面上统计，看哪些页面用了不带前导 `/` 的路径字段，或者带有 `verified` 事件。约 830 个 (20%) 符合，几乎全都在由我们的可追溯性工具写出的两个 bundle 里。约 500 个 (12%) 除了 `type`、`title`、`description` 和 `tags` 之外，没有用任何规范定义的键。我们的相对路径中，现在没有一个只能从 bundle 根目录解析，所以没有一个停留在 v0.2 的解读方式上。这些数字统计的是变更可能波及的页面，统计是在升级之后做的。当时有多少页面需要修改，我们没有还原；我们查看过的那一次升级提交改了六个文件，其中一个是页面。
