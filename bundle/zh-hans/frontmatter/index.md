# Frontmatter

规范只要求一个 frontmatter 键；页面还必须带哪些其他键，由你来决定。这些页面讲的是：我们把哪些键设为必需，如何把它们加到已有 frontmatter 的页面上，以及围绕 type、描述和迁移提交出了哪些问题。

* [要求 title 和 description，而不只是 type](require-three-keys.md) - 规范只要求 type，但 index 的每一行是由 title 和 description 构成的。在你自己的 bundle 里把这三个键都设为必需，并拒绝缺少它们的页面，页面的每一种出错方式给出不同的提示。
* [在已有的 frontmatter 之上添加 OKF 键](add-keys-without-breaking-existing-ones.md) - 当某个工具已经在读取你页面的 frontmatter 时，把 type、title 和 description 加在顶部，让每个已有的键保持原样。接受由此产生的验证器提示，只有当某个键与规范定义的键冲突时才重命名它。
* [每个描述都在读完页面之后再写](write-descriptions-by-reading.md) - 不要根据没人读过的文本批量填写描述。描述是 index 的读者用来决定是否打开页面的依据，写错一条就会把读者送到错误的地方；我们逐页写了约 360 条。
* [把 type 词表固定在一张小表里](fix-the-type-vocabulary.md) - 规范不对 type 的取值做注册，所以除非你自己固定这份列表，bundle 会逐渐出现近义词。把允许的 type 放在一张表里，其他一律拒绝，并在提示中带上这张表；修改这张表、写作规则和检查要在同一次变更里完成。
* [从模板复制的页面会保留 type Template](template-type-left-behind.md) - 如果你的模板文件本身就是一个 type 为 Template 的概念，那么从它复制出来的页面一开始 type 就是错的，而规范里没有任何东西会对此报错。把期望的 type 与目录绑定，并让检查指出要改的那一行。
* [只改 frontmatter 的提交会让过时页面隐形](frontmatter-only-commits-hide-stale-pages.md) - 按页面最后一次提交来确定页面日期的过时检测器，会把添加 frontmatter 的那次提交当作一次编辑，于是正文已经过时的页面就从它的候选中消失了。应当按最后一次修改了正文的提交来确定每个页面的日期。
