---
type: Practice
title: "要求 title 和 description：文件名是编号时，LLM 读者靠 index 找对页面的次数，有标题时是 100 次中 95 次，没有标题时是 6 次"
description: 规范只要求 type，可 index 的每一行要用到 title 和 description。在自己的 bundle 里把这三个键都定为必填，缺键的页面一律拒绝，每种出错情形各给一条不同的提示。在一次查找测试中，我们把本指南的文件都改成了编号命名，起作用的是标题；标题是完整的句子时，描述并没有带来额外的提升。
tags: [frontmatter, index, checks]
x-okfbp-nav-title: "必填的三个键"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/require-three-keys.md
x-okfbp-source-sha256: "73c3ffd360bf11f71305c1d4519fef6d54d42236deb4362334a13aeededd1a83"
---

# 要求 title 和 description：文件名是编号时，LLM 读者靠 index 找对页面的次数，有标题时是 100 次中 95 次，没有标题时是 6 次

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)只要求 `type` 这一个 frontmatter 键。我们要求三个：`type`、`title` 和 `description`，因为我们想看的 index 就是由标题和描述组成的。这条规则是我们自己定下、自己执行的。在一次查找测试中，如果文件名已经说明了页面是什么，这条规则的作用就不大。如果文件名只是编号，没有标题的 index 会让 LLM 读者只能靠猜。

## 规范的规定

规范明确说只有 `type` 就够了："`type` is the only key that is always required. A concept that has only `type` is fully conformant" (OKF v0.3 §4.1)。`title`、`description`、`resource` 和 `tags` 都是可选的 (OKF v0.3 §4.1)。

同一份规范又把 index 描述为一组 `* [Title](url) - description` 形式的行，并说每个条目应当包含该概念的 `description` (OKF v0.3 §8)。也就是说，规范推荐的 index 要用到两个它并不要求的键。页面没有 `description` 时，写 index 的人只能自己编一句，而编出来的句子最容易误导读者。

选这三个键还有一个原因：从 v0.1 到 v0.3 的不兼容变更都没有动过它们。那些变更涉及的是时间戳、引用、路径解析和信任层级 (OKF v0.3 §13.1, Appendix B.1)。

## 我们的做法

我们 bundle 里的每个概念至少带有下面这些 frontmatter，其中 `tags` 仍是可选的。

![规范只要求 type；index 的每一行由 title 和 description 组成。](require-three-keys.svg)

```markdown
---
type: Playbook
title: Rotate the signing key
description: Replace the signing key every 90 days and keep the old key valid for seven days so running clients can switch.
tags: [security, keys]
---
```

我们自己写的检查工具会拒绝违反这条规则的页面。页面出错的方式各不相同，修法也不同，所以检查工具把它们分开报告：

```text
how-to/rotate-keys.md: no frontmatter. Add type, title and description between --- lines at the top. type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/restore-backup.md: frontmatter has no type. Add a type line; type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/old-notes.md: frontmatter is not a YAML mapping (line 3: mapping values are not allowed here)
how-to/purge-cache.md: frontmatter is missing description
```

没有 frontmatter 的页面要补上整个块；有 frontmatter 但缺 `type` 的页面只需补一行；YAML 解析失败的页面要先修语法，因为规范要求 frontmatter 能解析为 YAML 1.2 映射 (OKF v0.3 §4)。如果一律报“frontmatter 无效”，写作者就会找错地方。

我们把同一个页面用五种方式弄坏，每种各用一份 bundle 副本，再分别运行我们的检查工具和官方验证器：

| 弄坏的方式 | 官方验证器 | 我们的检查工具 |
|---|---|---|
| 删掉 frontmatter | 警告：不是概念 | 没有 frontmatter；请添加 type、title 和 description |
| 删掉 `type` | 警告：不是概念 (同上) | frontmatter 没有 type |
| 弄坏 YAML | 错误：frontmatter 无法解析 | 不是 YAML 映射，并给出行号和列号 |
| 删掉 `description` | 无 | frontmatter 缺少 description |
| 删掉 `title` | 无 | frontmatter 缺少 title |

按规范，验证器没有错：后两个页面确实符合规范。可是前两种情形一种要补整个块，一种只需补一行，验证器给的却是同一条提示。检查工具的测试就按这几种情形命名，所以测试同时也是这条规则的规范，见[测试名称就是规范](../checks/test-names-as-specification.md)。

有些 Markdown 文件本来就不是概念，也应该保持这样，例如 `README.md` 和给智能体看的指令文件。规范允许这类文件不带 `type` 留在 bundle 里 (OKF v0.3 §3.2)。我们把它们列进一张排除表，每个文件都写明理由。这样检查工具跳过它们是有意为之，而不是碰巧，见[排除要有理由](../adopt/exclusions-need-reasons.md)。

