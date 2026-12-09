---
type: Practice
title: 用 ID 和指纹指向另一个 bundle，读不到时要说明
description: "一个产品把文档放在多个 bundle 里时，不要从另一个 bundle 复制页面。用 bundle:ID 链接到它，并记录它的指纹。读不到另一个 bundle 时，报告“无法检查”并继续。我们定了这个办法，但从未在真实的 bundle 里用过。"
tags: [links, multiple-bundles, fingerprints, external-sources]
x-okfbp-nav-title: "用 ID 链接其他 bundle"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/link-other-bundles-by-id-and-fingerprint.md
x-okfbp-source-sha256: "aef40bf74764f95d4dc096c80ebe02dfe477b0c2e39d1f4d40260d54a32dc232"
---

# 用 ID 和指纹指向另一个 bundle，读不到时要说明

假设客户端的某个需求来自服务端 bundle 所拥有的一个接口。不要把这个接口页面复制进客户端的 bundle。把它写成 `server:IF-0001`，记录它的指纹，让检查工具去比较。如果读不到另一个 bundle，检查工具就说它无法检查。

这是我们做出并实现了的决定。我们没有在真实的 bundle 里用过它，所以本页记录的是推理，以及我们没有测试的部分。

## 问题

一个有服务端和应用的产品，可能有两个 bundle。应用的需求需要把服务端的接口页面作为上游。规范中的链接和 bundle graph 只在一个 bundle 内部的概念之间延伸 (OKF v0.3 §6.4)，解析到 bundle 根目录之外的路径算作外部路径 (OKF v0.3 §6)。普通链接无法跨过去。

第一种变通办法是把接口页面复制进应用的 bundle。这样原页面每次改动，副本都会漂移，每次更新都要手动。见[用指纹镜像外部来源](../staleness/mirror-outside-sources-with-a-fingerprint.md)。那种办法适合根本不是 bundle 的来源。

## 我们的决定

链接可以指明一个 bundle：`<bundle>:<ID>`。它记录对方页面的指纹，指纹由页面的 type、title、description 和规范化后的正文算出。这条记录放在和 bundle 内部链接相同的字段里，那个字段用来记录上次读到的版本。

```yaml
# app bundle, requirements/REQ-30.md
x-acme-links:
  - rel: derives
    to: "server:IF-0001"
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
```

```yaml
# checker config: where to read each bundle
bundles:
  server:
    path: ../server-docs          # a checkout of the other bundle
  vendor:
    index: vendor-index.json      # an index, when the body cannot be shared
```

它的行为如下：

- **页面变化会触发警告。** 另一个 bundle 的页面被修改并盖了 stamp 之后，检查工具就标出这条链接。没有内容变化的重新验证，或只改了空行，不会触发。
- **读不到的 bundle 报告为读不到。** 检查工具以信息级别报告“无法检查”，其他检查继续进行。确认命令拒绝写入任何内容，因为没读过的东西不能确认。
- **私有 bundle 可以共享一个索引。** 导出命令写出一个文件，含有 ID、指纹、状态和标题，没有正文。另一侧可以对照这个文件检查。
- **由拥有方来读变更。** 在那个 bundle 里读它的变更，然后再确认链接。绝不要确认指向你没读过的内容的链接。

只对没有 bundle 的外部材料使用镜像，比如设计文件、外部 API 规范或客户的文档。位于另一个 bundle 里的页面有所有者，用指针可以让所有者继续是所有者。

## 代价，以及什么时候不要这样做

- **每个 bundle 要有一个路径或一个索引。** 其他每个 bundle 都需要一个读取它的位置，而且这个位置必须保持最新。
- **只共享索引时，检查更弱。** 索引能让检查工具看出页面变了，但看不出改了什么。
- **只有一个 bundle 时不需要。** 如果你所有的文档都在一个 bundle 里，普通链接已经做到了这一点。
- **不适用于不是 bundle 的来源。** 对那些用镜像。

## 我们怎么知道

证据等级：推论 (`reasoned`)。我们加入了这种形式，并为它写了 23 个测试。我们做这个决定，是因为另一种办法，也就是手动更新的副本，规模一大就不好办。这个说法我们没有测量。

我们没有使用案例。我们的 bundle 都没有声明另一个 bundle，工具的链接字段里也没有任何链接指向另一个 bundle 的页面。索引导出同样没有使用记录。警告多久触发一次、bundle 多久读不到一次、复查的工作量是否比镜像更少，我们都不知道。
