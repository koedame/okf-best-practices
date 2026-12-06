# Compare

How OKF relates to RAG, keyword search, plain Markdown and a wiki. Each page states what the alternative is better at before it states where OKF fits.

* [OKF and RAG work at different layers](okf-and-rag.md) - RAG finds passages that match a question; OKF records what exists, in a fixed and checkable shape. They are not competitors, and an OKF bundle can be the input to RAG. We have not measured the two against each other.
* [For questions that search already reaches, OKF structure did not help](okf-and-search.md) - In 24 questions answered by the same LLM over the same documents in three shapes, every shape scored 23 of 24, and the OKF shape used the most tokens. If keyword search finds your answers, adopt OKF for other reasons or not at all.
* [OKF over plain Markdown buys types, indexes, and checks](okf-and-plain-markdown.md) - An OKF page is a plain Markdown page with a few lines of frontmatter. The difference is that every page has a type, every directory can list its pages, and a checker can enforce both. If nobody will read the index or run the checker, plain Markdown is enough.
* [OKF and a wiki trade easy editing for review and plain files](okf-and-a-wiki.md) - A wiki is easier to edit and search for people who do not use git. An OKF bundle gives you diffs, review before a change lands, checks in CI, and pages an agent reads without a wiki API. If you send bundle pages to a wiki, strip the frontmatter and rewrite links that only work inside another system.
