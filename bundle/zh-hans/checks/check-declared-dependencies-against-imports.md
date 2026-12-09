---
type: Practice
title: "把设计里的依赖方向与代码里的 import 相对照，并说明哪些语言没有读"
description: "智能体会照抄文件里已有的 import，所以一条违反既定方向的 import 就会扩散。把设计声明的依赖与代码实际的 import 相比较，例外必须写明理由，并报告检查读不了的语言和情形。"
tags: [checks, dependencies, imports, architecture]
x-okfbp-nav-title: "声明的依赖与 import 对照"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/check-declared-dependencies-against-imports.md
x-okfbp-source-sha256: "099c6fba4a24331a4486b1789b5647d38966be26b7cb4202599344c1f00bae89"
---

# 把设计里的依赖方向与代码里的 import 相对照，并说明哪些语言没有读

设计规定了哪个组件可以依赖哪个，代码用一行 import 就能违背它。把两者对照，例外必须带着理由才接受，并报告对照没能读到的部分。

## 经过

智能体写新的 import 时，会照抄所在文件或相邻文件里已有的。一条 import 的方向错了，后面的就跟着错。等到有人发现，设计里的方向已经成了一幅代码并不遵守的图。

页面之间的链接解决不了这个问题。链接只说明一个页面提到了另一个页面 (见[链接不是依赖](../links/links-are-not-dependencies.md))。依赖方向需要单独声明，还需要一项读代码的检查。

## 我们的做法

bundle 要采用这项检查，就在检查工具的配置里加一个 `dependencies` 部分。设计页面中的组件声明自己依赖什么。检查工具读取每个组件代码里的 import，并把它们映射到组件上。

```text
for each import in the code of component A that resolves to component B:
    if B is not among A's declared dependencies:
        error  undeclared-dependency  A -> B
```

没有对应的声明依赖的 import 是错误。检查工具在写文件时、lint 运行时，以及变更进入主分支前的关口都会运行。

**例外必须有理由。** 要有意违反方向，就加一条同时写明两端的条目，并说明原因。

```yaml
dependencies:
  allow:
    - { from: component-a, to: component-e, why: "The migration step needs a check that lives in e" }
```

没有 `why` 的条目本身就是错误。这条理由是写给下一个想知道“为什么这个方向被破坏了”的人读的。

**说明哪些没有读。** 检查工具读取 Python、JavaScript 和 TypeScript、Rust、Go、Java 和 Kotlin 的 import，其他语言不读。对这些语言，检查工具以提示性发现的形式，打印它没读的文件数。这样，“通过”的意思就是“读得了的文件都一致”，报告不会把它说成更多。

它也看不到：

- 运行时才拼出来的 import 目标，
- 声明了却没有任何东西 import 的依赖，所以没用到的声明不会报，
- 不经过 import 的组件之间的调用。

## 代价与不适用的场景

- **你得把代码映射到组件**，并让声明的依赖保持最新。没有这份映射，检查什么也读不到。见[没有检查对象的规则报告零错误，这不等于通过](zero-subjects-is-not-a-pass.md)。
- **缺一种语言就是一个缺口。** 代码所用的语言检查工具读不了，这项检查就什么也保护不了。
- **要主动选用。** 没有加这一部分的 bundle 不会被检查，这是有意的。见[新规则只用于新页面，不追溯已有页面](dont-apply-new-rules-retroactively.md)。

## 证据

证据等级：推论 (`reasoned`)。这项检查记录在案的例外只有一条，在我们可追溯性工具自己的 bundle 里，是与检查在同一次变更中加上的。另有两个 bundle 用一个空的这一部分打开了检查。在工具自己的 bundle 里，检查没有报出任何发现。我们没有确认它是否抓到过后来由人修正的违规，也没有统计过违规数。我们不能说它能防止返工。

另见[用检查工具约束格式，不靠书面规则](enforce-with-checks-not-prose.md)。
