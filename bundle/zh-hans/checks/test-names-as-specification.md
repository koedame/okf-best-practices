---
type: Practice
title: "把每个检查工具测试命名为“当 X 时，Y”，名称就成了规范"
description: "我们把 bundle 检查工具的每个测试都命名为一个条件加一个预期行为。72 个测试名读起来就是这个检查工具的规则手册，评审者不必读测试正文，就能看出一次变更影响了哪些行为。"
tags: [checks, testing, documentation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/test-names-as-specification.md
x-okfbp-source-sha256: "f4318d6066a05aab2ef032d6ed6957eaa42b11551ee6dde271a3bc941e7ac90a"
---

# 把每个检查工具测试命名为“当 X 时，Y”，名称就成了规范

把检查工具的每个测试都命名为“when *条件*, *预期行为*”的形式。这样，测试名列表就是检查工具的规范：它报告什么，忽略什么，出问题时做什么。没有人需要再维护一份与代码同步的独立规则文档。

## 发生了什么

针对你自己 bundle 规则的检查工具，是一条规则一条规则长起来的：缺少 `type`、页面不可达、stamp 过时、依赖损坏。每条规则都有边界情况，而决定恰恰就在边界情况里。被有意排除的页面还需要 frontmatter 吗？坏掉的辅助工具应当算作“已跟上”吗？一份列出这些内容的独立规则文档往往会落后于代码，因为它落后时没有任何东西会失败。

我们的检查工具有 72 个测试，分在两个文件里，每个测试名都遵循同一个模式。我们对仓库里的所有测试都采用这条命名规则，而不只是检查工具的。

## 我们怎么做

模式是“when *某种情形*, *检查工具做什么*”，在测试名里写成一个完整的句子。下面是我们的一些例子：

```text
when a new page has no frontmatter, report it with the lines to add
when a page has frontmatter but no type, report "no type", not "no frontmatter"
when a page is excluded from being a concept, do not report missing frontmatter
when an excluded page no longer exists, report that its exclusion line should be removed
when the type is not in the vocabulary, report it with the vocabulary
when a page is not reachable from an index, report the line to add to the nearest index
when superseded_by is written from the repository root, report the page-relative path to use
when the traceability tool does not run, report it instead of treating pages as caught up
when the traceability tool's output has an unknown shape, report it instead of treating pages as caught up
when a page is stamped and its source has not changed, report so and leave the value unchanged
when there are no problems, exit 0 and print one line
```

在代码里，它看起来和别的测试文件没有两样：

```python
# tests/test_check_bundle.py  (illustrative)

def test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add(tmp_bundle):
    tmp_bundle.write("how-to/rotate-keys.md", "# Rotate keys\n")
    out = run_checker(tmp_bundle)
    assert "how-to/rotate-keys.md: no frontmatter" in out.stdout
    assert "type:" in out.stdout and "description:" in out.stdout
    assert out.returncode == 1

def test_when_superseded_by_is_written_from_the_repository_root_report_the_relative_path(tmp_bundle):
    ...
```

用详细输出运行测试套件，就会打印出这份规范：

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

这在实践中带来的好处：

- **按名称评审。** 对检查工具的一次改动，会显示新增或修改了哪些测试名。评审者先读这些，就知道哪些行为动了。
- **决定记在它被执行的地方。** “坏掉的辅助工具不算通过”本身就是一个测试名。它不会与代码脱节，因为它一旦改变，失败的就是代码本身。
- **一个起点。** 新来的贡献者，或者被要求修改某条规则的智能体，花一分钟读完这些名称，就能找到离自己要改的行为最近的那个测试。

## 代价，以及什么时候不该这样做

- **名字很长。** 条件加行为，是一个很长的标识符。测试运行器和编辑器能应付，但测试输出的一行可能会变得很宽。
- **名字必须保持诚实。** 行为变了，名字也得跟着变。名字说一件事、正文检查另一件事的测试，比没有命名的测试更糟。
- **它覆盖的是行为，而不是意图。** 名字说明检查工具做什么，而不是这条规则为什么存在。把“为什么”放在别处，例如引入这条规则的决策记录。

如果你的检查工具只有三条规则，没有边界情况，普通的测试名就够了。等边界情况开始承载决定时，这个模式才有回报。

## 我们怎么知道

这是我们的做法，检查工具的 72 个测试全都采用。我们没有测量它是否减少了评审时间或缺陷。编写本指南时，我们通过阅读测试名而不是测试正文，查到了辅助工具出故障时检查工具的行为（[检查工具无法运行时，结果不能是“通过”](checkers-must-fail-closed.md)）。
