---
type: Pitfall
title: 重命名扩展前缀，要改遍所有页面和工具
description: 我们把第一个扩展键以仓库命名，两天后又改成以组织命名，结果改动了 17 个页面、检查工具和它的测试。x-<producer>-<name> 中的 producer 名称，应当在第一个页面带上它之前一次定好。
tags: [extensions, frontmatter, naming]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/choose-your-prefix-early.md
x-okfbp-source-sha256: "b02080ce52ac5347bd9597785afde5903dba1846b82d21f0be44695d31286a7a"
---

# 重命名扩展前缀，要改遍所有页面和工具

扩展键的前缀，会出现在每个带这个键的页面里，也写在每个读取它的工具里。`x-<producer>-<name>` 中的 producer 部分，要在第一个页面用上之前就定好，并且用生产这个 bundle 的主体来命名，而不是用 bundle 碰巧所在的仓库来命名。

## 经过

我们给一个小型设计记录 bundle 的页面加了一个哈希键。每个页面记录它所描述的配置文件的哈希，这样检查工具就能发现文件变了而页面没跟着变。这个键以 bundle 所在的仓库命名，大致是 `x-notes-sha256`。

两天后，我们定下了页面在 `generated.by` 里使用的执行者名称：一个以组织命名的 `team:` 执行者 ([OKF v0.3 §7](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。这下键的前缀和执行者名称对不上了，一个指向“仓库”，一个指向“组织”。于是我们重命名了这个键，让两者指向同一个生产者。

这次重命名改动了：

- bundle 中的 17 个页面 (只改键名，哈希值不变)；
- 读写这个键的检查工具；
- 检查工具的测试；
- 两份按名称提到这个键的决策记录。

所有改动放在一次提交里，顺利合入。代价这么小，只是因为发现得早。

## 我们的做法

现在我们先定好 producer 名称，凡是 bundle 里注明由谁制作的地方，都用同一个名称。

```yaml
---
type: Design Record
title: Backup schedule
description: Which jobs back up which volumes, and how often.
generated:
  by: team:acme
x-acme-sha256: 3f1c9a0e5b7d2c48
---
```

我们遵循的规则：

- **producer 部分指明谁在生产这个 bundle**。可以是组织、团队，或者名称稳定的工具。不能是仓库、文件夹，也不能是可能改名或合并的项目代号。
- **一个生产者只用一个 producer 名称**。`team:` 执行者写的是 `acme`，键就写 `x-acme-…`。读者由此能看出，键和执行者出自同一处。
- **在第一个页面带上这个键之前就定下来**。重命名的代价，是每个带这个键的页面各改一次，再加上每个提到它的工具和测试。我们这次是 17 个页面；如果一个 1,000 页的 bundle 每页都带这个键，就是 1,000 处修改。

规范只是推荐这种形式：“生产者应当把自己的键命名为 `x-<producer>-<name>`”，并承诺未来的版本“不会定义以 `x-` 开头的键”(OKF v0.3 §4.1)。什么算 producer，由你自己决定。

## 代价与不必在意的场景

定一个名称，只需要商量一次。我们当初跳过的问题是“谁是生产者？”，而这个问题一开始并没有明显的答案：bundle 放在一个仓库里，由人和智能体编写，由检查工具读取。最后发现，真正要紧的名称，就是我们已经在用来署名的那个。

如果你的键只出现在少数几个页面上，而且只有一个脚本读取，以后重命名不过是一次简单的查找替换。不要为了争论前缀而拖住第一个 bundle，拖到能回答“外人会说这是谁做的？”就够了。

重命名还有一种更隐蔽的代价，我们没有遇到过：不受你控制、已经在读取旧键的工具。消费者不得拒绝未知的键 (OKF v0.3 §4.1、§11)，所以别人副本里的旧键会被忽略，而不会报错。对用新名称读取的人来说，旧键里的数据就丢了。

## 证据

证据等级：亲历 (`experienced`)。我们只遇到过一次，规模很小。重命名那次提交里的页面和文件数是统计过的。更大的 bundle 我们没有测量过；“每页改一次”的代价是算出来的，不是观察到的。

后来我们又遇到一个相关的问题：同一个哈希键和另一个工具的指纹，最终做的是同一件事；参见[一套指纹机制，而不是两套](../staleness/one-fingerprint-mechanism.md)。至于为什么 `team:` 执行者永远不算人工评审，参见 [`team:` 不是人](../trust/team-is-not-human.md)。
