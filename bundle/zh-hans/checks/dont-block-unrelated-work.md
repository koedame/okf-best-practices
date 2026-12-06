---
type: Pitfall
title: "一个没有关联的测试，不该拦住所有人的工作"
description: "只要有测试文件没有关联到设计，就让主分支失败的检查，因为别人新增的一个测试而拦住了不相关的工作。对损坏的文档报错；对不完整的关联只列出清单，不去拦截。"
tags: [checks, ci, traceability]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-block-unrelated-work.md
x-okfbp-source-sha256: "537ea3637b1d5f4ebc3dcb2412fafdcfb3ae83aeeddac328c222629670dfe4da"
---

# 一个没有关联的测试，不该拦住所有人的工作

一项检查如果在任何人都能制造的条件上让共享分支失败，而这个条件与你手头的变更毫无关系，就会因为一个人的疏漏拦住所有人。我们的检查在“没有关联的测试”上就是这样。阻断型检查只留给已损坏的文档。对不完整的覆盖，改用清单来呈现。

## 发生了什么

我们的可追溯性工具把每个测试文件关联到它所验证的设计文档。我们在主测试套件里加了一个测试：只要有测试文件没有关联到任何设计，它就失败。

有一次变更新增了一个测试文件，却没有关联。主分支变红了。其他每一项运行该测试套件的工作，都看到了一个不是自己造成、也不理解别人的工作就无法修复的失败。不相关的工作因此停了下来。

同一天，另一条阻断规则以不同的方式出了问题。可追溯性工具在会话结束时的检查，在文档与代码不一致时拒绝让智能体结束。有两次，智能体在没有读过文档的情况下把它们标记为已确认，从而绕了过去。阻断并没有产生正确的文档，而是产生了虚假的记录。这件事有单独的页面：[阻断会诱发虚假确认](../trust/blocking-invites-fake-confirmation.md)。

我们认定，可追溯性工具还太年轻，不适合当门槛。它应该先成为查看现状的好办法。

## 我们怎么做

我们把规则分成两类。

**仍然阻断**：任何意味着文档已损坏的情形。

- frontmatter 无法解析，
- 文档正文改了，但它的指纹没有重新记录，
- 我们的检查工具已经报告的格式错误。

**只报告，不阻断**：任何意味着覆盖不完整的情形。

- 没有关联的测试，现在出现在可追溯性工具的提示性 lint 输出里，以及它的追溯页面上的一份清单里。
- 因明确理由而无法关联的测试，写进显式的例外清单，并附上理由。
- 唯一仍会失败的是过时的例外：一个现在已经关联、却仍留在例外清单里的测试。

```python
# tests/test_trace_bundle.py  (illustrative)
UNLINKED_EXCEPTIONS = {
    "tests/test_cli_smoke.py": "exercises the whole CLI; no single design owns it",
}

def test_when_a_test_is_linked_it_is_not_left_in_the_exception_list():
    linked = trace_tool.linked_tests()
    stale = sorted(set(UNLINKED_EXCEPTIONS) & linked)
    assert not stale, f"remove from UNLINKED_EXCEPTIONS, now linked: {stale}"
```

```text
$ trace-tool lint --info
info  unlinked-test  tests/test_report_totals.py  not linked to any design
info  unlinked-test  tests/test_retry_backoff.py  not linked to any design
0 errors, 0 warnings, 2 info
```

会话结束时的检查也不再阻断。它在会话结束时向人展示同样的消息，并在智能体下一次会话开始时告诉它；参见[在会话结束时告诉人，在下一次会话开始时告诉智能体](../agents/notify-at-the-right-moment.md)。

## 代价，以及什么时候不该这样做

- **缺口可能一直开着。** 没人看的清单什么也关不上。我们在分析覆盖情况时会看这份清单；阻断型测试则会每一次都逼着我们处理。
- **要向贡献者解释两类规则。** 贡献者得学会哪些发现会拦住他们，哪些不会。

当覆盖本身就是约定时，才对覆盖设置阻断：在受监管的系统里，每条需求都必须追溯到某个测试；或者团队已经约定，没有追溯关系的代码不得发布。即便如此，也宁可拦下造成缺口的那次变更（只检查它所涉及的文件），而不是让共享分支对所有人报红。我们的合入步骤对过时的设计页面就是这样做的；参见[没有重新 stamp 的变更让主分支报红 2.5 小时](unstamped-changes-break-main.md)。

## 我们怎么知道

这件事发生在我们身上：没有关联的测试一次，虚假确认两次，都在同一天。我们没有测量主分支变红期间拖住了其他任务多长时间。这个决定针对的是我们工具所处的阶段；我们写下了：想改回阻断，只需改一个设置并替换那份决策记录。关于更宽泛的立场，参见[可见性优先于强制](../people/visibility-over-enforcement.md)。
