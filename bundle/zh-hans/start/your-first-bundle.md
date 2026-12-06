---
type: Playbook
title: 第一个 bundle 是一个目录、一个根 index，外加从第一天起遵守的五条规则
description: 从一个你已在维护的目录开始。添加带 okf_version 的根 index.md，读完每个页面后为它写上 type、title 和 description，把每个页面列入某个 index，并在第一天就采用五条规则。其中后来才补上的一条，让我们重写了 17 个页面和相关代码。
tags: [getting-started, bundle, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/your-first-bundle.md
x-okfbp-source-sha256: "4ac560c619731453d1b6f51451b6391593231d638be297ac1018fe340b995fa0"
---

# 第一个 bundle 是一个目录、一个根 index，外加从第一天起遵守的五条规则

把一个你已经在维护的目录变成 [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)：一个根 `index.md`，每个页面三个 frontmatter 键，每个页面在 index 中占一行。同时采用五条规则。我们一开始就采用了其中大部分，而后来才补上的那一条，让我们付出了一次重写的代价。

本页的 evidence level 是 `experienced`。这些步骤和规则来自我们把约 360 个页面和约 1,000 张参考卡片迁移到 OKF v0.3 的过程。我们没有为从零开始的第一个 bundle 计过时，所以本页不给出时长。

![第一个 bundle 是一个带根 index 的目录，每个页面三个键、在 index 中一行，由验证器和你自己的检查工具检查。](first-bundle-steps.svg)

## 步骤 1：选一个目录，保持其中的路径不变

一个目录成为一个 bundle。选一个大家已经在用的目录，例如操作指南页面或决策记录的文件夹。不要移动或重命名文件：其他页面、脚本和链接都指向这些路径。只添加 frontmatter 和 index 行，文件布局保持不动。见[一次迁移一个目录](../adopt/migrate-one-directory-at-a-time.md)和[保持路径稳定](../adopt/keep-paths-stable.md)。

尚未转换的页面可以留在原处。没有 `type` 的 `.md` 文件不是概念，消费者会跳过它 (OKF v0.3 §3.2)。见[混合 bundle 是有效的](../adopt/mixed-bundles-are-valid.md)。

## 步骤 2：写根 index

bundle 根目录的 `index.md` 是唯一带 frontmatter 的 index。它的键都是可选的，不过规范说生产者应当声明 `okf_version` (OKF v0.3 §8.1)。给版本号加上引号，让 YAML 把它读成字符串 (OKF v0.3 §4)。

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

根 `description` 用于挑选 bundle："An agent that has access to many bundles can read this sentence to select a bundle." (OKF v0.3 §8.1)，意思是能访问许多 bundle 的智能体，可以读这句话来选择 bundle。

## 步骤 3：读完每个页面后，为它添加三个键

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
---
```

每个 `description` 都要在读完页面之后再写，而不是根据文件名来写。没读过就写的描述，会误导每一个读 index 的人。见[读完再写描述](../frontmatter/write-descriptions-by-reading.md)。如果页面已经有某个工具在读的 frontmatter，就把这三个键加在顶部，原有的键保持不动。见[在已有键之上添加键](../frontmatter/add-keys-without-breaking-existing-ones.md)。

## 步骤 4：让每个页面都有一行 index

每个条目是 `* [Title](url) - description`，并且应当带上该概念的 `description` (OKF v0.3 §8)。较低层的 `index.md` 文件没有 frontmatter (OKF v0.3 §8)。把较大的一组页面拆成它自己的低层 index，不要让根 index 无限增长。见 [index 会增长](../index-and-log/indexes-grow.md)。

## 步骤 5：开始写 log

`log.md` 使用带日期的标题，最新的在前，没有 frontmatter (OKF v0.3 §9)。在改变 bundle 结构的同一次变更里，写下一行。见[在同一次变更中写 log](../index-and-log/write-the-log-in-the-same-change.md)。

```markdown
## YYYY-MM-DD

- **Update** Converted the onboarding pages to OKF concepts.
```

## 步骤 6：检查

运行规范仓库中发布的验证器，然后运行你自己规则的检查。验证器确认符合性，但它不知道你的规则。见[官方验证器是底线](../checks/the-official-validator-is-a-floor.md)。

## 第一天就采用的五条规则

1. **要求有 `type`、`title` 和 `description`。** 规范只要求 `type` (OKF v0.3 §4.1)。没有另外两个，index 就没有可展示的内容。见[要求三个键](../frontmatter/require-three-keys.md)。
2. **把 type 词表固定在一张小表里。** type 没有中央注册 (OKF v0.3 §4.1)，所以由你来决定。修改这张表和检查工具要在同一次变更里完成。从模板复制的页面可能保留模板的 type，所以要检查这一点。见[固定 type 词表](../frontmatter/fix-the-type-vocabulary.md)和[遗留的模板 type](../frontmatter/template-type-left-behind.md)。
3. **每个概念都能从某个 index 到达，并且检查会打印出缺少的那一行。** 见[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)。
4. **现在就选定你的扩展前缀。** 规范要求使用 `x-<producer>-<name>` (OKF v0.3 §4.1)。我们后来给自己的前缀改了名，为此重写了 17 个页面和读取它们的代码。见[尽早选定前缀](../extensions/choose-your-prefix-early.md)。
5. **用检查来强制执行规则，而不是靠一条书面规定。** 在测试中运行它，也在变更合并之前运行它。书面规定不会每次都被读到。见[用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md)。

检查工具的规则文件可以小到这样：

```yaml
# okf-rules.yaml, read by your own checker
required_keys: [type, title, description]
types: [Overview, Playbook, Reference, Policy, Decision]
extension_prefix: x-acme-
```

一次有用的失败，应当告诉写作者该添加的确切那一行：

```text
onboarding/escalation.md: not reachable from any index
  add this line to onboarding/index.md:
  * [Escalating a ticket](escalation.md) - When and how support staff hand a ticket to the on-call engineer.
```

## 代价，以及何时到此为止

每多一个页面，就多一行 index，而检查工具是需要你维护的代码。如果你的目录只有十来个页面，而且搜索已经能找到它们，请先读[何时不该使用 OKF](when-not-to-use-okf.md)，再继续往下走。

## 我们怎么知道

本页的 evidence level 是 `experienced`。规则 1、3 和 5 是我们决定采用 OKF 时的一部分，并贯穿了整个迁移过程。index 检查会打印要添加的那一行，因为编写页面的智能体忘了写 index 条目，还把路径写错了。规则 4 是我们实际付过代价的一条：我们在前缀已经投入使用之后才给它改名，这次改名涉及 17 个页面和读取它们的代码。我们没有测量过第一个 bundle 需要多长时间。
