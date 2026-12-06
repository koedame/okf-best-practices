---
type: Pitfall
title: "大多数 OKF 工具落后于当前规范版本"
description: "v0.3 去掉草稿标记大约十天后，我们调研了约 40 个 OKF 工具，大多数验证器、服务器和库仍然针对 v0.2。把工具用到你的 bundle 上之前，先查清它读写的是哪个版本。"
tags: [versions, tools, ecosystem]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/tools-lag-the-spec.md
x-okfbp-source-sha256: "0912404a1833c66d9e392d2fc3460a04456d99fc0cb7c83cf8216e34a7fd3049"
---

# 大多数 OKF 工具落后于当前规范版本

声称支持 OKF 的工具，支持的可能是旧版本。v0.3 发布后不久，我们找到的工具大多仍是为 v0.2 写的。把工具用到你的 bundle 上之前，先弄清它针对哪个版本。

## 经过

2026 年 11 月，v0.3 去掉草稿标记大约十天后，我们调研了约 40 个 OKF 工具，并按角色分组：验证器、生成器和转换器、查看器、向智能体提供 bundle 的服务器，以及库。

- 声称支持 v0.3 的只有少数几个：规范仓库自带的 Agent Skill，以及一个编译器。
- 大多数验证器、服务器和库仍然针对 v0.2。
- 至少有一个工具仍在生成的 bundle 里写入 `okf_version: "0.2"`。
- 一份第三方维护的 OKF 工具清单说没有官方的 Agent Skill，而规范仓库里其实有两个。这类清单同样会落后。

这不是哪个项目的过失。规范在 1.0 之前变了两次，每次都有不兼容变更 (见[两次升级里的四处不兼容变更](four-breaking-changes-in-two-upgrades.md))，而各个工具按自己的节奏跟进。

## 为什么版本很重要

为 v0.2 写的工具可能误读 v0.3 的 bundle，却不报任何错误：

- **路径字段**。v0.3 中，不带前导 `/` 的路径从所在文件的目录开始解析 (OKF v0.3 §13.1)。v0.2 的工具可能从 bundle 根目录解析，于是把链接报告为损坏，或者指向错误的页面。
- **信任层级**。v0.3 中，只有时间不早于 `generated.at` 的验证才算数 (OKF v0.3 §5.3)。页面被重写之后，v0.2 的工具可能仍把它显示为 human-reviewed。
- **新增的键**。`superseded_by` 以及 bundle 根目录里的 `title`、`description` 和 `license` 是 v0.3 新增的 (OKF v0.3 §13.3)。消费者不得拒绝未知的键 (OKF v0.3 §4.1)，但旧工具不会对它们做任何处理。

## 使用工具之前要检查什么

1. **声称的版本**。看 README、更新日志和测试夹具。把工具最近一次发布的日期，与你所用规范版本的日期做比较。
2. **写出什么**。如果工具会生成或重写文件，看它输出哪个 `okf_version`，以及是否保留它不认识的键。修改现有文件的生产者必须保留未知的键 (OKF v0.3 §4.1)。
3. **遇到不兼容变更时的表现**。准备一个小 bundle，里面放一个不带前导 `/` 的路径字段，以及一个 `verified` 时间早于 `generated.at` 的页面，用工具跑一遍，看它报告什么。我们自己没有做过这样的夹具；这一步是从 v0.3 的这两处不兼容变更推出来的。
4. **能碰到什么**。读一下它运行需要的条件：网络访问、写入权限、依赖。
5. **清单上的说法**。到工具自己的仓库去核实。

```text
tool:            <name>
claims version:  0.2          (README; last release before v0.3)
writes:          okf_version "0.2"; drops unknown keys: not checked
relative paths:  not checked
decision:        not now; recheck when it claims 0.3
```

## 我们的做法

我们只采用了一个工具：规范仓库里的验证器。运行之前，我们读完了它的全部源代码。它只依赖一个 YAML 解析器，只读取文件，既不访问网络，也不写磁盘。我们把它当作起点，和自己的检查工具一起用 (见[通过官方验证器只是起点](../checks/the-official-validator-is-a-floor.md))。

其他工具暂时都没有采用，搜索类和服务器类工具尤其如此，等需要时再检查它们对 v0.3 的支持。

## 代价与影响较小的场景

每个工具都要花时间做这些检查，我们也可能错过了本来能用的工具。如果你的 bundle 只用 `type`、`title` 和 `description`，没有路径字段，也没有验证，v0.2 的工具也许能正确读取。要在自己的 bundle 上测试，不要想当然。

## 证据

证据等级：亲历 (`experienced`)。v0.3 去掉草稿标记大约十天后，我们一次性调研了约 40 个工具：读了它们的文档，对采用的那一个读了全部源代码。工具变化很快，任何一个工具现在的情况都可能已经不同。
