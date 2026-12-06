---
type: Pitfall
title: superseded_by 要写成相对于页面的路径，而不是相对于仓库的路径
description: 我们把 superseded_by 写成了从仓库根目录算起的路径，而 OKF 工具从页面所在的目录解析它，结果找不到后继页面。应写成相对于页面的路径，或以斜杠开头、从 bundle 根目录算起的路径。
tags: [links, lifecycle, paths]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/superseded-by-needs-bundle-paths.md
x-okfbp-source-sha256: "fff94dfef0a6a0f6887406a3fd091db7178d2d69b5ca789bfae4f2e1d78079ff"
---

# superseded_by 要写成相对于页面的路径，而不是相对于仓库的路径

`superseded_by` 是一个路径，规范对它的解析方式与 bundle 里的其他路径相同。从仓库根目录写起的路径，在浏览仓库的人看来没错，在 OKF 工具那里却指不到任何地方。

## 经过

我们的决策记录放在一个文件夹里，这个文件夹是一个更大仓库中的 bundle。某项决策被替换时，我们把旧记录标为 `status: deprecated`，并用 `superseded_by` 指向新记录。路径是按在仓库根目录下输入的写法写的：

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: docs/decisions/0042-cache-by-route.md   # from the repository root
---
```

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `superseded_by` 列为路径字段 (OKF v0.3 §6.2)，bundle 内的所有路径都按同一套方式解析：带 scheme 的值是绝对 URL，以 `/` 开头的值从 bundle 根目录开始解析，其余的值从所在文件的目录开始解析 (OKF v0.3 §6)。我们的值开头没有斜杠，所以工具去找的是 `docs/decisions/docs/decisions/0042-cache-by-route.md`。

规范确实允许这类值退回到从 bundle 根目录解析，但仅限于声明 `okf_version` 为 0.2 或更早、或者没有声明版本的 bundle (OKF v0.3 §6.2)。我们声明的是 `"0.3"`，用不上这个退路。从所在文件的目录解析这类路径，正是 v0.2 到 v0.3 的两项不兼容变更之一 (OKF v0.3 §13.1)。

我们是在用官方验证器检查 bundle 时发现的：14 个 bundle，没有错误，有 10 条警告说后继页面不存在。这 10 条全都是这个错误。其中一条还藏着另一个问题：它指向的记录从来没有用过那个文件名。后继页面的名字不一样，而这个失效的指针一直没人注意到。

## 我们的做法

我们把每个值都改写成相对于页面的路径：

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: 0042-cache-by-route.md
---
```

`/decisions/0042-cache-by-route.md` (从 bundle 根目录算起) 也是合法的写法，消费者必须能解析这两种形式 (OKF v0.3 §6)。

然后，我们没有在写作指南里加一条说明，而是让自己的检查工具对这种值报错，并把修复方法写进消息：

```text
decisions/0014-cache-everything.md: superseded_by docs/decisions/0042-cache-by-route.md does not exist.
Write it relative to this page: `0042-cache-by-route.md` (OKF v0.3 §6.2)
```

检查工具还会把这个值当作从仓库根目录算起的路径再试一次。如果文件在那里存在，就打印应该写的相对路径；如果哪里都找不到，就提示把后继页面写成相对于页面的路径，或从 bundle 根目录算起的路径。决策记录模板里那条教了错误写法的注释，我们也改了。

### 决策只有一部分被替换时

规范只给 `superseded_by` 一个路径，而且只有 `status` 为 `deprecated` 时它才有意义 (OKF v0.3 §5.4)。只有部分决策被替换的记录仍然有效。我们不改它的状态，而是在 description 和正文中说明哪些部分仍然有效：

```yaml
description: Responses are cached per route. Decision 1 is replaced by 0058-cache-per-tenant.md; decisions 2 and 3 stand.
```

整条记录被替换时，才加上 `status: deprecated` 和 `superseded_by`。我们不删除旧记录，这样决策的历史依然可读，旧的引用也依然有处可去。

## 代价与不适用的场景

改写只涉及寥寥几行。这项检查对每个已弃用页面多做一次路径查找。

如果你的 bundle 就是整个仓库，仓库根目录和 bundle 根目录是同一个地方，在开头加上 `/`，就得到 OKF 工具能正确解析的、从根目录算起的路径。错误在于写了从根目录算起的路径，却漏了开头的斜杠。

## 证据

证据等级：亲历 (`experienced`)。数字来自官方验证器对我们 14 个 bundle 的一次运行，共 10 条警告，全部来自从仓库根目录写起的 `superseded_by` 值。
