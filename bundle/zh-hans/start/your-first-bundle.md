---
type: Playbook
title: "我们的扩展前缀用了一天半后改名时已出现在 22 个文件中；第二天采用的另一个前缀，一周后出现在约 2,100 个文件中"
description: 从一个你已经在维护的目录开始。添加带 okf_version 的根 index.md，读完每个页面后再给它写上 type、title 和 description，把每个页面列入某个 index，并从第一天起采用五条规则。我们后来才补上的那条规则是扩展前缀，为此在 22 个文件中改了名；而一个已经用了一周的前缀出现在约 2,100 个文件中。
tags: [getting-started, bundle, index]
x-okfbp-nav-title: "第一个 bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/your-first-bundle.md
x-okfbp-source-sha256: "34431a3e66c049843e0acb4997d2c112ccfe0cf8e620e655fd59a8525ac5f67d"
---

# 我们的扩展前缀用了一天半后改名时已出现在 22 个文件中；第二天采用的另一个前缀，一周后出现在约 2,100 个文件中

把你已经在维护的目录变成 [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)：一个根 `index.md`，每个页面三个 frontmatter 键，每个页面在 index 中占一行。同时采用五条规则。其中大部分我们一开始就用上了；后来才补上的那一条是扩展前缀，为此我们不得不改了一次名。

标题中的主张是实测 (`measured`)：我们从版本控制历史中统计了各个前缀在特定日期出现在多少个文件中。步骤和五条规则属于亲历 (`experienced`)，来自我们把约 360 个页面和约 1,000 张参考卡片迁移到 OKF v0.3 的过程。我们没有记录从零开始做第一个 bundle 花了多少时间，所以本页不给出时长。

![第一个 bundle 是一个带根 index 的目录：每个页面有三个键，在 index 中占一行，由验证器和你自己的检查工具检查。](first-bundle-steps.svg)

## 步骤 1：选一个目录，路径保持不变

一个目录就是一个 bundle。选一个大家已经在用的目录，例如存放操作指南或决策记录的文件夹。不要移动或重命名文件，因为其他页面、脚本和链接都指向这些路径。只添加 frontmatter 和 index 行，文件布局保持不动。见[一次迁移一个目录](../adopt/migrate-one-directory-at-a-time.md)和[保持路径稳定](../adopt/keep-paths-stable.md)。

如果你的项目是新的，没有可以迁移的目录，这一步就不适用。其余步骤仍然适用，但从零写起的 bundle 很快就会堆满页面，而这时还没有任何检查能覆盖它们。见[从零开始的 bundle 先标为草稿，等代码和测试到位后再打开所有检查](starting-from-nothing.md)。

还没转换的页面可以留在原处。没有 `type` 的 `.md` 文件不是概念，消费者会跳过它 (OKF v0.3 §3.2)。见[混合 bundle 也符合规范](../adopt/mixed-bundles-are-valid.md)。

## 步骤 2：写根 index

bundle 根目录的 `index.md` 是唯一带 frontmatter 的 index。其中的键都是可选的，但规范规定生产者应当声明 `okf_version` (OKF v0.3 §8.1)。版本号要加引号，这样 YAML 才会把它读成字符串 (OKF v0.3 §4)。

```markdown
---
okf_version: "0.3"
title: Acme support handbook
description: How the Acme support team onboards staff, handles tickets and uses the billing API.
license: CC-BY-4.0
---

# Acme support handbook

## Onboarding

* [First week for new support staff](onboarding/first-week.md) - The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.

## Reference

* [Billing API](reference/billing-api.md) - Endpoints, rate limits and error codes support staff use to look up a customer's invoices.
```

根 index 的 `description` 用来挑选 bundle："An agent that has access to many bundles can read this sentence to select a bundle." (OKF v0.3 §8.1)，即能访问许多 bundle 的智能体，可以读这句话来选择 bundle。

## 步骤 3：读完每个页面后，为它添加三个键

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
---
```

每个 `description` 都要读完页面再写，不要根据文件名来写。没读页面就写的描述，会误导所有读 index 的人。见[读完再写描述](../frontmatter/write-descriptions-by-reading.md)。如果页面已经有供某个工具读取的 frontmatter，就把这三个键加在最前面，原有的键保持不动。见[往已有的键里加键](../frontmatter/add-keys-without-breaking-existing-ones.md)。

## 步骤 4：给每个页面写一行 index

每个条目的格式是 `* [Title](url) - description`，并且应当带上该概念的 `description` (OKF v0.3 §8)。下层的 `index.md` 没有 frontmatter (OKF v0.3 §8)。页面多的一组，就单独拆出一个下层 index，不要让根 index 无限变长。见 [index 会增长](../index-and-log/indexes-grow.md)。

## 步骤 5：开始写更新日志

`log.md` 用日期作标题，最新的在前，没有 frontmatter (OKF v0.3 §9)。改变 bundle 结构时，在同一次变更里写一行更新日志。见[在同一次变更中写更新日志](../index-and-log/write-the-log-in-the-same-change.md)。

```markdown
## YYYY-MM-DD

