---
type: Pitfall
title: "两次升级里的四处不兼容变更"
description: "从 v0.1 到 v0.3，OKF 规范做了四处不兼容变更，每次升级两处。在 1.0 之前这是允许的，所以请让 frontmatter 只使用一直保持稳定的键，并固定你所针对的版本。"
tags: [versions, breaking-changes, adoption]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "0f476f4e85b88b4e626a5ed1cf8312125ddcf5bb9860caeefa0562cc66766d6f"
---

# 两次升级里的四处不兼容变更

OKF 还没有到 1.0。它从 v0.1 走到 v0.3，每次升级都破坏了两处。如果你现在采用它，就要为下一次断裂做好计划：让 frontmatter 只使用没有变动的键，并记录你所遵循的版本，以及该版本的哪一版文本。

## 发生了什么

![OKF 在 1.0 之前的两次升级中做了四处不兼容变更，每次升级两处。](okf-version-timeline.svg)

规范自己的变更清单列出了这些不兼容变更。从 v0.1 到 v0.2 (OKF v0.3 附录 B.1)：

1. **`generated.at` 取代了 `timestamp`**。当 `generated` 缺失时，消费者可以回退到旧的 `timestamp`。

   ```yaml
   # v0.1
   timestamp: "<when the content last changed>"
   # v0.2 and later
   generated: { by: writer-agent/1.0, at: "<when the content last changed>" }
   ```

2. **frontmatter 里的 `sources` 取代了正文里的 `# Citations` 列表**。消费者仍然可以解析旧的 `# Citations` 一节。

从 v0.2 到 v0.3 (OKF v0.3 §13.1)：

3. **不带前导 `/` 的路径字段，从包含它的文件所在目录开始解析**。v0.2 的示例那样从 bundle 根目录写起的裸路径，不再能解析。对声明为 0.2 或更早版本、或者没有声明版本的 bundle，消费者可以回退去尝试 bundle 根目录 (OKF v0.3 §6.2)。

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **信任层级只来自当前有效的验证**。只有当 `verified` 事件的时间不早于 `generated.at` 时，它才算数 (OKF v0.3 §5.3)。人工评审之后被编辑过的页面，会从 human-reviewed 降级。没有回退。

v0.3 还新增了 `superseded_by`、bundle 根目录 index 里的 `title`、`description` 和 `license`，以及关于 `x-` 扩展键的规则 (OKF v0.3 §13.3)。它还澄清了若干规则而没有破坏它们，包括时间戳格式，以及链接和路径如何解析 (OKF v0.3 §13.2)。

这些都没有违反规则。在 1.0 之前，次版本可以包含不兼容变更，只要变更一节把每一处都列出来 (OKF v0.3 §12)。规范没有说明 1.0 何时到来，也没有说明它需要满足什么条件。

## 我们做了什么

我们的一些 bundle 是按 v0.2 写的，我们把它们迁到了 v0.3。

- **我们固定了版本**。每个 bundle 的根目录 `index.md` 声明 `okf_version: "0.3"`，如果取值不同，我们的检查工具就会失败。提高它必须是一次有意的变更。
- **我们让 frontmatter 只保留三个键**。我们的页面带有 `type`、`title` 和 `description`。四处不兼容变更都没有触及它们，所以版本变化时大多数页面不需要任何修改。
- **每次升级我们都重读 type 词表**。版本升高时，我们对照新的文本，评审我们的类型清单和必填键。
- **我们记录提交，而不只是版本号**。在 v0.3 去掉草稿标记的那一天，定义 MUST、SHOULD 等关键词的那句话，也从文本里被删除了。规范说，一个版本发布之后，对其规范性文本的改动需要一个新版本 (OKF v0.3 §12)。这次编辑算不算数，没有得到解释。把你读过的那个提交记下来，之后这个问题就能得到回答。

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## 代价，以及何时影响较小

这种变动是我们最初决定不采用的原因之一：遵循这个格式的代价先于任何可测量的收益到来 (参见[采用之前先测量](../adopt/measure-before-you-adopt.md))。每次升级都需要评审你的 type 词表、你的检查工具，以及任何使用路径字段或验证的页面。

如果你的页面只使用 `type`、`title` 和 `description`，这四处变更本来都不会触及它们。断裂落在 `sources`、路径字段和信任层级上。你用得越多，每次升级的成本就越高。

## 我们怎么知道

这是 `experienced`。我们把自己的 bundle 从 v0.2 迁到了 v0.3。四处变更的清单取自规范的变更各节 (OKF v0.3 附录 B.1 和 §13.1)，而不是我们自己的统计。v0.3 的日期来自规范仓库的公开提交历史。
