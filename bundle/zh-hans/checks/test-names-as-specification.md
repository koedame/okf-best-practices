---
type: Practice
title: "检查工具的测试一律命名为“当 X 时，Y”，测试名就是规范"
description: "我们把 bundle 检查工具的每个测试都命名为“条件 + 预期行为”。只给这约 75 个测试名，一个大语言模型在 10 次运行中每次都答对了关于边界情况的 24 个问题中的 24 个；不给时平均答对 21 个。对评审的好处没有测量。"
tags: [checks, testing, documentation]
x-okfbp-nav-title: "测试名就是规范"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/test-names-as-specification.md
x-okfbp-source-sha256: "a74513ec231bf44ff5da214b0a4e13b2751313820a4b14a59719a9e53c4c572b"
---

# 检查工具的测试一律命名为“当 X 时，Y”，测试名就是规范

检查工具的每个测试都按“when *条件*, *预期行为*”来命名。这样，测试名列表就是检查工具的规范：报告什么、忽略什么、出问题时怎么做。也就不必再另外维护一份规则文档，费力让它和代码保持同步。

## 经过

针对自家 bundle 规则的检查工具，是一条规则一条规则加起来的：缺少 `type`、页面不可达、stamp 过时、依赖损坏。每条规则都有边界情况，而真正的决定恰恰藏在边界情况里：被有意排除的页面还需要 frontmatter 吗？坏掉的辅助工具应当算作“已跟上”吗？把这些单独写成规则文档，文档往往会落后于代码，因为它落后了，也没有任何东西会失败。

我们的检查工具有约 75 个测试，分布在两个文件里。每个测试名都写明一个条件和一种行为；除 3 个以外，都严格采用“when ..., ...”的形式，那 3 个用的是“even when”或“after”。这条命名规则我们用于仓库里的所有测试，不只是检查工具：在约 11,000 个测试函数中，93% 严格采用这一形式。

## 我们的做法

模式是“when *某种情形*, *检查工具做什么*”，在测试名里写成完整的句子。以下是我们的一些例子：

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

写成代码，和其他测试文件没有两样：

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

以详细模式运行测试套件，打印出来的就是这份规范：

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

实际带来的好处：

- **按测试名评审**。检查工具的一次改动会显示新增或修改了哪些测试名。评审者先读这些，就知道哪些行为变了。
- **决定写在执行它的地方**。“坏掉的辅助工具不算通过”本身就是一个测试名。它不会与代码脱节：行为一变，带着这个名字的测试就会失败。
- **上手的入口**。新来的贡献者，或者被要求修改某条规则的智能体，花一分钟读完这些测试名，就能找到离要改的行为最近的那个测试。

## 代价与不适用的场景

- **名字很长**。条件加行为，标识符会很长。测试运行器和编辑器应付得来，但测试输出的一行可能很宽。
- **名字必须如实**。行为变了，名字也要跟着改。名字说的是一回事、正文检查的是另一回事，这样的测试比没有好好命名的测试更糟。我们就发现了自己的一个：“when an argument is not understood, print usage and exit 2”检查了四组参数，但放在页面名位置上的未知标志，仍然会被当成页面名读取，并以 1 退出。名字承诺的比正文检查的多。
- **它覆盖的是行为，不是意图**。名字说明检查工具做什么，不说明规则为什么存在。“为什么”要写在别处，例如引入这条规则的决策记录。

如果检查工具只有三条规则、没有边界情况，普通的测试名就够了。等到边界情况开始承载决定，这个模式才划算。

## 证据

证据等级：实测 (`measured`)，针对的是标题中的主张：测试名列表可以当作规范来读。这是我们的实际做法，检查工具的约 75 个测试全部如此命名。我们没有测量它是否减少了评审时间或缺陷。写这份指南时，我们只读测试名、没读测试正文，就查清了辅助工具出故障时检查工具的行为 ([检查工具无法运行时，结果不能是“通过”](checkers-must-fail-closed.md))。

下面这部分做过测量：我们用脚本统计了测试名 (即上文的数字)，并做了一个小规模的阅读测试。我们让一个不带工具的语言模型回答 11 个问题，内容都是检查工具的行为，三次只给测试名列表，三次什么列表都不给。有测试名时，它每次都答对 11 题中的 10 题；没有时，答对 9 题。结果发现大多数问题凭常识就能猜到，所以这个测试几乎说明不了测试名的价值。有一个结果很清楚：问到未知标志会怎样时，六次运行全都根据上面那个测试名回答“以 2 退出”，六次全错。信任测试名的读者，也会继承测试名的错误。为了避开这个弱点，我们又设计了第二个阅读测试。我们写了 24 个是非题，问的都是凭常识两边都说得通的边界情况。例如：被排除的页面还需要 frontmatter 吗？交给检查工具的 lint 结果为空时，它会不会自己去运行 lint？每种条件运行 10 次，给的都是同一段对检查工具的简短描述。有测试名列表时，模型 10 次运行都答对了 24 题中的 24 题。没有时，平均答对 21 题，在 19 到 24 之间。差别来自其中五个问题。在这五题上，没有测试名的运行答对的次数大约一半或更少，其中两题大多选了错的一边。其余 19 题没有测试名也能猜到。

仍有两点局限。正确答案是我们从测试名里取的，只拿其中 3 个和代码核对过，所以这测的是测试名说了什么，而不是它们说得对不对。上面那个未知标志的例子说明，测试名可能是错的。另外，它测的是读者回答问题，而不是评审者阅读一次变更。测试名能加快评审，这一点仍然属于我们的亲历。
