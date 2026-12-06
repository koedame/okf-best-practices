---
type: Practice
title: "工具新版本在你的 bundle 上通过检查后再采用"
description: "我们依赖的一个文档工具，有时一天发布好几个版本。自动任务只在该工具自己的测试通过、且它的检查工具在我们的文档上不报错时，才安装新版本；改变指纹计算方式的版本，要等迁移完成后再装。"
tags: [versions, tools, automation]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/gate-upgrades-on-your-own-bundle.md
x-okfbp-source-sha256: "bba10c1b2e63dfd4d39211eb956a563d4cd6faad6dceb4172f49f343c6aaa89c"
---

# 工具新版本在你的 bundle 上通过检查后再采用

读写你文档的工具发布得很频繁时，每个新版本都要先在你自己的文档上测试，再替换旧版本。工具自己的测试套件只能说明它在自带的示例上能用；只有你的 bundle 才能说明它在你的文档上能用。

## 经过

我们的可追溯性工具会读写文档的 frontmatter，并做检查。我们刚设好这道关口时，它有时一天发布好几个版本，有一天发布了三个。后来节奏更快了。我们事后统计它的更新日志，16 天里发布了约 260 个版本，每一天都有发布：每天中位数 13 个，最多 50 个。手动逐个复制每个版本，我们跟不上；每个版本都自动采用，也有风险：这个工具的主分支上，至少有一次提交是带着失败的测试推上去的。

## 我们的做法

一个定时任务每 15 分钟检查一次有没有新版本，通过两道关口才安装：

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

- **跳过的测试不算关口**。该工具的一些测试在依赖没装时会跳过，例如端到端测试用的浏览器或外部验证器。某个版本里就有六个测试被跳过。跳过不会有任何提示，照样算通过，所以任务把跳过的数量写进日志，数量突然上升时从日志里就能看出来。
- **指纹变化要由人或任务处理**。如果某个版本改变了指纹的计算方式，所有已存的指纹会一下子全显得过时。这样的版本要等有人迁移完文档后才安装。

### 确保任务看得到每个 bundle

这一部分是我们实际遇到的。任务会更新仓库某一部分里的 bundle，但放在别处的 bundle 不在它的清单上。其中一个就这样停在旧版本上，落后了许多个版本，没人察觉。

现在更新任务和可追溯性报告共用一个查找 bundle 的函数，两边对“有哪些 bundle”的认识不会出现分歧。工具版本提高时，任务对每个 bundle 运行该工具的升级，结果放进同一个提交。

### 对规范用同样的关口

在 bundle 根目录的 index 里提高 `okf_version` (OKF v0.3 §8.1) 时，思路相同：用针对新版本的验证器检查你的 bundle，并在同一次变更里修好它报告的问题。1.0 之前，次版本可以包含不兼容变更 (OKF v0.3 §12)，所以提高版本可能改变现有页面的含义。

## 代价与不适用的场景

这个任务每遇到一个新版本都要消耗 CI 时间。它也可能拦住你想要的版本：新版本如果新增了一项在旧页面上失败的检查，那么在你修好页面或者工具改变之前，就拿不到更新。新版本一直没有装上时，得有人去读日志。

如果工具很少发布，就读每次的发布说明，手动升级。如果工具不写你的文档、它的检查工具也只是提示性的，升级失败的代价很小，这道关口可能比你需要的复杂。

## 证据

证据等级：混合。关口本身是推论 (`reasoned`)：我们根据发布节奏和在上游看到的那次失败提交设计了它，没有统计它拦下过多少个版本。被更新任务漏掉的那个 bundle 是亲历 (`experienced`)：发生过一次，统一 bundle 清单就是我们的修复。

有两部分是根据记录实测的，各一次。上面的发布节奏，是统计该工具更新日志标题得到的。任务如何采用新版本，来自它所做的提交：约 170 次安装，除 4 次外都在版本发布当天完成，那 4 次在第二天。大多数安装只前进一个版本。约 40 次一下子前进了二到八个版本，这些跳过的版本中约有 90 个从来没有单独安装过。任务不保存每次运行的记录，所以我们无法分清，这些跳过有多少是关口造成的，有多少是因为一个 15 分钟间隔内发布了好几个版本。
