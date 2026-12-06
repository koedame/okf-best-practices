---
type: Pitfall
title: 我们的更新日志有五分之一在说什么都没变
description: 结构更新日志里约每五行就有一行只记录了某个页面的指纹被刷新、内容并无变化，而且反复出现的是同样那几个页面。另外有 17 行位于第一个日期标题之上，格式检查没有检查到那里。
tags: [log, fingerprints, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/log-noise.md
x-okfbp-source-sha256: "e832136097cb055242b4f912e20ea8f9f65a424d8da22c3afdfc1a9b925f371d"
---

# 我们的更新日志有五分之一在说什么都没变

更新日志的用处在于每一行都说明有东西变了。我们的更新日志里，约每五行就有一行说的是某个页面被重新确认过，它所说的内容并无变化。真正的变更仍然在里面，但读者得先跳过噪声才能找到它们。

## 发生了什么

我们的设计页面带有它们所描述的配置文件的指纹。配置文件一变，指纹就不再匹配，测试失败，直到有人重读页面并刷新指纹。这正是这套设计的用意：页面不能在无声无息中与它所描述的东西脱节。

指纹覆盖的是原始文件，所以任何改动都会让测试失败，包括只改了一处注释，或者加了一行不影响页面内容的改动。做这个决定时，我们预料到了这一点，并认为重读页面只是很小的代价。这个决定没有考虑更新日志：按我们的规则，每次刷新都是一次结构变更，所以每次都要写一行更新日志。

我们数了一次：更新日志约 270 行中，有约 55 行 (21%) 只写了指纹被刷新或源哈希已匹配，内容没有变化。出现在这些行里的，反复都是同样那几个页面。

![约每五行更新日志中，有一行记录的是内容没有变化。](log-noise.svg)

这些噪声行大概是这样的：

```markdown
* **Update** Refreshed the fingerprint of the session page; content unchanged.
* **Update** Refreshed the fingerprint of the session page after a comment-only change to its config file.
```

## 同一个文件里的第二个问题

仔细读这份更新日志时，我们发现第一个日期标题之上有 17 行。其中一些描述的变更，日期比它下面的第一个标题还晚。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)要求使用日期标题 (OKF v0.3 §9)，不在任何标题之下的条目没有读者可以信赖的日期。

我们的格式检查放行了这个文件。它验证标题是日期、并且按最新在前排列，但不检查第一个标题之前的行。

## 我们做了什么，以及还有什么没解决

我们保留了必须重读的要求。不读页面就刷新，会让指纹失去意义。后来我们把设计页面迁到了与其他工具共用的同一套指纹机制上；参见[只保留一套指纹机制](../staleness/one-fingerprint-mechanism.md)。给内容未变的刷新写更新日志的做法保留了下来。这个陷阱没有解决。

有两项改动可以解决它。我们还没有做过，所以请把它们当作未经验证的做法：

- 对规范化后的内容而不是原始字节计算指纹，这样只改注释就不会让测试失败。参见[对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md)。
- 不记录没有改变内容的刷新。指纹已经记录了页面被检查过；更新日志可以只留给含义上的变化。

对于第二个问题，检查应该拒绝第一个标题之上的任何非空行，并说明它应该放在哪里：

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

## 何时要留意这个问题

任何规定机械性事件必须写一行更新日志的规则，都会让更新日志被这类事件填满。如果你把指纹和更新日志搭配使用，要事先决定哪些事件算含义上的变更。“只是琐碎改动”这样的标记，用在真正的变更上本身就有风险；参见[对真实变更做 trivial stamp，会让下游的一切都看不到它](../trust/trivial-stamps-hide-real-changes.md)。

## 我们怎么知道

证据等级是 experienced。我们只数了一次，方法是在更新日志里搜索用于内容未变的刷新的措辞，并用眼睛读文件顶部，找出第一个标题之上的行。一份更新日志，一个团队，一次统计。统计结果取决于我们当时怎样措辞，所以可能有少量遗漏或误数。
