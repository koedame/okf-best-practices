---
type: Practice
title: "检查工具无法运行时，结果不能是“通过”"
description: "检查工具依赖的其他工具运行不了、配置开关被关掉、文件读不了，都应当拦下合并，而不是算作“没有可报告的内容”。坏掉的检查工具给出的“通过”，与什么都没发现的“通过”看起来一模一样。"
tags: [checks, ci, reliability]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/checkers-must-fail-closed.md
x-okfbp-source-sha256: "7aab2811ae026902c90635c1654dfd01def4e46b75e4ef387720e498a20a7e4f"
---

# 检查工具无法运行时，结果不能是“通过”

检查做不完自己的工作时，应当失败，而不是通过。要调用的工具不存在、输出格式不认识、相关规则被某个设置关掉、需要的文件解析不了，这些都要当作问题报告出来，然后停下。否则坏掉的检查工具和干净的 bundle 都显示绿色，谁也分不清。

## 规范做了同样的选择

规范在过时判断上用的就是这条规则：消费者不得把自己无法解释的 `stale_after` 值当作未过时 ([OKF v0.3 §5.5, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。“判断不了”不能等同于“没问题”。为自己的规则写检查工具时，也应当遵循同样的原则。

## 我们的做法

我们用来检查设计页面的检查工具，把一部分工作交给了别的工具：它请可追溯性工具判断，页面所描述的代码和配置在页面上次确认之后有没有变化。这种委托可能以几种方式失败，我们逐一列了出来：

- 可追溯性工具运行不了 (没有安装、崩溃、退出码不在预期之内)，
- 输出结构与检查工具预期的不一致 (新版本改了格式)，
- 项目配置关掉了检查工具所依赖的漂移规则，
- 可追溯性工具自己的配置文件解析不了。

无论哪种情况，检查工具都不会得出“页面都已跟上”的结论，而是打印一行，说明委托出去的检查已经损坏；合入步骤随即拒绝推送。不管本次变更有没有改动被描述的文件，这一行都会拦下合并，因为只要它在，其他任何结果都不可信。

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

其中三种情况各有一个测试，测试名写的就是预期行为：一个是“when the traceability tool does not run, report it instead of treating the pages as caught up”，另外两个分别针对输出格式未知和规则被关闭，命名方式相同。

## 规模更小的同类错误

检查工具的 `stamp` 命令接受页面路径作为参数。有人输入了 `stamp --help`，命令便试图打开一个叫 `--help` 的页面，然后崩溃了。没有造成损害，但命令把不认识的参数当成了数据。

修复方法：`-h` 和 `--help` 打印用法，以 0 退出；遇到未知的命令或参数个数不对时，把用法打印到标准错误，以 2 退出。这样做的目的，是把未知的输入报告出来，而不是去猜。

这个修复的范围比听起来窄。后来我们再试时，`stamp --some-unknown-flag` 仍然被当成页面名读取。它没有通过：命令报告不存在这个页面，以 1 退出。但这个标志又一次被当成了数据，而这正是修复本想消除的错误。

## 本页的边界

失败即拦截针对的是无法完成工作的检查工具。它不涵盖这样的情况：检查工具运行了，发现了错误并报告出来，却没有任何东西去读这份报告。在我们主 bundle 之外的约 20 个项目 bundle 中，检查工具运行了，也打印出了错误，但有一个 bundle 里的错误放了三天多，另一个放了约七天半，因为没有任何测试、议题或升级门槛去看这些 bundle 的错误。那是另一种失败，修法也不同：见[必须有人读取检查结果](someone-must-read-the-result.md)。

## 代价与不适用的场景

- **每个依赖都可能拦住工作**。可追溯性工具一坏，修好之前谁都合入不了变更。我们接受这一点，因为设计页面的检查如果悄悄通过，配置就会在没人察觉的情况下与文档渐行渐远。
- **每一种失败模式都要命名**。“捕获所有异常然后失败”太粗糙：消息必须说清是哪一部分坏了，才能很快修好。

错误的“通过”代价很高、检查工具又处在大家信任的路径上时，就采用失败即拦截。如果是没人拿来当门槛的提示性报告，带着醒目的警告放行往往更好：为了提示性检查拦下工作，只会让人学会绕过检查。另一面的情况见[一个没有关联的测试，不该拦住所有人的工作](dont-block-unrelated-work.md)。

## 证据

证据等级：推论 (`reasoned`)。这是一条设计规则，依据是规范对无法解释的值的处理方式，以及悄悄通过会造成的代价。规则是我们把设计页面改用可追溯性工具的指纹时定下的，此前并没有真的遇到悄悄通过的情况。`--help` 崩溃则确实发生过。这一行为已经用测试固定下来，测试名直接写明了它；见[检查工具的测试一律命名为“当 X 时，Y”，测试名就是规范](test-names-as-specification.md)。

下面这部分做过测量：我们的检查工具是否真的做到了失败即拦截。我们在仓库的一份一次性副本上，每次只用一种方式弄坏委托，每种方式各运行三次检查：可追溯性工具无法启动、它崩溃、它打印出不是 JSON 的内容、它打印出结构未知的 JSON、某条发现缺少字段、漂移规则被关闭、它的配置文件无法解析。21 次运行中，检查每次都打印出“委托出去的检查已经损坏”的那一行，并以非零值退出；没有一次通过。把可追溯性工具的配置文件整个删掉时，检查没有报告“已经损坏”，但仍然失败了：没有这个文件，检查就看不出每个配置文件由哪个页面描述，于是把 9 个配置文件报告为没有任何页面描述。本页的核心主张是“悄悄通过比拦下合并代价更大”，这一点仍然属于推论。

其他 bundle 中有两件事，标出了本页的边界。在 6 个小型 bundle 中，我们回放了每一个改动文档正文的提交，发现了检查工具正确报告了好几天、却没有人读的错误；失败即拦截在这里帮不上忙，因为检查工具并没有坏。在最大的那个项目 bundle 中，从 CI 日志读取测试结果的脚本，会把读不懂的行记为“未运行”，而不是“通过”。CI 改了输出格式时，这个选择避免了虚假的通过；可是通过的测试数骤降，四天里却没有任何东西报告出来 ([一次格式变更让通过的测试变成了“未运行”](format-change-turned-passes-into-not-run.md))。
