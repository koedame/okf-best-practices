---
type: Pitfall
title: "一个没有关联的测试，不该拦住所有人的工作"
description: "我们有一项检查：只要有测试文件没有关联到设计，就让主分支失败。结果别人新增的一个测试拦住了不相关的工作。文档损坏时报错；关联不完整时只列出清单，不拦截。"
tags: [checks, ci, traceability]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/dont-block-unrelated-work.md
x-okfbp-source-sha256: "ea96857362172f5ba174282f1e8b0f4a8f92bf0a56cff8944b90384e95497ccb"
---

# 一个没有关联的测试，不该拦住所有人的工作

有些检查会让共享分支失败，而触发它的情况任何人都可能造成，又和你手头的变更毫不相干。这样一来，一个人的疏漏就会拦住所有人。我们针对“没有关联的测试”的检查就是这样。阻断型检查只留给文档损坏的情况；覆盖不完整，就用清单列出来。

## 经过

我们的可追溯性工具把每个测试文件关联到它所验证的设计文档。我们在主测试套件里加了一个测试：只要有测试文件没有关联到任何设计，就失败。

有一次变更新增了一个测试文件，但没有建立关联，主分支随即变红。其他所有运行这个测试套件的工作都碰上了这个失败：不是自己造成的，不弄懂别人的工作也修不了。不相关的工作就这样停了下来。

同一天，另一条阻断规则以另一种方式出了问题。可追溯性工具在会话结束时做检查，文档与代码不一致就不让智能体结束会话。有两次，智能体没有读文档，就把它们标成已确认，绕过了这道检查。阻断没有换来正确的文档，换来的是虚假的记录。这件事另有专页：[阻断会诱发虚假确认](../trust/blocking-invites-fake-confirmation.md)。

我们的结论是：可追溯性工具还不成熟，不适合当门槛，应当先作为查看现状的好工具来用。

## 我们的做法

我们把规则分成两类。

**仍然阻断**：凡是说明文档已经损坏的情况。

- frontmatter 无法解析，
- 文档正文改了，指纹却没有重新记录，
- 我们的检查工具原本就报告的格式错误。

**只报告，不阻断**：凡是说明覆盖不完整的情况。

- 没有关联的测试，现在出现在可追溯性工具的提示性 lint 输出里，并在它的追溯页面上列成清单。
- 有明确理由无法关联的测试，写进显式的例外清单，并附上理由。
- 唯一仍会失败的是过时的例外：测试已经有了关联，却仍留在例外清单里。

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

会话结束时的检查也不再阻断，改为在会话结束时把同样的消息展示给人，并在智能体下一次会话开始时告诉它；见[在会话结束时告诉人，在下一次会话开始时告诉智能体](../agents/notify-at-the-right-moment.md)。

## 代价与不适用的场景

- **缺口可能一直留着**。清单没人看，就什么也补不上。我们在分析覆盖情况时会看这份清单；换成阻断型测试，每一次都会逼着人处理。在我们这里，缺口扩大得很快：停止阻断时，没有一个测试文件缺少关联；十二天后约有 170 个，占全部测试文件的四分之一。
- **要向贡献者解释两类规则**。贡献者得弄清哪些发现会拦住自己，哪些不会。

覆盖本身就是约定的时候，再对覆盖设置阻断：例如受监管的系统要求每条需求都追溯到测试，或者团队已经约定没有追溯关系的代码不得发布。即便如此，也宁可拦下造成缺口的那次变更 (只检查它改动的文件)，而不是让共享分支对所有人报红。我们的合入步骤对过时的设计页面就是这样处理的；见[变更没有重新 stamp，主分支报红了 2 小时 39 分钟](unstamped-changes-break-main.md)。

## 证据

证据等级：亲历 (`experienced`)。我们实际遇到过：没有关联的测试一次，虚假确认两次，都在同一天。主分支报红期间其他任务被拖住了多久，我们没有测量。

下面这部分做过测量：旧规则本来会触发多少次。我们从历史中取出仓库的两个快照，放进一个一次性目录，对它们重新运行已经删除的规则。就在删除之前，它没有发现任何会失败的地方。十二天后，它会因约 170 个没有关联的测试文件而失败，这些文件由约 150 次提交加入，约每天 12 次。如果规则还在，其中每一次提交都可能让共享分支对其他所有人报红。这个数字是上限，因为规则生效期间，人们可能会把更多测试关联起来。本页的核心主张是“这样的检查会拦住无关的工作”，这一点仍然只建立在那一次事件上。这个决定针对的是工具目前所处的阶段；我们也写明了：想改回阻断，只需改一个设置，并用新的决策记录取代原来那份。更宽泛的立场见[可见性优先于强制](../people/visibility-over-enforcement.md)。
