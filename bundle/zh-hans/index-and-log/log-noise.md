---
type: Pitfall
title: 我们的更新日志里，五分之一的行记录的是“没有变化”
description: 结构更新日志里约每五行就有一行，只记录了某个页面的指纹已刷新、内容并无变化，而且反复出现的总是那几个页面。另外，第一个日期标题之上还有 17 行，格式检查没有检查到那里。
tags: [log, fingerprints, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/log-noise.md
x-okfbp-source-sha256: "e832136097cb055242b4f912e20ea8f9f65a424d8da22c3afdfc1a9b925f371d"
---

# 我们的更新日志里，五分之一的行记录的是“没有变化”

更新日志有用，是因为每一行都说明有东西变了。我们的更新日志里，约每五行就有一行只说某个页面重新确认过，页面内容并无变化。真正的变更还在里面，但读者得先跳过这些噪声才能找到。

## 经过

我们的设计页面带有所描述的配置文件的指纹。配置文件一变，指纹就对不上，测试会一直失败，直到有人重读页面并刷新指纹。这正是这套设计的目的：页面不会在没人察觉的情况下与它描述的对象脱节。

指纹针对的是原始文件，所以任何改动都会让测试失败，哪怕只改了一处注释，或者只加了一行与页面内容无关的设置。做这个决定时，我们预料到了这一点，并认为重读页面的代价很小。但这个决定没有考虑更新日志：按我们的规则，每次刷新都算一次结构变更，所以每次都要写一行更新日志。

我们统计了一次：在约 270 行更新日志中，约有 55 行 (21%) 只写了指纹已刷新或源哈希已匹配，内容没有变化。这些行里反复出现的总是那几个页面。

![约每五行更新日志中，就有一行记录的是内容没有变化。](log-noise.svg)

这类噪声行大致如下：

```markdown
* **Update** Refreshed the fingerprint of the session page; content unchanged.
* **Update** Refreshed the fingerprint of the session page after a comment-only change to its config file.
```

## 同一个文件里的第二个问题

仔细阅读这份更新日志时，我们发现第一个日期标题之上有 17 行。其中有些行描述的变更，日期比下面第一个标题还晚。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)要求使用日期标题 (OKF v0.3 §9)，不在任何标题下的条目，读者无法确定它的日期。

我们的格式检查让这个文件通过了。检查只验证标题是不是日期、是否按最新在前排列，不看第一个标题之前的行。

## 我们的做法与尚未解决的部分

我们保留了必须重读的要求。不读页面就刷新，指纹就失去了意义。后来，我们把设计页面迁到了与其他工具共用的同一套指纹机制上；参见[只保留一套指纹机制](../staleness/one-fingerprint-mechanism.md)。但内容未变的刷新也写更新日志，这个做法没有改。这个陷阱还没有解决。

有两项改动可以解决它。这两项我们都还没做，请把它们当作未经验证的做法：

- 对规范化后的内容而不是原始字节计算指纹，这样只改注释就不会让测试失败。参见[对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md)。
- 内容没有变化的刷新不写更新日志。指纹本身已经记录了页面检查过；更新日志可以只用来记录含义上的变化。

对于第二个问题，检查应该拒绝第一个标题之上的任何非空行，并说明这一行应该放在哪里：

```python
lines = log_path.read_text().splitlines()
first = next((i for i, line in enumerate(lines) if line.startswith("## ")), len(lines))
stray = [line for line in lines[:first] if line.strip()]
if stray:
    print(f"{log_path}: {len(stray)} lines above the first date heading. "
          f"Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)")
```

```text
design/log.md: 17 lines above the first date heading. Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)
```

## 需要留意的场景

只要规则要求机械性的事件也写一行更新日志，更新日志就会被这类事件填满。如果你同时使用指纹和更新日志，要事先决定哪些事件算含义上的变更。“只是琐碎改动”这类标记，用在真正的变更上时也有风险；参见[真实变更用了 trivial stamp，下游就全都看不到](../trust/trivial-stamps-hide-real-changes.md)。

## 证据

证据等级：亲历 (`experienced`)。我们只统计过一次：在更新日志里搜索内容未变的刷新所用的措辞，再用眼睛看文件开头，找出第一个标题之上的行。这只是一份更新日志、一个团队、一次统计。统计结果取决于我们当时怎么措辞，所以可能有少量遗漏或误数。
