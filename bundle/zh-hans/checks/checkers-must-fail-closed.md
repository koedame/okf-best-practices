---
type: Practice
title: "检查工具无法运行时，结果不能是“通过”"
description: "如果检查工具依赖另一个工具、一个配置开关或一个读不了的文件，这些失败都应该拦下合并，而不是被当作“没有可报告的内容”。坏掉的检查工具通过，和没发现任何问题的检查工具通过，看起来完全一样。"
tags: [checks, ci, reliability]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/checkers-must-fail-closed.md
x-okfbp-source-sha256: "84cd275a427ecfc47c8af7fc5fb9635d2c776e163301eaf0ca493d3d50882eb2"
---

# 检查工具无法运行时，结果不能是“通过”

无法完成工作的检查应当失败，而不是通过。如果它调用了另一个工具而该工具不存在，输出的形状它不认识，某个设置把相关规则关掉了，或者它需要的文件无法解析，就把这些作为问题报告并停下。否则，坏掉的检查工具和干净的 bundle 会产生同样的绿色结果，没有人能把二者区分开。

## 规范做了同样的选择

规范把这条规则用在了过时判断上：消费者不得把自己无法解释的 `stale_after` 值当作新鲜的（[OKF v0.3 §5.5, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)）。“我判断不了”不允许等同于“没问题”。你为自己的规则编写的检查工具，应当遵循同样的原则。

## 我们怎么做

我们检查设计页面的检查工具把一部分工作委托了出去。它向我们的可追溯性工具询问：页面描述的代码和配置，自页面上次确认以来是否发生了变化。这种委托有几种失败方式，我们逐一列了出来：

- 可追溯性工具无法运行（没有安装、崩溃、以意外的退出码退出），
- 它的输出不是检查工具预期的形状（新版本改了格式），
- 项目配置关掉了检查工具所依赖的漂移规则，
- 可追溯性工具自己的配置文件无法解析。

无论哪种情况，检查工具都不会得出“页面都已跟上”的结论。它会打印一行，说明被委托的检查已损坏，合入步骤则拒绝推送。无论本次变更有没有涉及被描述的文件，这一行都会拦下合并，因为在它存在的时候，其他任何结果都不可信。

```text
check_design_pages():
    try:
        result = run("trace-tool lint --json")
    except ToolMissing or NonzeroUnexpected:
        return [BROKEN("traceability check did not run")]
    if not matches_expected_shape(result):
        return [BROKEN("traceability output has an unknown shape")]
    if config.disables("drift"):
        return [BROKEN("the drift rule is switched off; cannot tell if pages are current")]
    return problems_from(result)

land():
    problems = check_design_pages()
    if any(p.kind == BROKEN for p in problems):
        stop(exit=1)                       # regardless of which files changed
    if any(p.file in touched_files for p in problems):
        stop(exit=1)
```

每种情况都有对应的测试，以行为命名：“when the traceability tool does not run, report it instead of treating the pages as caught up”，输出形状未知和规则被关闭的情况同理。

## 同一个错误的小版本

检查工具的 `stamp` 命令接受页面路径作为参数。有人输入了 `stamp --help`，命令就尝试打开一个名为 `--help` 的页面并崩溃了。没有造成任何损害，但一个命令不认识的参数被当成了数据。

修复方法：`-h` 和 `--help` 打印用法并以 0 退出。命令不认识的其他任何参数，都打印到标准错误并以 2 退出。未知的输入要报告出来，而不是去猜。

## 代价，以及什么时候不该这样做

- **每个依赖都成了一种拦住工作的方式。** 如果可追溯性工具坏了，在它修好之前没有人能合入变更。我们接受这一点，因为在设计页面上悄悄通过，意味着配置会在没有人察觉的情况下和它的文档渐行渐远。
- **你得为每一种失败模式命名。** “捕获一切然后失败”过于粗糙：消息必须说明是哪一部分坏了，好让人能很快修好。

在错误的“通过”代价很高、而检查工具又处于人们信任的路径上时，才采用失败即拦截。对于没有人以它为门槛的提示性报告，带着可见警告放行往往是更好的取舍，因为为一个提示性检查拦下工作流，只会教人绕过检查。另一面参见[一个没有关联的测试，不该拦住所有人的工作](dont-block-unrelated-work.md)。

## 我们怎么知道

这是一条设计规则，由规范对无法解释的值的处理方式，以及悄悄通过会造成的代价推理得出。我们是在把设计页面迁到可追溯性工具的指纹上时定下这条规则的；我们并没有先看到悄悄通过的情况发生。`--help` 崩溃的确发生过。这一行为由名称直接陈述它的测试固定下来；参见[把每个检查工具测试命名为“当 X 时，Y”，名称就成了规范](test-names-as-specification.md)。