## 代价与不适用的场景

主要的代价是写描述。每个页面都要有人读完后为它写一句话。我们迁移约 360 个现有页面时，就是一页一页写的，见[读完页面再写描述](write-descriptions-by-reading.md)。

这是给生产者的规则。只用在你写的 bundle 上，不要用在你读的 bundle 上：消费者不得因为缺少某个可选键而拒绝概念 (OKF v0.3 §11)。如果你的工具要读别人的 bundle，缺 `title` 时就退回用文件名，缺 `description` 时就留空。

我们测试了缺少这两个键时读者会损失什么。我们把本指南约 150 个页面的 index 建成了几个不同的版本。另一个写作者在一份 index 都没看过的情况下，根据页面正文写了 25 个问题；其中 5 个页面所有 index 里都没有收录。一个 LLM 读者只看 index，为每个问题答出一个页面。

首先，我们保留了自己的文件名。一份 index 的每一行有页面的标题、路径和描述。另一份只有读者面对只带 `type` 的页面时能退而使用的内容：用文件名当标题，加上路径，没有描述。每个版本运行三次。

| index 的行，我们的文件名 | 答对的页面 (共 60 个回答) |
|---|---|
| 标题、路径和描述 | 60 个 (100%) |
| 只有文件名和路径 | 56 个 (93%) |

这个差别可能只是偶然 (p = 0.12)。我们的文件名就是缩短的标题，所以退回文件名的效果不差。

很多 bundle 改用标识符给文件命名，例如 `REQ-0012.md`。在我们统计过的一个仓库里，可追溯性工具写出的页面有一半以上是这样命名的。于是，我们把同一份指南的每个页面都改名为所在节目录下的编号文件，例如 `checks/DOC-0042.md`，问题保持不变。每个版本运行五次。

| index 的行，编号文件名 | 答对的页面 (共 100 个回答) |
|---|---|
| 标题、路径和描述 | 95 个 (95%) |
| 标题和路径，没有描述 | 95 个 (95%) |
| 只有文件名和路径 | 6 个 (6%) |

没有标题时，20 个问题中没有一个是读者每次运行都找对页面的。有标题时，20 个中有 19 个是这样。完整的行在 19 个问题上胜过退回版，没有一个问题落后 (p < 0.001)。

在这次测试中，描述没有带来任何提升，因为我们的标题都是完整的句子。标题说明不了多少内容时，描述就起作用了。在一份项目 bundle 的 index 里，标题都是项目代号，LLM 读者在没有描述时选对 bundle 的比例是 65%，有描述时是 89%；见[读完页面再写描述](write-descriptions-by-reading.md)。

以下两种情况可以不用这条规则：没有人读你的 index；或者页面和元数据都由生成器从一个已有标题和摘要的来源一并生成。这时多出来的键只会增加工作量，不会多出读者。

由工具维护的 bundle，frontmatter 里的内容远不止这三个键。哪些内容移进 frontmatter、哪些留在正文，见[工具要比对的值放进 frontmatter，读者要权衡的内容留在正文](what-moves-to-frontmatter-and-what-stays-in-the-body.md)。

## 证据

证据等级：实测 (`measured`)，针对标题中的主张。测试用了一个 LLM 模型、一份改成编号文件名的指南 (约 150 个页面)、25 个问题，每个版本运行五次，由脚本按是否完全一致来评分。运行之前，我们写下了什么结果不支持这个主张：提高不到 10 个百分点，或者 p 值不小于 0.05。结果是提高了 89 个百分点。有标题的几次运行，每次给出的答案都一字不差，所以应当把结果看作 20 个问题，而不是 100 个回答。我们没有测试人类读者，也没有测试把这些键定为必填能否让写作者写出更好的描述。

其余部分是推论或统计所得。这条规则是从规范的 index 格式 (OKF v0.3 §8) 推出来的，由一项检查强制执行。“标题简短时描述有帮助”这一点，来自另一项关于项目 bundle 的测试，而不是这一项。在一次相关的测试中，把页面改成 OKF 的形式，并没有让 LLM 智能体多答对问题，见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)。

在我们受检查的 bundle 中，约 1,700 个概念页面全部带有 title 和 description，指向它们的约 1,700 行 index 也全部带有描述。其中 96% 的行与页面的 description 一字不差；另外 4% 在写入 index 时做了缩短或改写，所以即使这个键是必需的，index 的行也可能与页面渐渐对不上。我们没找到不执行这条规则、又能拿来对比的大型 bundle：我们用的可追溯性工具也要求这两个键，所以它的页面同样带有这两个键。上面五种出错情形的提示，是在副本上运行一次得到的。
