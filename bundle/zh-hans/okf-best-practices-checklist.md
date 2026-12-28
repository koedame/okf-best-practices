---
type: Overview
title: "OKF 最佳实践清单：来自一个团队实测的 16 条实践"
description: 一份包含 16 条 OKF 最佳实践的清单，从采用 Open Knowledge Format 到让 bundle 保持准确，每条都附有我们测得的数字和对应页面的链接。
tags: [checklist, best-practices, overview]
x-okfbp-nav-title: "OKF 最佳实践清单"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /okf-best-practices-checklist.md
x-okfbp-source-sha256: "433c2535744fe7803f93e3bed53b6d0506eb92d4c31f59aab61c226672809dcc"
---

# OKF 最佳实践清单：来自一个团队实测的 16 条实践

这是本指南的精简版：16 条 OKF 最佳实践，每条一行，附上背后的数字，以及讲述完整经过的页面链接。在采用 [Open Knowledge Format (OKF)](https://github.com/open-knowledge-format/open-knowledge-format) 之前从头读一遍，或者把它当作现有 bundle 的检查清单。

具有规范性的是 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)，它把大部分约定留给你决定。下面是 Koedame 开发者社区在规范留出选择余地的地方所做的选择。下面每一条都是 `measured`，意思是我们运行过并做了计数。我们的数字来自一个团队的文档和在虚构 bundle 上做的测试，你的结果可能不同。各等级的说明见 [每个实践都标有四个证据等级之一，任何页面都不把等级标得比实际更高](meta/evidence-levels.md)。

## 采用之前

1. **先明确对 OKF 的期望，再去测量。** 我们测试了两个期望，即更好地发现过时内容和让智能体回答得更好，结果都没有收益。五天后我们仍然采用了它，为的是统一的形态和可读的 index。参见 [先明确对 OKF 的期望，再去测量](adopt/measure-before-you-adopt.md)。
2. **从变化发生的地方开始。** 为正在变化的代码写详细文档，其余部分做粗粒度覆盖。12 个用现成材料填起来的小型 bundle，代码一直在变，详细文档却 1 份也没有增加。参见 [在已有代码库中，先给正在变化的代码写文档，其余只做粗粒度覆盖](adopt/start-where-change-happens.md)。
3. **按目录逐个迁移。** 让人读每个页面并写出它的描述。用脚本一次处理约 1,000 份文档，留下了约 640 条模板化描述和约 840 个损坏的链接。参见 [按目录逐个迁移；做不到时，检查脚本生成的内容](adopt/migrate-one-directory-at-a-time.md)。
4. **保留文件名和位置。** 概念的 ID 就是它的路径，其他文件已经按路径指向你的页面。添加 frontmatter 和一行 index 条目，而不是移动文件。参见 [迁移时保留文件名和位置](adopt/keep-paths-stable.md)。

## 编写 bundle

5. **不只要求 type，还要求 title 和 description。** 把本指南的文件改用编号命名后，LLM 读者靠 index 找对页面的次数，有标题时是 100 次中 95 次，没有标题时是 6 次。参见 [要求 title 和 description](frontmatter/require-three-keys.md)。
6. **读完页面再写描述。** 我们逐页写了约 360 条描述。如果取每页的第一句话，182 条决策记录中会有 179 条用状态行来描述。参见 [读完页面再写描述](frontmatter/write-descriptions-by-reading.md)。
7. **用一张小表固定 type 的取值。** 看不到其他页面类型的 LLM 撰写者，在没有表时有 35% 的类型选在表外，有表时一个也没有。参见 [用一张小表固定 type 的取值](frontmatter/fix-the-type-vocabulary.md)。
8. **检查每个概念能否从 index 到达。** 让检查打印出应当添加的那一行，以及要添加到哪个 index 文件。参见 [检查每个概念能否从 index 到达，并打印缺失的那一行](index-and-log/every-concept-reachable-from-an-index.md)。
9. **链接用于阅读，依赖另行声明。** 当每个链接都算作过时依赖时，链接带来的警告约为基线的 14 倍。参见 [链接不是依赖](links/links-are-not-dependencies.md)。
10. **每个关系只写一次。** 一个 LLM 智能体逐次做了 20 处链接修改。两个页面都写的链接有 10 次过时，反向由工具计算的链接是 0 次。参见 [链接只朝一个方向写](links/write-links-in-one-direction.md)。
11. **工具数据放在 `x-<producer>-` 键里，并先选好前缀。** 工具的值放在规范后来版本定义的普通键下，验证器 4 次中 4 次发出警告，放在 `x-` 键下则 4 次中 0 次。启用两天后重命名前缀，改动了 17 个页面。参见 [把工具数据放在扩展键里](extensions/keep-tool-data-in-extension-keys.md) 和 [重命名扩展前缀](extensions/choose-your-prefix-early.md)。

## 保持准确

12. **用检查来执行规则，而不是靠文字。** 一个 LLM 智能体在 20 次代码修改中有 18 次遵守了五条书面的文档规则，前面加上检查工具后是 20 次中 20 次。这个差距太小，无法下结论，所以我们的建议依据的是实际事故。参见 [用检查执行，而不是靠文字](checks/enforce-with-checks-not-prose.md)。
13. **把官方验证器当作底线，并让检查工具在出错时判为不通过。** 官方验证器判定我们的 14 个 bundle 全部符合规范，还指出了 11 处真实的链接错误。真正耗费时间的问题来自它不覆盖的规则。无法运行的检查工具不得报告通过。参见 [通过官方验证器只是起点](checks/the-official-validator-is-a-floor.md) 和 [检查工具无法运行时，结果不能是“通过”](checks/checkers-must-fail-closed.md)。
14. **冻结已有的违规，只让新增的违规失败。** 对任何违规都停下的检查，让智能体把没读过的文件标记为已确认。只发警告的检查，让未关联的测试文件在 12 天里从 0 个增加到约 170 个。参见 [把已有的违规冻结，只让新增的违规失败](checks/freeze-existing-violations-block-new-ones.md)。
15. **很少正确的警告不要用来阻断。** 抽样的 40 条过时警告中，只有 4 条指向确实变得错误或不完整的页面。我们把它们改为每周一次的评判。参见 [十次只对一次的过时警告不该阻断](staleness/low-precision-means-no-blocking.md)。
16. **只有当人检查过该文档时，才记录人工评审。** 只被告知评审者已批准时，一个 LLM 智能体把 150 份文档中的 150 份标成了 human-reviewed。加上一条两句话的规则后，它标了 150 份中的 20 份。参见 [人工确认意味着什么](people/what-human-confirmation-means.md)。

## 测量没有显示出来的东西

并非每个期望都成立。把文档整理成 OKF 形态，并没有提高智能体在 24 个事实问题上的回答准确率，而且 OKF 要为每个页面在 index 里花一行。为了一致的形态和可读的 index 而采用它。参见 [把文档整理成 OKF 形态，没有提高智能体回答的准确率](agents/structure-did-not-raise-accuracy.md) 和 [什么时候不该用 OKF](start/when-not-to-use-okf.md)。

## 接下来读什么

- [从这里开始](start/index.md)：OKF 是什么、一个团队为此付出了什么，以及怎样建立第一个 bundle。
- [在智能体中使用本指南](meta/use-with-agents.md)：添加只读的 MCP 服务器或 Skill，让你的智能体可以搜索这些页面。
