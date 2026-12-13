---
type: Practice
title: 用 ID 和指纹指向另一个 bundle，读不到时要说明
description: "一个产品把文档放在多个 bundle 里时，不要从另一个 bundle 复制页面。用 bundle:ID 链接到它，并记录它的指纹。读不到另一个 bundle 时，报告“无法检查”并继续。在约 60 个真实接口页面的历史上回放，这种做法要求复查 455 次，而副本会要求 775 次。"
tags: [links, multiple-bundles, fingerprints, external-sources]
x-okfbp-nav-title: "用 ID 链接其他 bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/link-other-bundles-by-id-and-fingerprint.md
x-okfbp-source-sha256: "e2c52b0d96d85795dcd4f5ac11bb4a605fcabd34baaed6a25a9f65fbf505759e"
---

# 用 ID 和指纹指向另一个 bundle，读不到时要说明

假设客户端的某个需求来自服务端 bundle 所拥有的一个接口。不要把这个接口页面复制进客户端的 bundle。把它写成 `server:IF-0001`，记录它的指纹，让检查工具去比较。如果读不到另一个 bundle，检查工具就说它无法检查。

本页的证据等级是实测 (`measured`)。我们在两个小型测试 bundle 上运行了检查工具，还回放了约 60 个真实接口页面的历史，统计指针和副本各会要求复查多少次。两个真实的 bundle 之间，我们仍然没有一条链接。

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
- **只共享索引时，检查更弱。** 索引能让检查工具看出页面变了，但看不出改了什么；而且在另一侧重新导出索引之前，它什么也看不到。
- **只监视读者看到的文本。** 指纹覆盖 type、title、description 和正文。只改动其他 frontmatter (例如状态，或者声明的端点名称) 时，什么也不会报告。在下面的回放中，这种情况最多出现了 41 次。
- **只有一个 bundle 时不需要。** 如果你所有的文档都在一个 bundle 里，普通链接已经做到了这一点。
- **不适用于不是 bundle 的来源。** 对那些用镜像。

## 我们怎么知道

证据等级：实测 (`measured`)，在测试 bundle 和回放的历史上测量。测量之前，我们先写下了什么结果算作对本页的反证：含义变了却什么也没报告；含义没变的编辑中，有两次或更多引来警告；或者指针要求的复查次数达到副本的 0.9 倍或更多。

**在两个测试 bundle 上的表现**。一个应用 bundle 的需求指向 `server:IF-0001`。我们用八种方式修改服务端页面，每次改完都运行检查工具。对应用 bundle 中这个页面的镜像副本，我们也做了同样的事。

| 对服务端页面的改动 | 含义是否改变 | 指针 | 副本 |
|---|---|---|---|
| 改正文，再盖 stamp | 是 | 警告 | 警告 |
| 改标题，再盖 stamp | 是 | 警告 | 警告 |
| 改描述，再盖 stamp | 是 | 警告 | 警告 |
| 只重新验证 | 否 | 不作声 | 警告 |
| 加一个空行，再盖 stamp | 否 | 不作声 | 警告 |
| 行尾空格 | 否 | 不作声 | 警告 |
| 不做编辑，只盖 stamp | 否 | 不作声 | 不作声 |
| 另一个 frontmatter 键 | 否 | 不作声 | 警告 |

指针在 3 次含义改变中警告了 3 次，在其他 5 次编辑中警告了 0 次。副本在这 5 次中警告了 4 次。去掉服务端 bundle、也没有索引时，检查工具多报了一条信息级的“无法检查”，其余七条发现保持不变，确认命令则拒绝执行，什么也没写入。只有索引时，检查工具在服务端重新导出索引之后才发出警告，之前没有。

**回放的历史**。我们从六个 bundle 中取了 59 个接口页面，逐一走过每个页面创建之后改动过它的所有提交：共 775 次。复制整个文件的副本会在全部 775 次上报出警告。指纹改变的是 455 次，比值为 0.59。其余 320 次中，大部分只改动了页面自己的链接记录或工具的版本字段。

**没有测量的部分**。还没有真实的 bundle 链接到另一个 bundle，所以 bundle 多久读不到一次、一次复查要花多少时间，我们都没有看到。回放统计的是检查工具会要求的复查，不是人实际做过的复查。我们还为这种形式写了 23 个测试。那些测试检查的是工具，不是本页的建议。
