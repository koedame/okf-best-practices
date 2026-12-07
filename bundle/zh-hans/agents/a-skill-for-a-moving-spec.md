---
type: Practice
title: "规范还在变化时，Agent Skill 要把各版本的文本分开存放"
description: "OKF 在 1.0 之前，次版本之间可能出现不兼容变更，所以智能体可能遇到按不同版本编写的 bundle。Agent Skill 应当把每个版本的规范文本放在各自的参考文件里，入口文件里只放版本检测、迁移步骤和写入者的禁止事项。"
tags: [agents, skills, versions]
x-okfbp-nav-title: "规范变化时的 Agent Skill"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/a-skill-for-a-moving-spec.md
x-okfbp-source-sha256: "2e8df557b3310843b62c925a8fa08f920bbf425111a448d40f384b4021d5885c"
---

# 规范还在变化时，Agent Skill 要把各版本的文本分开存放

如果你把给智能体的 OKF 说明打包成 Agent Skill (智能体按需加载的一组说明)，不要把各版本的规则合并成一份文本。每个版本的规范各放一个文件，由入口文件判断智能体手上的 bundle 适用哪一个。

## 版本为什么重要

规范还没有到 1.0。在 1.0 之前，次版本可以包含不兼容变更，但每一处都必须列在变更一节里 (OKF v0.3 §12)。从 v0.1 到 v0.3 共有四处 (参见[两次升级里的四处不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md))。

bundle 可以在根目录的 `index.md` 里用 `okf_version` 声明自己的版本 (OKF v0.3 §8.1, §12)；遇到版本未知的 bundle，消费者应当尽力读取，而不是拒绝 (OKF v0.3 §12)。所以智能体可能在同一周里先后遇到 v0.2 和 v0.3 的 bundle。同一个路径字段，在两个版本里含义不同：在 v0.3 中，不带前导 `/` 的路径从文件自己所在的目录解析 (OKF v0.3 §13.1)。智能体如果把两个版本的规则混在一起，就会读错其中一个。

## 我们分析了什么

我们分析过一个已发布的 OKF Agent Skill。它的入口文件约 35 KB，包含 v0.1、v0.2 和 v0.3 的规范文本、一份转换指南，以及检查 bundle 的 shell 脚本。其中有两个做法值得借鉴：

1. **每个版本的规范文本各放在一个参考文件里**，与说明分开。
2. **写入者的禁止事项单独列成一份编号清单**，与操作流程分开：不要编造数据，不要伪造人工确认，不要删除不认识的键。

第二点和我们自己的可追溯性工具原本就遵循的规则一致。我们没有采用这个 Skill，因为它能做的事，我们自己的检查工具和工具链都已经做了。

## 目录布局

```text
okf-skill/
  SKILL.md                    entry file: when to use, version detection,
                              migration steps, prohibitions
  references/
    spec-v0.1.md
    spec-v0.2.md
    spec-v0.3.md
    migrate-v0.1-to-v0.2.md
    migrate-v0.2-to-v0.3.md
  checks/
    check-bundle.sh
```

入口文件的示意：

```markdown
## Which version

1. Read `okf_version` from the bundle-root `index.md`.
2. Load only `references/spec-v<version>.md`. Do not apply rules from other versions.
3. If `okf_version` is missing, treat the bundle as possibly older: a bare path
   that does not resolve from the file's directory may be tried from the bundle root.

## Upgrading a bundle

Follow `references/migrate-<from>-to-<to>.md`, then run the checker.

## Never

1. Write a fact the sources do not support.
2. Record a `human:` actor for a review that did not happen.
3. Remove or rewrite a key you do not recognize.
```

第 3 步的回退规则出自规范本身：如果 bundle 声明的是 0.2 或更早的版本，或者根本没有声明版本，那么路径字段值不带前导 `/` 又解析不到时，可以改从 bundle 根目录解析 (OKF v0.3 §6.2)。禁止事项同样来自规范：修改现有文件的生产者必须保留不认识的键 (OKF v0.3 §4.1)；由人撰写或验证的内容，使用 `human:` 方案 (OKF v0.3 §7)。

## 代价与不适用的场景

保留每个版本的文本，Skill 会变大。不过入口文件一次只加载一个参考文件，智能体的上下文里同一时间只有一个版本。每出一个新版本，就增加一个规范文件和一份迁移说明，入口文件只需要更新版本列表。

规范到了 1.0 之后，次版本就只包含向后兼容的新增内容 (OKF v0.3 §12)。到那时，我们会把最新的 1.x 文本当作也适用于按更早 1.x 版本编写的 bundle，这些 bundle 用一个参考文件就够了。如果你的智能体接触的所有 bundle 都声明同一个版本，而且全都由你掌控，那么现在一个文件就够了。

## 证据

证据等级：推论 (`reasoned`)。依据是对一个已发布 Skill 的阅读，以及规范的版本策略。我们没有构建过这个 Skill，也没有测量使用它的智能体是否会少犯版本错误。

不过，这个 Skill 针对的情况在我们这里多久出现一次，我们确实统计过。我们维护的 34 个 bundle 都声明 `okf_version: "0.3"`，没有一个声明过别的版本。有一个 bundle 放在单独的仓库里，升级前声明的是 0.2，持续了约 12 天；这段时间里，智能体可能在同一周内遇到两个版本。所以，版本混用的情况确实存在，但在我们的环境里很少见；而且在我们使用规范的这段时间里，规范的版本没有变过。保留旧 bundle 的团队，或者要读取自己不控制的 bundle 的团队，会更常遇到这种情况。
