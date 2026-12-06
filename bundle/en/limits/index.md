# Limits

What frontmatter and the Markdown body could not do by themselves, and what we added: a checker, a body block, or a marker that a linter reads. Read these before you expect the format to enforce anything.

* [What frontmatter alone could not do](what-yaml-alone-cannot-do.md) - Five problems we tried to solve in YAML frontmatter and could not without help from the body or a tool - content hashes, typed relationships, values YAML reads as another type, parsing cost, and hand-written style. For each, what we tried, what was missing, and what we added.
* [What the Markdown body alone could not do](what-markdown-alone-cannot-do.md) - Six problems that prose and Markdown structure could not solve without frontmatter or a check - knowing what exists, a checklist that cannot stop a change, untyped links, tables that must be complete, dependencies guessed from paths, and state that lives outside any page. For each, what we tried, what was missing, and what we added.
* [Generic tools ignore your extension keys](generic-tools-ignore-your-extensions.md) - A generic OKF tool keeps your x- keys but does not read them as relationships, so links stored only in frontmatter are invisible to viewers and graph tools. Generate the same relationships into the body as ordinary Markdown links.
