---
type: Pitfall
title: superseded_by 要写成相对于页面的路径，而不是相对于仓库的路径
description: 我们把 superseded_by 写成了从仓库根目录算起的路径，结果 OKF 工具从页面自己所在的目录去解析，找不到后继页面。请写成相对于页面的路径，或写成以斜杠开头、从 bundle 根目录开始的路径。
tags: [links, lifecycle, paths]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/superseded-by-needs-bundle-paths.md
x-okfbp-source-sha256: "fff94dfef0a6a0f6887406a3fd091db7178d2d69b5ca789bfae4f2e1d78079ff"
---

# superseded_by 要写成相对于页面的路径，而不是相对于仓库的路径

`superseded_by` 是一个路径，规范对它的解析方式与 bundle 里的其他路径相同。从仓库根目录写起的路径，在浏览仓库的人看来是对的，对 OKF 工具来说却哪里也指不到。

## 发生了什么

我们的决策记录放在一个文件夹里，这个文件夹是更大仓库中的一个 bundle。一项决策被替换时，我们把旧记录标记为 `status: deprecated`，并让 `superseded_by` 指向新记录。我们按在仓库根目录下输入的方式写这个路径：

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: docs/decisions/0042-cache-by-route.md   # from the repository root
---
```

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `superseded_by` 列为路径字段 (OKF v0.3 §6.2)，并且对 bundle 内的每个路径使用相同的解析方式：带 scheme 的值是绝对 URL，以 `/` 开头的值从 bundle 根目录开始解析，其余的值从包含它的文件所在的目录开始解析 (OKF v0.3 §6)。我们的值没有开头的斜杠，所以工具去找的是 `docs/decisions/docs/decisions/0042-cache-by-route.md`。

规范确实允许这类值回退到 bundle 根目录，但只限于声明了 `okf_version` 为 0.2 或更早、或者没有声明版本的 bundle (OKF v0.3 §6.2)。我们声明的是 `"0.3"`，所以不适用这个回退。从文件所在的目录解析这类路径，是从 v0.2 到 v0.3 的两项不兼容变更之一 (OKF v0.3 §13.1)。

我们是在用官方验证器检查 bundle 时发现这一点的：14 个 bundle，没有错误，有 10 条警告说后继页面不存在。这 10 条全是这个错误。其中一条还藏着第二个问题：它所指名的记录，在那个文件名下从来就不存在。后继页面的名字不同，而没有人注意到这个失效的指针。

## 我们做了什么

我们把每个值重写为相对于页面的路径：

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: 0042-cache-by-route.md
---
```

`/decisions/0042-cache-by-route.md` (从 bundle 根目录开始) 也是合法的。消费者必须能解析这两种形式 (OKF v0.3 §6)。

然后我们让自己的检查工具对它报错，并把修复方法写进消息，而没有在写作指南里加一条说明：

```text
decisions/0014-cache-everything.md: superseded_by docs/decisions/0042-cache-by-route.md does not exist.
Write it relative to this page: `0042-cache-by-route.md` (OKF v0.3 §6.2)
```

检查工具还会把这个值当作从仓库根目录开始的路径再试一次。如果文件在那里存在，它就打印应该写的相对路径。如果哪里都不存在，它就提示把后继页面的路径写成相对于页面的路径，或从 bundle 根目录开始的路径。我们还修正了决策记录模板里教错了写法的那条注释。

### 只替换了决策的一部分时

规范只给 `superseded_by` 一个路径，并且只有当 `status` 是 `deprecated` 时才赋予它含义 (OKF v0.3 §5.4)。一条只有部分决策被替换的记录，仍然是有效的。我们不改它的状态，而是在 description 和正文中说明哪些部分仍然有效：

```yaml
description: Responses are cached per route. Decision 1 is replaced by 0058-cache-per-tenant.md; decisions 2 and 3 stand.
```

整条记录被替换时，就给它加上 `status: deprecated` 和 `superseded_by`。我们不删除它，这样决策的历史仍然可读，旧的引用也仍然有地方可去。

## 代价，以及何时不要这样做

重写只有寥寥几行。这项检查对每个已弃用的页面多做一次路径查找。

如果你的 bundle 就是整个仓库，仓库根目录和 bundle 根目录是同一个地方，开头加 `/` 就得到 OKF 工具能正确解析的、从根算起的路径。错误在于写了从根算起的路径却没有写斜杠。

## 我们怎么知道

证据等级是 experienced。数字来自官方验证器对我们 14 个 bundle 的一次运行，产生了 10 条警告，全都来自从仓库根目录写起的 `superseded_by` 值。
