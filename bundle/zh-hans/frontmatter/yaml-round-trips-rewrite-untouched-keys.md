---
type: Pitfall
title: 读入 frontmatter 再写回，会改写你没有动过的键
description: 用 YAML 库读入页面的 frontmatter、加一个键再写回去，我们试过的全部 158 个页面上，其他键的引号、折行或顺序都有变化；YAML 1.1 的库还改变了时间戳、yes 和 no，以及带前导零的数字。要改一个键，就插入或替换那一行；YAML 1.2 的往返 API 保住了值，但没有保住字节。
tags: [frontmatter, yaml, timestamps, tools, measurement]
x-okfbp-nav-title: "往返会改写未动过的键"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/yaml-round-trips-rewrite-untouched-keys.md
x-okfbp-source-sha256: "29d024f37c68eb042e7f518e6d088e905dd6dfdcfdd9d43ea8ae74eb86f85968"
---

# 读入 frontmatter 再写回，会改写你没有动过的键

脚本把页面的 frontmatter 读进一个字典，设置一个键，再把字典写回去，这一路上其他每个键都会被重写。有些库只改变值的写法；另一些库会改变值本身，还有少数会把时间戳写成规范不允许的形式。

## 经过

OKF 仓库的提交 [3dc3029](https://github.com/open-knowledge-format/open-knowledge-format/commit/3dc3029) 记录了参考实现的 Python 代码中的一个缺陷。PyYAML 遵循 YAML 1.1，所以 `safe_load` 把时间戳变成了 date 和 datetime 对象，`safe_dump` 再把 `generated.at` 写回成 `2026-06-30 14:00:00+00:00`。这种形式含有空格、没有 `T`，不属于规范允许的两种时间戳形式 (OKF v0.3 §5)。

修复的做法是让加载器不再解析时间戳，这样每个值都保持作者写下的字符串。之后的提交 [56e30af](https://github.com/open-knowledge-format/open-knowledge-format/commit/56e30af) 还得在重写时保留每个时间戳原来的引号，因为重写仍在产生只增删引号的 diff。第三个提交 [f07e001](https://github.com/open-knowledge-format/open-knowledge-format/commit/f07e001) 把用逗号分隔的 `tags` 字符串改成了列表，因为标量形式的 `tags` 值是一个标签 (OKF v0.3 §11.2)。

规范要求的恰恰与整体重写相反：生产者修改现有文件时，不应当重新序列化没有改动的值 (OKF v0.3 §4)，并且必须保留不认识的键 (OKF v0.3 §4.1)。我们想知道常用的库离这一点各有多远，于是用五个 YAML 库、它们的几种设置，以及单纯的插入行，分别给三组页面加了一个键，并比较其他每个键在前后的差别。

## 为什么会这样

**库保留的是数据，不是文本。** 读入时，`"0.3"` 和 `'0.3'` 会变成同样的字符串，注释也会被丢掉。写出时，库按自己的风格写每个值：用哪种引号、行宽多少、列表写成什么样式，PyYAML 默认还会把键按字母顺序排列。字典里没有任何东西记录文件原来的样子。

**YAML 1.1 会把更多无引号的值读成非字符串。** OKF 的 frontmatter 必须能按 YAML 1.2 核心模式解析 (OKF v0.3 §4)。YAML 1.1 的库还会解析时间戳，把 `yes`、`no`、`on` 和 `off` 解析为布尔值，把 `0012` 解析为八进制数 10，把 `12:30` 解析为六十进制数 750。这样的库把值写回去时，写出的是 `true`、`10` 或 `750`，于是 YAML 1.2 的解析器读到的值就和作者写的不同了。[仅靠 frontmatter 做不到的事](../limits/what-yaml-alone-cannot-do.md)测量了不同解析器在这类值上的分歧有多大；写入器则更进一步，把其中一个解析器的答案存进了文件。

**时间戳会以库自己的格式写回来。** 把时间戳变成日期对象的库，写出时会重新格式化它。PyYAML 6.0.4 写成 `2026-06-30 14:00:00+00:00`，Ruby 的 Psych 5.5.0 写成 `2026-06-30 14:00:00.000000000 Z`，gray-matter 1.0.0 写成 `2026-06-30T14:00:00.000Z`。一个带 `+09:00` 的日期时间，经 gray-matter 写回后变成 `05:00:00.000Z`，即用 UTC 表示的同一时刻。

**YAML 1.2 的写入器可能让 YAML 1.1 的解析器读错。** `yaml` 包 2.9.1 会去掉 YAML 1.2 用不着的引号。在 59 个示例页面中的 44 个上，它去掉了时间戳等值的引号，而 PyYAML 这样的 YAML 1.1 解析器随后会把这些值读成别的类型。

## 测量内容

每个写入器都读入 frontmatter，加上 `x-acme-reviewed: done`，再把页面写回。然后我们用 YAML 1.2 核心模式解析前后两个版本，比较原来就有的每个键。“值变了”指解析出的值或其类型不同。“文本变了”指值相同，但这个键所在的行不同。

我们用了三组页面。本指南中带 frontmatter 的 158 个英文页面共有 1,082 个键，没有时间戳，也没有注释。OKF 仓库 `bundles/` 和 `skills/` 目录中的 59 个示例页面共有 417 个键和 79 个时间戳。一个虚构的页面有 39 个专为触发已知陷阱而设计的键，以及两条注释。

| 写入器 (默认设置) | 只有新增行变化的指南页面 | 有值变化的示例页面 | 不再是 §5 形式的时间戳 | 值变化的陷阱键 | 保留的注释 |
|---|---|---|---|---|---|
| PyYAML 6.0.4 `safe_load` / `safe_dump` | 158 页中 0 页 | 59 页中 9 页 | 79 个中 35 个 | 39 个中 12 个 | 2 条中 0 条 |
| Psych 5.5.0，允许 `Date` 和 `Time` | 158 页中 0 页 | 59 页中 9 页 | 79 个中 35 个 | 39 个中 12 个 | 2 条中 0 条 |
| gray-matter 1.0.0 (内部为 js-yaml 4.3.2) | 158 页中 0 页 | 59 页中 9 页 | 79 个中 0 个 | 39 个中 7 个 | 2 条中 0 条 |
| js-yaml 5.5.0 | 158 页中 0 页 | 59 页中 0 页 | 79 个中 0 个 | 39 个中 1 个 | 2 条中 0 条 |
| `yaml` 2.9.1 `parse` / `stringify` | 158 页中 0 页 | 59 页中 0 页 | 79 个中 0 个 | 39 个中 1 个 | 2 条中 0 条 |

每个写入器在每个指南页面上，除了新增的那一行，都还改动了别的内容。1,082 个指南键中，有 503 到 664 个的文本变了。其中约 300 个只是引号变了，例如 `"0.3"` 变成 `'0.3'` (`yaml` 包是 144 个)；约 200 个在 80 列处被折行；其余大多是 `[a, b]` 列表被改写成每行一项。PyYAML 用默认设置时，还把每个页面的键都排了序。加一个键产生的 diff，中位数是 14 到 18 行；而指南页面的 frontmatter，中位数是 7 行。

变了的值全都在一个手写的示例 bundle 里，它的时间戳没有加引号；生成的 bundle 写回后没有任何值变化。在陷阱页面上，PyYAML 和 Psych 改变了时间戳、`yes`、`no`、`on`、`Off`、`0012`、`012` 和 `12:30`，gray-matter 改变了时间戳和 `1e3`。js-yaml 和 `yaml` 只改变了 `1e3`，把浮点数变成了整数 `1000`。Psych 默认的 `safe_load` 没有改动那 9 个带无引号时间戳的页面，而是拒绝读入。

| 缓解办法 | 只有新增行变化的指南页面 | 有其他键变化的示例页面 | 值变化的陷阱键 | 保留的注释 |
|---|---|---|---|---|
| 去掉时间戳解析器的 PyYAML 加载器 (3dc3029 中的修复) | 158 页中 0 页 | 59 页中 23 页 | 39 个中 7 个 | 2 条中 0 条 |
| PyYAML `BaseLoader` (所有值都是字符串) | 158 页中 0 页 | 59 页中 20 页 | 39 个中 9 个 | 2 条中 0 条 |
| js-yaml 5.5.0，使用 `CORE_SCHEMA` | 158 页中 0 页 | 59 页中 59 页 | 39 个中 1 个 | 2 条中 0 条 |
| `yaml` 2.9.1 Document API，默认选项 | 158 页中 0 页 | 59 页中 59 页 | 39 个中 0 个 | 2 条中 2 条 |
| `yaml` 2.9.1 Document API，`lineWidth: 0` 和 `flowCollectionPadding: false` | 158 页中 158 页 | 59 页中 53 页 | 39 个中 0 个 | 2 条中 2 条 |
| 插入或替换那一行 | 158 页中 158 页 | 59 页中 0 页 | 39 个中 0 个 | 2 条中 2 条 |

在 PyYAML 中关掉时间戳解析，示例页面上的每个值都保住了，但写出时给每个无引号的时间戳都加上了引号：这正是 56e30af 后来修复的只增删引号的 diff。它仍然把 `yes` 变成 `true`，把 `0012` 变成 `10`。`BaseLoader` 在 3 个示例页面上把 `required: true` 和计数 `1240` 变成了字符串 `'true'` 和 `'1240'`。`yaml` 的 Document API 没有改变任何值，两条注释也都保留了；设置两个选项后，它没有动任何指南页面，但在 53 个示例页面上，仍把 PyYAML 折过行的长值合回了一行。只有插入行的做法，在全部三组页面上让其他每个键都逐字节保持不变。

我们还让一个编程智能体在一个 12 页的虚构 bundle 上做同样的工作，共 10 次。每次运行都用 `sed` 插入那一行，别的什么都没改。在探索性的第二项任务中，又运行了 10 次，把 `stale_after` 设为 `generated.at` 之后 180 天；每次运行都把四个值写对了，而且只编辑了那几行。没有一次运行用 YAML 库读入 frontmatter，所以我们发现的风险在于先读入再写出的脚本，而不在于智能体自己的编辑。

## 我们的做法

按行修改 frontmatter，不要读入再写出。值只占一行的顶层键，几行代码就能替换或插入。改完后再解析一遍结果，确认别的东西都没有动。

```python
import re

def set_top_level_key(text, key, value_yaml):
    """Replace `key: ...` on its line, or add it before the closing ---."""
    lines = text.split("\n")
    if lines[0] != "---":
        raise ValueError("no frontmatter")
    end = lines.index("---", 1)
    pattern = re.compile(rf"^{re.escape(key)}:(\s|$)")
    for i in range(1, end):
        if pattern.match(lines[i]):
            if i + 1 < end and lines[i + 1].startswith((" ", "-")):
                raise ValueError(f"{key} spans several lines; edit it by hand")
            lines[i] = f"{key}: {value_yaml}"
            return "\n".join(lines)
    lines.insert(end, f"{key}: {value_yaml}")
    return "\n".join(lines)

page = set_top_level_key(page, "x-acme-reviewed", "done")
page = set_top_level_key(page, "stale_after", '"2026-12-27T14:00:00Z"')
```

然后用 YAML 1.2 核心模式的解析器比较两个版本，这样按行编辑一旦出错，检查就会明确失败：

```text
for each key in before:
    if key is the key we set: continue
    if parse_1_2(before)[key] != parse_1_2(after)[key]: fail "changed: " + key
if any key in after is not in before, other than the key we set: fail
```

如果改动确实需要解析器，例如要改映射列表里的某个键，就用能直接编辑解析后文档的 API，而不是先转成字典，并关掉折行。用 `yaml` 包时，就是 `parseDocument(text)`、`doc.setIn(["x-acme-owner"], "data-team")` 和 `doc.toString({ lineWidth: 0, flowCollectionPadding: false })`。要预料到它会规范化少数标量，例如把 `0012` 变成 `12`、把 `1e3` 变成 `1e+3`；信任它之前，先在自己的页面上把 diff 看一遍。

如果非得用 YAML 1.1 的库读入再写出，写出时就给每个时间戳、每个 `yes` 或 `no`、每个带前导零的值都加上引号，规范对看起来像数字或布尔值的值也是这样建议的 (OKF v0.3 §4)。把 `tags` 写成列表，这样就没有工具需要去猜逗号是不是标签之间的分隔符 (OKF v0.3 §11.2)。

相邻的两个页面讲了相关的部分。[往已有的 frontmatter 里加上 OKF 键](add-keys-without-breaking-existing-ones.md)介绍了迁移时插入行的做法，[句子中间的换行会让按行搜索找不到短语](../agents/wrapped-lines-hide-phrases-from-search.md)测量了 80 列折行对搜索的影响。对于以重写 frontmatter 为主要工作的工具，[没有改动的字节一律保留，并用真实的 bundle 验证](../extensions/preserve-what-you-did-not-touch.md)讲了怎样在真实页面上测试这一点。

## 代价，以及什么时候不要这样做

按行编辑只能处理顶层的单行值。列表、嵌套映射和多行字符串需要解析器，上面的函数遇到它们会拒绝，而不是去猜。解析再比较的检查，每个页面要多解析一次。

有意统一一个 bundle 的风格时，做一次完整的读入和写出没有问题：用一次提交重写所有页面，这次提交里不放别的改动。对于始终由同一个工具写出、没有人手工编辑的文件，这样做也没有问题；在我们的测试中，生成的示例 bundle 写回后没有任何值变化。人写的页面，以及在评审中本该只有一行的改动，都不要这样做。

## 证据

证据等级：实测 (`measured`)。写入器是带 libyaml 的 PyYAML 6.0.4、带 Psych 5.5.0 的 Ruby 3.4.9、js-yaml 5.5.0、`yaml` 包 2.9.1 和 gray-matter 1.0.0，运行在 Python 3.13 和 Node 24 上。输出是确定的，所以每个写入器在每个页面上只运行一次：本指南的 158 个页面、OKF 仓库在提交 dfef2d1 时的 59 个示例页面，以及一个虚构的页面。

比较值时，我们用的是 `yaml` 包的 YAML 1.2 核心模式，整数和浮点数分开对待。判定每项主张是否成立的阈值，在运行任何测试之前就定好了。`yaml` Document API 不折行的那组设置，是看到默认设置的结果之后才加的，所以请把那一行当作探索性的结果。

智能体测试使用一个模型，effort 设为 low，在 12 个虚构页面上共运行 20 次；`stale_after` 任务是探索性的。我们没有测试 ruamel.yaml、其他语言的库、被告知要用 YAML 库的智能体，也没有测试嵌套在列表里的键。指南页面没有时间戳，也没有任何陷阱值，所以它们只显示了风格上的变化，没有显示值的变化；值的变化来自示例页面和陷阱页面。
