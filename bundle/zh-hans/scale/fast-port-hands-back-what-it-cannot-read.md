---
type: Practice
title: "用更快的语言重写时，对拿不准的输入要交还给原实现"
description: "我们把两个命令用 Rust 重写，它只处理能与 Python 原版读成一样的输入，其余的不输出任何内容，直接交还。在我们自己约 660 个文档的 bundle 上，一个命令从 0.16 至 0.45 秒降到 0.07 秒；20 个 bundle 里有 2 个含有交还给 Python 的输入。"
tags: [scale, performance, tools]
x-okfbp-nav-title: "快速重写要交还读不了的输入"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/fast-port-hands-back-what-it-cannot-read.md
x-okfbp-source-sha256: "f71bbe9365635bf8c099ae0710ea5654082ef93a4fcf1fe285409057ccbd8660"
---

# 用更快的语言重写时，对拿不准的输入要交还给原实现

把一个慢的命令改用更快的语言重写时，新版本会遇到旧版本碰巧能处理的输入：古怪的 YAML、重复的键、两个 YAML 版本读成不同类型的值。让新版本只处理它能读成一样的输入，其余的不输出任何内容，交还给旧版本。

## 发生了什么

我们给检查工具的两个命令加了 Rust 实现：一个导出 bundle 的 index，一个列出某次变更影响到的文档。慢的版本是 Python。入口仍然是 Python，Rust 程序放在它后面。

旧代码接受了一些输入，原因没有人写下来过。我们的 20 个 bundle 里，有 2 个含有这样的输入：一个有重复键的设置文件，以及一个 `description`，YAML 1.1 把它读成的类型，和后来的版本不同。对这些输入靠猜的重写版，会给出与原版不同的答案。

## 我们怎么做

入口先调用 Rust 程序。出现下面任何一种情况时，由 Python 接手，并给出它自己的输出：

- Rust 可执行文件不存在，或版本不一致；
- 它运行失败；
- 环境里的一个开关把它关掉了，我们用这个开关来判断差异是哪一边造成的；
- 它以一个专用的退出码（75）退出，意思是“我无法把这个输入读成一样的”。

只有退出码为 0 时，入口才打印 Rust 的输出。

```python
result = run_rust(args)              # None if the binary is missing or the version differs
if result and result.code == 0:
    print(result.stdout)             # printed only on success
else:
    run_python(args)                 # same output, slower
```

切换之前，我们对所测 bundle 里的每一个文档 ID，逐字节比较了新旧输出。

## 它的价值

我们在自己的 bundle（约 660 个文档）上给 index 导出计时。Python 三次运行分别用了 0.45、0.18 和 0.16 秒。我们把第一次看作冷缓存。Rust 程序用了 0.067、0.066 和 0.066 秒。两者都输出了 91 字节；这次重新测量时，我们没有逐字节比较。我们早先的记录里，另一个命令从 0.34 秒降到 0.09 秒。

我们还用同样的方式把一部分 lint 检查挪到了 Rust。更新日志里没有记录那里提速了：CPU 时间从 2.52 秒变成 2.66 秒。快速重写只在时间确实花在那里的地方才有用。

## 代价，以及什么时候不要这样做

- **你要保留两套实现。** 只要还有输入可能交还给旧实现，就不能把它删掉。
- **“读不了”的判断必须保守。** 只要拿不准，重写版就必须这样说。自信却出错的重写版，比慢的更糟。
- **收益取决于 bundle。** 我们只在一个 bundle 上给一个命令计了时。对运行得很少的工具，多出来的一套实现不值得为 0.1 秒付出。

重写之前该做的事，参见[检查工具运行的次数远比你想的多，要让它跑得快](../checks/make-the-checker-fast.md)。

## 我们怎么知道

这些计时是我们自己测的，在一个 bundle、一台机器上各测了三次，所以只当作大致的数字。20 个 bundle 里有 2 个的数字，来自这次重写的决策记录。第二个命令早先的计时没有重复测量。你的输入会不同，交还的比例也会不同。
