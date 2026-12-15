# Frontmatter

规范只要求一个 frontmatter 键，页面还要带哪些键，由你自己决定。本节讲我们把哪些键定为必填、怎样给已经有 frontmatter 的页面加上这些键，以及在 type、描述和迁移提交上出过哪些问题。

* [要求 title 和 description：文件名是编号时，LLM 读者靠 index 找对页面的次数，有标题时是 100 次中 95 次，没有标题时是 6 次](require-three-keys.md) - 规范只要求 type，可 index 的每一行要用到 title 和 description。在自己的 bundle 里把这三个键都定为必填，缺键的页面一律拒绝，每种出错情形各给一条不同的提示。在一次查找测试中，我们把本指南的文件都改成了编号命名，起作用的是标题；标题是完整的句子时，描述并没有带来额外的提升。
* [往已有的 frontmatter 里加上 OKF 键](add-keys-without-breaking-existing-ones.md) - 如果已经有工具在读页面的 frontmatter，就把 type、title 和 description 加在顶部，已有的键一个也不动。验证器因此报出的提示照单全收；只有某个键和规范定义的键重名时，才给它改名。
* [读入 frontmatter 再写回，会改写你没有动过的键](yaml-round-trips-rewrite-untouched-keys.md) - 用 YAML 库读入页面的 frontmatter、加一个键再写回去，我们试过的全部 158 个页面上，其他键的引号、折行或顺序都有变化；YAML 1.1 的库还改变了时间戳、yes 和 no，以及带前导零的数字。要改一个键，就插入或替换那一行；YAML 1.2 的往返 API 保住了值，但没有保住字节。
* [读完页面再写描述](write-descriptions-by-reading.md) - 不要拿没人读过的文字批量填写描述。index 的读者靠描述决定要不要打开页面，写错一条，就会把读者带到错误的页面；我们一页一页写了约 360 条。要是改取每个页面的第一句，182 份决策记录中有 179 份的描述会变成状态行。
* [用一张小表固定 type 的取值](fix-the-type-vocabulary.md) - 规范不登记 type 的取值，所以 bundle 之外没有什么能拦住意思相近的不同 type。列表要自己定。在一次测试中，LLM 写作者为 20 个页面写 type，看不到其他页面的 type：没有我们的表时，35% 的 type 在表外；有这张表时，一个也没有。把允许的 type 列在一张表里，表外的一律拒绝，并在提示里附上这张表；改表、改写作规则、改检查，都放在同一次变更里。
* [从模板复制的页面，type 仍是 Template](template-type-left-behind.md) - 如果模板文件本身是 type 为 Template 的概念，从它复制出来的页面一开始 type 就是错的，而规范里没有任何规定会因此报错。把应有的 type 与目录绑定，并让检查指出要改的那一行。
* [只改 frontmatter 的提交会让过时页面隐形](frontmatter-only-commits-hide-stale-pages.md) - 过时检测器如果按最后一次提交给页面定日期，就会把添加 frontmatter 的提交算作一次编辑，正文早已过时的页面也就从候选里消失了。拿我们的历史回放，旧的定日期方式在迁移当天会丢掉 36% 的候选。应当按最后一次修改正文的提交给每个页面定日期。
* [工具要比对的值放进 frontmatter，读者要权衡的内容留在正文](what-moves-to-frontmatter-and-what-stays-in-the-body.md) - 在我们的可追溯性 bundle 中，一份文档的 frontmatter 中位数为 17 行，不同类型之间差别不大，所以只有正文很短时 frontmatter 才比正文长。工具要比对、追踪或计数的值放在 frontmatter，理由和示例放在正文，每个事实只保留一份。
* [反复出现的短语等到有检查要读时再提升为键，并数键的种类而不是比例](promote-a-repeated-phrase-to-a-key-later.md) - 先把事实写在正文里，只有当同一个短语反复出现、并且会有检查去读它时，才给它一个 frontmatter 键。在历史约两周的三个 bundle 中，检查读取的条目所占的比例持平或下降，而检查读取的键的种类增加了 3 到 10。数种类，把理由留在正文，并且如果给已有页面添加结构，要预料到出现一次批量转换的跳变。
