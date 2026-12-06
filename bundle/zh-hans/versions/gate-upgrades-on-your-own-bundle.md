---
type: Practice
title: "只有在新版本通过你自己的 bundle 时才采用新工具版本"
description: "我们依赖的一个文档工具，有时一天就发布好几个版本。自动化任务只有在该工具自己的测试通过、并且它的检查工具在我们的文档上没有报错时，才安装新版本；改变指纹计算方式的版本要等迁移完成后再装。"
tags: [versions, tools, automation]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/gate-upgrades-on-your-own-bundle.md
x-okfbp-source-sha256: "06323836d4fdc5feacb1eaa9d1536b1eb374c723f7f3099c57e988a45ac9373e"
---

# 只有在新版本通过你自己的 bundle 时才采用新工具版本

当一个读写你文档的工具发布得很频繁时，在新版本取代旧版本之前，先在你自己的文档上测试每个新版本。它自己的测试套件只能告诉你，它在它自己的示例上能工作。只有你的 bundle 才能告诉你，它在你的文档上能工作。

## 发生了什么

我们的可追溯性工具读写我们文档的 frontmatter，并对其做检查。它有时一天发布好几个版本；有一天就发布了三个。手动逐个拷入每个发布版本，让我们落在了后面。自动采用每个发布版本也有自己的风险：该工具的主分支上，至少有一次提交是带着失败的测试被推送的。

## 我们做了什么

一个定时任务每 15 分钟检查一次有没有新的发布版本，只有通过两道关口，才会安装它：

```text
every 15 minutes:
    new = latest release of the tool
    if new == installed: stop

    run the tool's own test suite, with no secrets in the environment
        if any test fails: skip this release

    run the new release's checker on every bundle we own
        if it reports any error: skip this release

    if the release changes how fingerprints are computed:
        open a migration task; skip this release until the task is done

    install the release
    log how many tests were skipped
```

有两个细节很重要：

- **被跳过的测试不构成关口**。该工具的某些测试，在它们需要的东西没有安装时会跳过，例如用于端到端测试的浏览器，或者外部验证器。在某一个发布版本里，有六个测试被跳过。跳过会悄无声息地通过，所以任务把它们的数量写进日志，一旦数量突然上升，从日志里就能看出来。
- **指纹变化需要一个人或一个任务**。如果某个发布版本以不同的方式计算指纹，每个已存储的指纹都会一下子看起来过时。这样的发布版本要等到有人迁移了文档之后才安装。

### 确保任务看得到每个 bundle

这一部分确实发生在我们身上。任务更新了仓库某一部分里的 bundle，但放在别处的 bundle 不在它的清单里。其中一个在无人察觉的情况下，停留在落后了许多个发布版本的旧版本上。

现在我们用一个函数来查找 bundle，更新任务和我们的可追溯性报告都使用它，所以两者对“有哪些 bundle”的看法不会不一致。该工具的版本升高时，任务对每个 bundle 运行该工具的升级，并把结果放进同一次提交里。

### 对规范用同样的关口

当你在 bundle 根目录的 index 里提高 `okf_version` (OKF v0.3 §8.1) 时，同样的思路也适用：对你的 bundle 运行针对新版本的验证器，并在同一次变更里修复它报告的问题。在 1.0 之前，次版本可以包含不兼容变更 (OKF v0.3 §12)，所以提高版本可能改变你现有页面的含义。

## 代价，以及何时不要这样做

这个任务每发布一个版本，都要消耗 CI 时间。它也可能拦住你想要的发布版本：如果新版本新增了一项在你的旧页面上失败的检查，那么在你修好页面或者工具改变之前，你得不到更新。当发布版本不再到来时，得有人去读日志。

如果该工具很少发布，就阅读每次的发布说明，手动升级。如果该工具不写入你的文档，且它的检查工具只是提示性的，那么一次升级失败的代价很小，这道关口可能就超出了你需要的复杂度。

## 我们怎么知道

这道关口是 `reasoned`：我们根据发布节奏和在上游看到的那次失败提交来设计它，没有统计它拦下了多少个发布版本。更新任务落下的那个 bundle 是 `experienced`：它发生过一次，而统一的 bundle 清单就是我们的修复。
