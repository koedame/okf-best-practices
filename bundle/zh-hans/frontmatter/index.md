# Frontmatter

规范只要求一个 frontmatter 键，页面还必须带哪些键由你决定。本节介绍：我们把哪些键设为必需，怎样把它们加到已有 frontmatter 的页面上，以及在 type、描述和迁移提交上遇到过的问题。

* [除了 type，还要求 title 和 description](require-three-keys.md) - 规范只要求 type，但 index 的每一行由 title 和 description 组成。在自己的 bundle 里把这三个键都设为必需，拒绝缺键的页面，并针对每种出错情形给出不同的提示。
* [在已有的 frontmatter 之上添加 OKF 键](add-keys-without-breaking-existing-ones.md) - 已经有工具在读页面的 frontmatter 时，把 type、title 和 description 加在顶部，已有的键一个也不动。由此产生的验证器提示照样接受，只有某个键与规范定义的键冲突时才改名。
* [每个描述都在读完页面之后再写](write-descriptions-by-reading.md) - 不要根据没人读过的文本批量填写描述。index 的读者靠描述决定要不要打开页面，写错一条就会把读者引到错误的页面；我们逐页写了约 360 条。如果改取每个页面的第一句，我们 182 份决策记录中有 179 份的描述会是它们的状态行。
* [用一张小表固定 type 的取值](fix-the-type-vocabulary.md) - 规范不登记 type 的取值，所以不自己固定一份列表，bundle 里就会慢慢出现意思相同的不同 type。把允许的 type 列在一张表里，其他一律拒绝，并在提示中给出这张表；改表、改写作规则和改检查放在同一次变更里完成。
* [从模板复制的页面，type 仍是 Template](template-type-left-behind.md) - 如果模板文件本身是 type 为 Template 的概念，从它复制出来的页面一开始 type 就是错的，而规范里没有任何规定会因此报错。把应有的 type 与目录绑定，并让检查指出要改的那一行。
* [只改 frontmatter 的提交会让过时页面隐形](frontmatter-only-commits-hide-stale-pages.md) - 如果过时检测器按页面的最后一次提交确定页面日期，就会把添加 frontmatter 的提交当成一次编辑，正文早已过时的页面便从候选中消失。用我们的历史重放，旧的日期确定方式会在迁移当天丢掉 36% 的候选。应当按最后一次修改正文的提交来确定每个页面的日期。
