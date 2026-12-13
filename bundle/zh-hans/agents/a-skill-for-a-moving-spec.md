---
type: Practice
title: "规范还在变化时，Agent Skill 要把各版本的文本分开存放"
description: "OKF 在 1.0 之前，次版本之间可能出现不兼容变更，所以智能体可能遇到按不同版本编写的 bundle。Agent Skill 应当把每个版本的规范文本分开存放，并标明各自的版本。在我们的测试中，把两个版本混在一起的 Skill 在 20 道依赖版本的问题中答对 12 道；把版本分开的 Skill 答对全部 20 道。"
tags: [agents, skills, versions]
x-okfbp-nav-title: "规范变化时的 Agent Skill"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/a-skill-for-a-moving-spec.md
x-okfbp-source-sha256: "944be87e6672aa63f3087ef3a2a07479a831d69e94e21d32edf2e21dde2991b2"
---

# 规范还在变化时，Agent Skill 要把各版本的文本分开存放

如果你把给智能体的 OKF 说明打包成 Agent Skill (智能体按需加载的一组说明)，不要把各版本的规则合并成一份文本。每个版本的规范要分开存放，并标明所属的版本。一种做法是每个版本一个文件，再由入口文件判断智能体手上的 bundle 适用哪一个。在我们的测试中，在同一个文件里按版本分成标明版本的小节，效果也一样。

## 版本为什么重要

规范还没有到 1.0。在 1.0 之前，次版本可以包含不兼容变更，但每一处都必须列在变更一节里 (OKF v0.3 §12)。从 v0.1 到 v0.3 共有四处 (参见[两次升级里列出的四处不兼容变更，以及一处未列出的](../versions/four-breaking-changes-in-two-upgrades.md))。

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

## 测量内容

我们给智能体准备了七个小 bundle。每个 bundle 里有一个页面带有 `superseded_by` 路径，智能体要说出它指向哪个文件，或者说明它哪里都不指向。七个 bundle 中有五个特意设计成答案取决于声明的版本。在 v0.3 的 bundle 里，写在 `decisions/0001-a.md` 中的 `decisions/0002-b.md` 从该文件所在的目录解析，找不到任何文件 (OKF v0.3 §6)。在 v0.2 的 bundle 或没有声明版本的 bundle 里，可以改从 bundle 根目录解析，于是能找到 (OKF v0.3 §6.2)。

同样的规则，我们分别装进三种 Skill 交给智能体：

| Skill | 全部问题 | 依赖版本的问题 |
|---|---|---|
| 两个版本的路径规则混成一份列表，不标版本 | 28 道中答对 18 道 | 20 道中答对 12 道 |
| 一个文件，每个版本一个标明版本的小节，没有检测版本的步骤 | 28 道中答对 28 道 | 20 道中答对 20 道 |
| 一个检测版本的入口文件，加上每个版本一个参考文件 | 28 道中答对 28 道 | 20 道中答对 20 道 |

每种 Skill 各运行四次。用混合的 Skill 时，智能体在每次运行中都把那两个 v0.3 路径从 bundle 根目录解析，找到了 v0.3 的读者本不该找到的文件。其中两次运行，它还把一个有效的 v0.3 路径判为损坏。

把版本分开之后，版本错误全部消失了。分成多个文件，并不比在同一个文件里分成标明版本的小节效果更好。我们的各版本文本都很短，所以每个版本的文本很长时，只加载一个文件有没有帮助，这个测试说明不了。

## 代价与不适用的场景

保留每个版本的文本，Skill 会变大。不过入口文件一次只加载一个参考文件，智能体的上下文里同一时间只有一个版本。每出一个新版本，就增加一个规范文件和一份迁移说明，入口文件只需要更新版本列表。

规范到了 1.0 之后，次版本就只包含向后兼容的新增内容 (OKF v0.3 §12)。到那时，我们会把最新的 1.x 文本当作也适用于按更早 1.x 版本编写的 bundle，这些 bundle 用一个参考文件就够了。如果你的智能体接触的所有 bundle 都声明同一个版本，而且全都由你掌控，那么现在一个文件就够了。

## 证据

证据等级：实测 (`measured`)，针对的是标题中的主张：我们把混合的 Skill 与两种把版本分开的做法作了比较，共运行 12 次，每次 7 道题，并按运行前写好的答案打分。测试中 v0.2 的规则文本，是根据 v0.3 规范对变更的说明改写的 (OKF v0.3 §13.1)，并非照抄 v0.2 的原文。上面那种每个版本一个文件、再加一个入口文件的布局，来自对一个已发布 Skill 的阅读；测量表明它有效，也表明在这个规模下，标明版本的小节同样有效。

这种情况在我们这里多久出现一次，我们也统计过。我们维护的 34 个 bundle 都声明 `okf_version: "0.3"`，没有一个声明过别的版本。有一个 bundle 放在单独的仓库里，升级前声明的是 0.2，持续了约 12 天；这段时间里，智能体可能在同一周内遇到两个版本。所以，版本混用的情况确实存在，但在我们的环境里很少见；而且在我们使用规范的这段时间里，规范的版本没有变过。保留旧 bundle 的团队，或者要读取自己不控制的 bundle 的团队，会更常遇到这种情况。
