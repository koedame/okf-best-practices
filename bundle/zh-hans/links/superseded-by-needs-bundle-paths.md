---
type: Pitfall
title: superseded_by 要写成相对于页面的路径，而不是相对于仓库的路径
description: 我们把 superseded_by 写成了从仓库根目录算起的路径，而 OKF 工具从页面所在的目录解析它，结果找不到后继页面。应写成相对于页面的路径，或以斜杠开头、从 bundle 根目录算起的路径。
tags: [links, lifecycle, paths]
x-okfbp-nav-title: "superseded_by 的路径写法"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/superseded-by-needs-bundle-paths.md
x-okfbp-source-sha256: "1cbdbe4c178e7cb79837fa2efb41b66a00c27a44eb9658aaa35ad7112de0a9aa"
---

# superseded_by 要写成相对于页面的路径，而不是相对于仓库的路径

`superseded_by` 是一个路径，规范像解析 bundle 里的其他路径一样解析它。从仓库根目录写起的路径，在浏览仓库的人看来没错，在 OKF 工具那里却指不到任何地方。

## 经过

我们的决策记录放在一个文件夹里，这个文件夹是一个大仓库中的一个 bundle。某项决策被替换时，我们把旧记录标为 `status: deprecated`，并用 `superseded_by` 指向新记录。路径是照着在仓库根目录下输入时的样子写的：

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: docs/decisions/0042-cache-by-route.md   # from the repository root
---
```

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `superseded_by` 列为路径字段 (OKF v0.3 §6.2)，bundle 内的所有路径都按同一套方式解析：带 scheme 的值是绝对 URL，以 `/` 开头的值从 bundle 根目录开始解析，其余的值从所在文件的目录开始解析 (OKF v0.3 §6)。我们的值开头没有斜杠，所以工具去找的是 `docs/decisions/docs/decisions/0042-cache-by-route.md`。

规范为旧的 bundle 留了一条退路：如果 bundle 声明的 `okf_version` 为 0.2 或更早，或者没有声明版本，消费者可以尝试从 bundle 根目录解析这类值 (OKF v0.3 §6.2)。但这条退路也救不了我们。它从 bundle 根目录算起，而不是从仓库根目录算起，所以找的同样是 `docs/decisions/docs/decisions/0042-cache-by-route.md`。我们试过：把 bundle 的 `okf_version` 改成 `"0.2"` 之后，验证器报的还是同一条警告。从所在文件的目录解析不带斜杠的路径，是 v0.2 到 v0.3 的两项不兼容变更之一 (OKF v0.3 §13.1)，但这个错误在这项变更之前就已经存在。

我们是在用官方验证器检查 bundle 时发现的：14 个 bundle，没有错误，有 10 条警告说后继页面不存在。这 10 条全都是这个错误。决策记录的 bundle 里约有 210 条记录、11 个 `superseded_by` 值；11 个中有 10 个是从仓库根目录写起的，唯一一个相对于页面写的值，也是工具唯一能顺着找到的。这 10 个值里，有九个从仓库根目录读的话，指向的文件确实存在，其中一个指向相邻 bundle 里的页面。第十个还藏着另一个问题：它指向的记录从来没有用过那个文件名。后继页面的名字不一样，而这个失效的指针一直没人注意到。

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

要改写的只有寥寥几行。检查的开销是每个已弃用页面多查一次路径。

如果你的 bundle 就是整个仓库，仓库根目录和 bundle 根目录是同一个地方，在开头加上 `/`，写出的从根目录算起的路径，OKF 工具就能正确解析。错误在于写了从根目录算起的路径，却漏了开头的斜杠。

## 证据

证据等级：实测 (`measured`)，测量对象是一组 bundle。我们在修复前和修复后两个版本的仓库上重新运行了官方 v0.3 验证器：两次都是 14 个 bundle、0 个错误；修复前有 10 条警告，修复后没有。接着，我们读了决策记录里的每个 `superseded_by` 值，分别从页面和从仓库根目录解析，得到上面的分布 (11 个值，10 个从根目录写起，其中 9 个能从根目录解析，1 个哪里都解析不到)。为了验证修复和那条退路，我们在 bundle 的副本里放回一个从根目录写起的值：我们的检查工具失败，并给出了应写的相对路径；验证器发出警告；声明 `okf_version` 为 0.2 也没有让警告消失。这些检查的结果是确定的，各运行了一次。从根目录写起的值占多大比例，只是我们的情况；一直从页面出发写路径的团队，一个也不会遇到。
