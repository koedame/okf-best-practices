---
type: Pitfall
title: "两次升级里的四处不兼容变更"
description: "从 v0.1 到 v0.3，OKF 规范做了四处不兼容变更，每次升级两处。1.0 之前这是允许的，所以 frontmatter 最好只用一直没变过的键，并固定你所针对的版本。"
tags: [versions, breaking-changes, adoption]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/four-breaking-changes-in-two-upgrades.md
x-okfbp-source-sha256: "0f476f4e85b88b4e626a5ed1cf8312125ddcf5bb9860caeefa0562cc66766d6f"
---

# 两次升级里的四处不兼容变更

OKF 还没到 1.0。从 v0.1 到 v0.3，每次升级都有两处不兼容变更。如果现在采用，就要为下一次不兼容变更做好准备：frontmatter 只用没变过的键，并记下遵循的版本，以及该版本具体是哪一版文本。

## 经过

![OKF 在 1.0 之前的两次升级中做了四处不兼容变更，每次升级两处。](okf-version-timeline.svg)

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

3. **不带前导 `/` 的路径字段，从所在文件的目录开始解析**。像 v0.2 示例那样从 bundle 根目录写起的裸路径，不再能正确解析。对于声明为 0.2 或更早、或者没有声明版本的 bundle，消费者可以退而尝试从 bundle 根目录解析 (OKF v0.3 §6.2)。

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **信任层级只看当前有效的验证**。`verified` 事件的时间不早于 `generated.at` 时才算数 (OKF v0.3 §5.3)。经人工评审后又被编辑的页面，会从 human-reviewed 降级。这一处没有回退办法。

v0.3 还新增了 `superseded_by`、bundle 根目录 index 里的 `title`、`description` 和 `license`，以及 `x-` 扩展键的规则 (OKF v0.3 §13.3)。另外还澄清了若干规则，但没有造成不兼容，包括时间戳格式，以及链接和路径的解析方式 (OKF v0.3 §13.2)。

这些都不违反规则。1.0 之前，次版本可以包含不兼容变更，只要在变更一节里逐条列出 (OKF v0.3 §12)。规范没有说 1.0 什么时候到来，也没有说要满足什么条件。

## 我们的做法

我们有几个 bundle 是按 v0.2 写的，后来迁到了 v0.3。

- **固定版本**。每个 bundle 的根目录 `index.md` 声明 `okf_version: "0.3"`，取值不同时检查工具就失败。提高版本必须是一次有意的变更。
- **frontmatter 只保留三个键**。我们的页面只有 `type`、`title` 和 `description`。四处不兼容变更都没有涉及它们，所以换版本时大多数页面不用改。
- **每次升级都重读 type 词表**。版本提高时，对照新文本评审 type 清单和必填键。
- **记录提交，而不只是版本号**。v0.3 去掉草稿标记的那一天，定义 MUST、SHOULD 等关键词的那句话也从文本里删掉了。规范说，版本发布后，对规范性文本的改动需要发布新版本 (OKF v0.3 §12)。这次编辑算不算数，规范没有解释。记下你读的是哪个提交，以后才能回答这个问题。

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## 代价与影响较小的场景

我们最初决定不采用，原因之一就是这种变动：遵循格式的代价来得比任何可测量的收益都早 (见[采用之前先测量](../adopt/measure-before-you-adopt.md))。每次升级都要评审 type 词表、检查工具，以及所有用到路径字段或验证的页面。

如果页面只用 `type`、`title` 和 `description`，这四处变更本来都碰不到它们。不兼容变更落在 `sources`、路径字段和信任层级上。用到的越多，每次升级的成本越高。

## 证据

证据等级：亲历 (`experienced`)。我们把自己的 bundle 从 v0.2 迁到了 v0.3。四处变更的清单取自规范的变更各节 (OKF v0.3 附录 B.1 和 §13.1)，不是我们自己统计的。v0.3 的日期来自规范仓库公开的提交历史。