- **Update** Converted the onboarding pages to OKF concepts.
```

规范把这一步定为可选，我们自己也只在很小的范围里用。放设计页面的那个 bundle 有更新日志；各个项目单独维护的约 20 个 bundle 则从来没写过，它们的结构变更只记在提交信息里，我们也没有找到因此出过问题的记录。如果 bundle 的每个读者也都会读它的版本控制历史，你可以跳过这一步，以后再加更新日志。

## 步骤 6：检查

先运行规范仓库中发布的验证器，再运行检查你自己规则的检查工具。验证器只确认符合性，不知道你定了哪些规则。见[通过官方验证器只是起点](../checks/the-official-validator-is-a-floor.md)。

## 从第一天起采用的五条规则

1. **要求写 `type`、`title` 和 `description`**。规范只要求 `type` (OKF v0.3 §4.1)。缺了另外两个，index 就没有内容可展示。见[要求三个键](../frontmatter/require-three-keys.md)。
2. **用一张小表固定 type 的取值**。type 没有集中登记 (OKF v0.3 §4.1)，所以要由你来定。修改这张表和修改检查工具要放在同一次变更里。从模板复制的页面可能还留着模板的 type，这一点也要检查。见[固定 type 词表](../frontmatter/fix-the-type-vocabulary.md)和[遗留的模板 type](../frontmatter/template-type-left-behind.md)。
3. **每个概念都要能从某个 index 到达，检查工具会打印出缺少的那一行**。见[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)。
4. **现在就定好扩展前缀**。规范要求使用 `x-<producer>-<name>` (OKF v0.3 §4.1)。我们在第一次使用前缀约一天半后改了名，这次改名涉及 22 个文件：那个 bundle 里的 17 个页面和它的更新日志、别处的两份决策记录，以及检查工具和它的测试。第二天我们采用了一个可追溯性工具的前缀，之后从未改名；它在第一天出现在 32 个文件中，一周后约有 2,100 个。见[尽早选定前缀](../extensions/choose-your-prefix-early.md)。
5. **用检查来强制执行规则，不只靠书面规定**。在测试中运行检查，变更合并前也运行。只有书面规定的话，会漏掉在做别的事时顺手做出的修改。见[用检查工具约束格式，不只靠书面规则](../checks/enforce-with-checks-not-prose.md)。

我们是在迁移已有页面时采用这些规则的。有一个项目 bundle 开始时既没有代码也没有测试，做法就不同：它一开始处于放宽检查的模式，约 22 小时后，等代码和测试结果关联好、检查也不再报告警告，才打开了所有规则。新 bundle 刚开始时，有些规则几乎没有东西可查；见[从零开始的 bundle 先标为草稿，等代码和测试到位后再打开所有检查](starting-from-nothing.md)。

检查工具的规则文件可以简单到这种程度：

```yaml
# okf-rules.yaml, read by your own checker
required_keys: [type, title, description]
types: [Overview, Playbook, Reference, Policy, Decision]
extension_prefix: x-acme-
```

有用的失败信息，应当准确告诉写作者要添加哪一行：

```text
onboarding/escalation.md: not reachable from any index
  add this line to onboarding/index.md:
  * [Escalating a ticket](escalation.md) - When and how support staff hand a ticket to the on-call engineer.
```

## 代价与到此为止的场景

每多一个页面，index 就多一行，检查工具也是要你维护的代码。如果你的目录只有十来个页面，而且用搜索就能找到，请先读[何时不该使用 OKF](when-not-to-use-okf.md)，再决定是否继续。

## 证据

证据等级：实测 (`measured`)，针对的是标题中的主张。我们在仓库的版本控制历史中，统计了每个前缀在首次使用时，以及之后第 1、2、7、14 和 21 天，出现在多少个文件中。我们自己的前缀在第一天出现在 20 个文件中。改名发生在首次使用约 34 小时后，改动了 22 个文件里的约 35 行：该 bundle 里的 17 个页面、它的更新日志、提到它的两份决策记录，以及两个代码文件。可追溯性工具的前缀在第一天出现在 32 个文件中，一天后约 290 个，一周后约 2,100 个，三周后约 3,300 个。增长的大部分来自该工具在许多 bundle 中生成或收录的文档，而不是某一个手写的 bundle 在变大。那个前缀我们没有改名，所以一周后再改名的代价只是文件数，并不是测得的工作量。

以下部分我们也测量过：我们按步骤 2 和步骤 3 搭出示例 bundle (一个根 index、两个页面、一份更新日志)，然后运行官方验证器和随规范发布的概念列举脚本。验证器报告 0 个错误、0 个警告，脚本列出了两个页面及其类型。这说明示例符合规范，但不能说明这五条规则就是对的。

没有计数、仍属亲历的部分：一开始就该采用的是这五条规则。规则 1、3 和 5 是我们决定采用 OKF 时就定下的，在整个迁移过程中一直遵守。index 检查之所以打印要添加的那一行，是因为编写页面的智能体漏写了 index 条目，还写错了路径。我们没有测量过做第一个 bundle 需要多长时间。

后来我们统计了为各个项目单独维护的约 20 个 bundle。本页有两部分并不是对所有 bundle 都成立。步骤 1 假定有一个目录可以迁移；其中三个项目是新的，没有这样的目录，它们的 bundle 是从零写起的。步骤 5 则是所有 bundle 都跳过了：它们都没有 `log.md`。上面的步骤仍是我们在主 bundle 里遵循的做法。
